/*
 * Gemini text models through Google AI Studio (generateContent), for the tutor's answers and the examiner, as an
 * alternative to OpenRouter. The Antigravity agent (Interactions API) can be the examiner too: it is a managed agent
 * that runs in a sandbox with tools, takes no system instruction and has no JSON mode, so it gets one plain prompt.
 * Docs checked 2026-12-16: aistudio.google.com/docs/{antigravity-agent,models/antigravity-preview-09-2026,pricing}.
 */
import { GEMINI_API, GeminiError, googleError } from './gemini.js';
import { HttpError } from './http.js';
import type { ModelInfo } from './models.js';

export const AGENT_ID = 'antigravity-preview-09-2026';
/** The model the agent runs on when none is set. */
const AGENT_MODEL = 'gemini-4-hydrogen';
export const GEMINI_ID = /^[a-z0-9][a-z0-9.-]{2,80}$/;

/** USD per 1M tokens, paid tier, from the pricing page (2026-12-16). The free tier costs nothing. */
const PRICES: Record<string, { from?: string; in: number; out: number }[]> = {
  'gemini-4-hydrogen': [{ in: 1.5, out: 7.5 }],
  'gemini-3.8-flash': [
    { in: 0.75, out: 3.75 },
    { from: '2027-01-01', in: 1.5, out: 7.5 },
  ],
  'gemini-3.5-flash-lite': [{ in: 0.3, out: 2.5 }],
};

export function priceOf(model: string, now = new Date()): { in: number; out: number } | null {
  const rows = PRICES[model === AGENT_ID ? AGENT_MODEL : model];
  if (!rows) return null;
  const today = now.toISOString().slice(0, 10);
  return rows.filter((r) => !r.from || r.from <= today).at(-1) ?? null;
}

export interface GeminiUsage {
  input: number;
  /** Answer and thinking together: both are billed as output. */
  output: number;
}

/** List price of a call; 0 when the price is not known (logged once per model). */
const unpriced = new Set<string>();
export function geminiCost(model: string, u: GeminiUsage): number {
  const p = priceOf(model);
  if (!p) {
    if (!unpriced.has(model)) console.warn(`[gemini] no price known for ${model}: its calls are counted at $0`);
    unpriced.add(model);
    return 0;
  }
  return (u.input * p.in + u.output * p.out) / 1e6;
}

/** Gemini 3 and newer take a thinking level; older ones refuse it. */
const takesThinkingLevel = (model: string) => /^gemini-(?:[3-9]|\d{2,})/.test(model);

interface RawModel {
  name?: unknown;
  displayName?: unknown;
  inputTokenLimit?: unknown;
  supportedGenerationMethods?: unknown;
}

/** Text models only: speech, image, live, embedding and the special-purpose ones are left out. */
const NOT_TEXT = /(tts|image|live|audio|embedding|transcribe|decision|robotics|computer-use|veo|imagen|lyria|aqa)/;

