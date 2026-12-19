/*
 * Google AI Studio (Gemini API). The key stays on the server: the browser only gets one-use tokens, each locked to a
 * setup written here (Gemini Transcribe Live for hearing, Gemini Live for talking), and Decision is called from here.
 * Docs checked 2026-12-16: ai.google.dev/gemini-api/docs/{live,ephemeral-tokens,decisions,pricing}.
 */

export const GEMINI_API = 'https://generativelanguage.googleapis.com/v1beta';
/** Tokens work only on the Constrained address. */
export const GEMINI_LIVE_WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained';
export const TRANSCRIBE_MODEL = 'gemini-transcribe-live-1';
export const LIVE_MODEL = 'gemini-4-live';
export const DECISION_MODEL = 'gemini-decision-2';
export const LIVE_VOICE = 'Kore';
export const LIVE_LANGUAGE = 'bn-IN';

/** USD per token, from the pricing page (2026-12-16). Decision's price is not published there. */
const PRICE = {
  [LIVE_MODEL]: { in: { TEXT: 0.75e-6, AUDIO: 3e-6 }, out: { TEXT: 4.5e-6, AUDIO: 12e-6 } },
  [TRANSCRIBE_MODEL]: { in: { AUDIO: 2.5e-6 }, out: { TEXT: 15e-6 } },
} as const;

export type LiveModel = keyof typeof PRICE;

export interface ModalityCount {
  modality: string;
  tokenCount: number;
}

/** What one session cost, from the usageMetadata Google sent the browser. Unknown modalities cost as the dearest. */
export function sessionCost(model: LiveModel, prompt: ModalityCount[], response: ModalityCount[]): number {
  const price = PRICE[model];
  const side = (table: Record<string, number>, counts: ModalityCount[]) => {
    const dearest = Math.max(...Object.values(table));
    return counts.reduce((sum, c) => sum + c.tokenCount * (table[c.modality] ?? dearest), 0);
  };
  return side(price.in, prompt) + side(price.out, response);
}

/** Hearing: words only, Bengali and English told apart by Google itself; the lesson's terms help it spell them. */
export const transcribeSetup = (terms: string[]) => ({
  model: `models/${TRANSCRIBE_MODEL}`,
  generationConfig: { responseModalities: ['TEXT'] },
  inputAudioTranscription: { mode: 'VERBATIM', languageCodes: [], customVocabulary: terms.slice(0, 1000) },
});

/** Talking: the whole setup, rules included. The token is locked to it, so the browser cannot change a word. */
export const liveSetup = (system: string, handle?: string) => ({
  model: `models/${LIVE_MODEL}`,
  generationConfig: {
    responseModalities: ['AUDIO'],
    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: LIVE_VOICE } }, languageCode: LIVE_LANGUAGE },
    thinkingConfig: { thinkingLevel: 'MINIMAL' },
  },
  systemInstruction: { parts: [{ text: system }] },
  inputAudioTranscription: {},
  outputAudioTranscription: {},
  realtimeInputConfig: { automaticActivityDetection: { disabled: false }, activityHandling: 'START_OF_ACTIVITY_INTERRUPTS' },
  contextWindowCompression: { slidingWindow: {} },
  sessionResumption: handle ? { handle } : {},
});

/** Words for the log when Google refuses or cannot be reached. */
export class GeminiError extends Error {}

export async function googleError(r: Response): Promise<string> {
  const text = await r.text();
  try {
    const said = (JSON.parse(text) as { error?: { message?: string } }).error?.message;
    return `${r.status}${said ? `: ${said}` : ''}`;
  } catch (err) {
    console.warn('[gemini] error reply was not JSON:', err);
    return `${r.status}: ${text.slice(0, 200)}`;
  }
}