export function toGeminiModel(r: RawModel): ModelInfo | null {
  if (typeof r.name !== 'string') return null;
  const id = r.name.replace(/^models\//, '');
  const methods = Array.isArray(r.supportedGenerationMethods) ? r.supportedGenerationMethods : [];
  if (!id.startsWith('gemini-') || !GEMINI_ID.test(id) || NOT_TEXT.test(id) || !methods.includes('generateContent')) return null;
  const p = priceOf(id);
  return {
    id,
    name: typeof r.displayName === 'string' ? r.displayName : id,
    context: typeof r.inputTokenLimit === 'number' ? r.inputTokenLimit : null,
    priceIn: p?.in ?? null,
    priceOut: p?.out ?? null,
    images: true,
    json: true,
  };
}

export const AGENT_INFO: ModelInfo = {
  id: AGENT_ID,
  name: 'Antigravity agent (preview)',
  context: null,
  priceIn: priceOf(AGENT_ID)?.in ?? null,
  priceOut: priceOf(AGENT_ID)?.out ?? null,
  images: true,
  json: false,
  agent: true,
};

const TTL_MS = 60 * 60_000;
let cache: { at: number; key: string; models: ModelInfo[] } | null = null;

export function forgetGeminiModels() {
  cache = null;
}

/** The text models this key can use, plus the Antigravity agent; kept for an hour. */
export async function geminiModels(key: string, refresh = false, api = GEMINI_API): Promise<ModelInfo[]> {
  if (!refresh && cache && cache.key === key && Date.now() - cache.at < TTL_MS) return cache.models;
  const found: ModelInfo[] = [];
  let page = '';
  for (let i = 0; i < 10; i++) {
    let res: Response;
    try {
      res = await fetch(`${api}/models?pageSize=1000${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`, { headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(15_000) });
    } catch (err) {
      console.error('[gemini] model list could not be fetched:', err);
      throw new HttpError(502, `Google's model list could not be loaded (${(err as Error).message}).`);
    }
    if (!res.ok) throw new HttpError(502, `Google's model list could not be loaded (${await googleError(res)}). Check the Google AI Studio key.`);
    const body = (await res.json()) as { models?: RawModel[]; nextPageToken?: string };
    if (!Array.isArray(body.models)) throw new HttpError(502, 'Google sent a model list in an unknown shape.');
    found.push(...body.models.map(toGeminiModel).filter((m): m is ModelInfo => m !== null));
    if (!body.nextPageToken) break;
    page = body.nextPageToken;
  }
  const models = [...found, AGENT_INFO];
  cache = { at: Date.now(), key, models };
  return models;
}

/** OpenRouter-style messages, as the tutor and the examiner build them. */
export type ChatMessage =
  | { role: 'system' | 'user' | 'assistant'; content: string }
  | { role: 'user'; content: ({ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } })[] };

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

function imagePart(url: string): { mimeType: string; data: string } {
  const m = /^data:(image\/[a-z+]+);base64,(.+)$/.exec(url);
  if (!m) throw new Error('an answer photo is not a base64 data URL');
  return { mimeType: m[1], data: m[2] };
}

export function toGeminiRequest(messages: ChatMessage[]) {
  const system = messages.filter((m) => m.role === 'system').map((m) => m.content as string);
  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: (typeof m.content === 'string'
        ? [{ text: m.content }]
        : m.content.map((p) => (p.type === 'text' ? { text: p.text } : { inlineData: imagePart(p.image_url.url) }))) as Part[],
    }));
  return { ...(system.length ? { systemInstruction: { parts: [{ text: system.join('\n\n') }] } } : {}), contents };
}

interface Candidate {
  content?: { parts?: { text?: string; thought?: boolean }[] };
  finishReason?: string;
}
interface Reply {
  candidates?: Candidate[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number; toolUsePromptTokenCount?: number };
  promptFeedback?: { blockReason?: string };
}

const answerText = (c?: Candidate) => (c?.content?.parts ?? []).filter((p) => !p.thought && p.text).map((p) => p.text).join('');
const usageOf = (r: Reply): GeminiUsage => ({
  input: (r.usageMetadata?.promptTokenCount ?? 0) + (r.usageMetadata?.toolUsePromptTokenCount ?? 0),
  output: (r.usageMetadata?.candidatesTokenCount ?? 0) + (r.usageMetadata?.thoughtsTokenCount ?? 0),
});

interface Options {
  maxTokens: number;
  thinking: 'low' | 'medium' | 'high';
  json?: boolean;
}

const body = (model: string, messages: ChatMessage[], o: Options) =>
  JSON.stringify({
    ...toGeminiRequest(messages),
    generationConfig: {
      maxOutputTokens: o.maxTokens,
      ...(o.json ? { responseMimeType: 'application/json' } : {}),
      ...(takesThinkingLevel(model) ? { thinkingConfig: { thinkingLevel: o.thinking } } : {}),
    },
  });

export interface GeminiReply {
  text: string;
  /** 'length' when the answer was cut at maxTokens, as OpenRouter says it. */
  finish: string;
  usage: GeminiUsage;
}

export async function geminiGenerate(key: string, model: string, messages: ChatMessage[], o: Options, signal: AbortSignal, api = GEMINI_API): Promise<GeminiReply> {
  const r = await fetch(`${api}/models/${model}:generateContent`, {
    method: 'POST',
    signal,
    headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
    body: body(model, messages, o),
  });
  if (!r.ok) throw new GeminiError(`Gemini (${model}) ${await googleError(r)}`);
  const reply = (await r.json()) as Reply;
  if (reply.promptFeedback?.blockReason) throw new GeminiError(`Gemini (${model}) blocked the request: ${reply.promptFeedback.blockReason}`);
  const c = reply.candidates?.[0];
  return { text: answerText(c), finish: c?.finishReason === 'MAX_TOKENS' ? 'length' : (c?.finishReason ?? 'none'), usage: usageOf(reply) };
}

/** Streams the answer's text pieces to `onText` as they come; returns the usage Google sent last. */
export async function geminiStream(key: string, model: string, messages: ChatMessage[], o: Options, onText: (t: string) => void, signal: AbortSignal, api = GEMINI_API): Promise<GeminiUsage> {
  const r = await fetch(`${api}/models/${model}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    signal,
    headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
    body: body(model, messages, o),
  });
  if (!r.ok || !r.body) throw new GeminiError(`Gemini (${model}) ${await googleError(r)}`);
  const reader = r.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let usage: GeminiUsage = { input: 0, output: 0 };
  const take = (line: string) => {
    if (!line.startsWith('data:')) return;
    const reply = JSON.parse(line.slice(5).trim()) as Reply;
    if (reply.usageMetadata) usage = usageOf(reply);
    const t = answerText(reply.candidates?.[0]);
    if (t) onText(t);
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    lines.forEach(take);
  }
  take(buffer);
  return usage;
}

interface Interaction {
  status?: string;
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[];
  usage?: { total_input_tokens?: number; total_output_tokens?: number; total_thought_tokens?: number; total_tool_use_tokens?: number };
}

/**
 * The Antigravity agent in one synchronous interaction. It has no system instruction and no JSON mode: the examiner's
 * rules lead the prompt, and the reply is parsed as strictly as any other.
 */
export async function agentGenerate(key: string, messages: ChatMessage[], signal: AbortSignal, api = GEMINI_API): Promise<GeminiReply> {
  const input: ({ type: 'text'; text: string } | { type: 'image'; mime_type: string; data: string })[] = [];
  for (const m of messages) {
    if (typeof m.content === 'string') input.push({ type: 'text', text: m.content });
    else
      for (const p of m.content) {
        if (p.type === 'text') input.push({ type: 'text', text: p.text });
        else {
          const img = imagePart(p.image_url.url);
          input.push({ type: 'image', mime_type: img.mimeType, data: img.data });
        }
      }
  }
  const r = await fetch(`${api}/interactions`, {
    method: 'POST',
    signal,
    headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({ agent: AGENT_ID, input, environment: 'remote', agent_config: { type: 'antigravity' } }),
  });
  if (!r.ok) throw new GeminiError(`Antigravity agent ${await googleError(r)}`);
  const it = (await r.json()) as Interaction;
  const u = it.usage ?? {};
  const usage = { input: (u.total_input_tokens ?? 0) + (u.total_tool_use_tokens ?? 0), output: (u.total_output_tokens ?? 0) + (u.total_thought_tokens ?? 0) };
  if (it.status !== 'completed') throw new GeminiError(`Antigravity agent stopped with status ${it.status ?? 'none'}`);
  const last = (it.steps ?? []).filter((s) => s.type === 'model_output').at(-1);
  const text = (last?.content ?? []).filter((c) => c.type === 'text' && c.text).map((c) => c.text).join('');
  return { text, finish: 'stop', usage };
}