/** A token for one session, locked to `setup`: used within a minute, alive half an hour. */
export async function mintToken(key: string, setup: Record<string, unknown>, api = GEMINI_API): Promise<string> {
  const now = Date.now();
  let r: Response;
  try {
    r = await fetch(`${api}/auth_tokens`, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({
        uses: 1,
        expireTime: new Date(now + 30 * 60_000).toISOString(),
        newSessionExpireTime: new Date(now + 60_000).toISOString(),
        bidiGenerateContentSetup: setup,
      }),
    });
  } catch (err) {
    throw new GeminiError(`Google could not be reached for a token: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (!r.ok) throw new GeminiError(`Google refused a token (${await googleError(r)})`);
  const j = (await r.json()) as { name?: unknown };
  if (typeof j.name !== 'string' || !j.name) throw new GeminiError('Google sent a token reply without a token');
  return j.name;
}

export type DecisionInput = ({ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string })[];

export type DecisionQuestion =
  | { type: 'noul'; instructions: string }
  | { type: 'choice'; instructions: string; criteria: Record<string, string> }
  | { type: 'score'; instructions: string; criteria: string[] };

export type DecisionAnswer = { noul: number } | { choice: string; confidence: number } | { score: number };

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Checks one answer against its question: right fields, right types, a choice that was offered, numbers in range. */
export function validAnswer(q: DecisionQuestion, a: unknown): a is DecisionAnswer {
  if (!a || typeof a !== 'object') return false;
  const v = a as Record<string, unknown>;
  if (q.type === 'noul') return isNumber(v.noul) && v.noul >= 0 && v.noul <= 1;
  if (q.type === 'choice') return typeof v.choice === 'string' && v.choice in q.criteria && isNumber(v.confidence) && v.confidence >= 0 && v.confidence <= 1;
  return isNumber(v.score) && v.score >= 0 && v.score <= q.criteria.length - 1;
}

/** Asks Decision and returns its answers, every one checked. Throws GeminiError with Google's words otherwise. */
export async function decide<Q extends Record<string, DecisionQuestion>>(
  key: string,
  input: DecisionInput,
  questions: Q,
  signal?: AbortSignal,
  api = GEMINI_API,
): Promise<{ [K in keyof Q]: DecisionAnswer }> {
  let r: Response;
  try {
    r = await fetch(`${api}/decisions`, {
      method: 'POST',
      signal,
      headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({ model: DECISION_MODEL, input, questions }),
    });
  } catch (err) {
    throw new GeminiError(`Decision could not be reached: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (!r.ok) throw new GeminiError(`Decision answered ${await googleError(r)}`);
  let answers: unknown;
  try {
    answers = ((await r.json()) as { answers?: unknown }).answers;
  } catch (err) {
    throw new GeminiError(`Decision sent a reply that is not JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (!answers || typeof answers !== 'object') throw new GeminiError('Decision sent no answers');
  for (const [id, q] of Object.entries(questions)) {
    const a = (answers as Record<string, unknown>)[id];
    if (!validAnswer(q, a)) throw new GeminiError(`Decision's answer to "${id}" cannot be used: ${JSON.stringify(a)?.slice(0, 200)}`);
  }
  return answers as { [K in keyof Q]: DecisionAnswer };
}

/** The photo check: one choice per question's photos. Keys are what the grader route acts on. */
export const PHOTO_CHOICES = {
  usable: 'The photos show handwritten or drawn work on paper that is sharp and bright enough to read, and it answers this question.',
  unclear: 'The photos are too blurry, too dark, cut off or overexposed to read the handwriting or drawing.',
  blank: 'The photos show no handwriting or drawing (an empty page, a printed book page, a screen, a face, a room).',
  other: 'The photos show readable work, but it answers a different question than the one given.',
} as const;

export type PhotoVerdict = keyof typeof PHOTO_CHOICES;

export const photoQuestion = (promptBn: string): DecisionQuestion => ({
  type: 'choice',
  instructions: `A Class 8 student photographed their written answer to this question (in Bengali): "${promptBn}". Which describes the photos?`,
  criteria: { ...PHOTO_CHOICES },
});
