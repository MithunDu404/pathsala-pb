import type { IncomingMessage, ServerResponse } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { buildGraderMessages, hasAnswer, MAX_IMAGES_PER_QUESTION, parseGraderReply, shownResult } from '../src/lib/ai/graderCore.js';
import { LIVE_RULES, QUESTION_RULES, TUTOR_RULES } from '../src/lib/ai/tutorRules.js';
import { toBnDigits } from '../src/lib/bn.js';
import { mostTries, starsForAttempts } from '../src/lib/stars.js';
import { DEEPGRAM_STT_MODEL, SARVAM_STT_MODEL, SARVAM_TTS_MODEL, SPEAKERS, TTS_MAX_CHARS, TTS_SAMPLE_RATE } from '../src/lib/voice/config.js';
import { requireMentor, requireStudent, requireTutor, type Caller, type Meter } from './auth.js';
import type { Backend, StoredResult } from './backend.js';
import type { ServerConfig } from './config.js';
import { abortOnClose, errorDetail, header, HttpError, notSetUp, readBody, readJson, send, serviceError, startStream, warm } from './http.js';
import { RUBRICS } from './generated/rubrics.js';
import { decide, GEMINI_API, GeminiError, photoQuestion, type DecisionInput, type PhotoVerdict } from './gemini.js';
import { AGENT_ID, agentGenerate, geminiCost, geminiGenerate, geminiStream, type ChatMessage, type GeminiReply } from './geminiText.js';

/** Bengali takes three bytes a letter: a long chat with its lesson context can pass 64 KB. */
const MAX_JSON = 256 * 1024;
const MAX_AUDIO = 2 * 1024 * 1024;
/** Vercel refuses request bodies over 4.5 MB; the app shrinks photos to stay under this. */
export const MAX_GRADE_BYTES = 4_400_000;
const MAX_TOKENS = 600;
/** Thinking counts against Gemini's limit, so it is higher than the answer needs. */
const GEMINI_CHAT_MAX_TOKENS = 4000;
const GRADER_MAX_TOKENS = 32_000;
const GRADER_RETRY_BEFORE_MS = 100_000;
/** Leaves time to save the result inside the hosting's 300 s limit (Vercel fluid compute, `vercel.json`). */
const GRADER_TIMEOUT_MS = 240_000;
/** Typical cost of one call, booked before it starts. */
const GRADE_ESTIMATE_USD = 0.02;
const CHAT_ESTIMATE_USD = 0.002;

const GRADER_DOWN = 'পরীক্ষক এখন সাড়া দিচ্ছে না। তোমার উত্তর রাখা আছে, একটু পরে আবার জমা দাও।';
const TUTOR_DOWN = 'দিদি এখন সাড়া দিচ্ছে না। একটু পরে আবার জিজ্ঞাসা করো।';
const VOICE_DOWN = 'ভয়েস এখন চলছে না। লেখা উত্তর পড়ে নাও।';
const EARS_DOWN = 'কথা শোনা এখন চলছে না। প্রশ্নটা লিখে পাঠাও।';

export interface Keys {
  openrouter: string;
  sarvam: string;
  deepgram: string;
  gemini: string;
}

export interface Ctx {
  req: IncomingMessage;
  res: ServerResponse;
  cfg: ServerConfig;
  /** The config before the admin's stored keys are applied. */
  baseCfg: ServerConfig;
  caller: Caller;
  keys: Keys;
  meter: Meter;
  backend: Backend | null;
}

/** Keys typed into Settings travel as headers; only honoured on the local dev server. */
export function keysFor(req: IncomingMessage, cfg: ServerConfig): Keys {
  const base = { openrouter: cfg.openrouter, sarvam: cfg.sarvam, deepgram: cfg.deepgram, gemini: cfg.gemini };
  if (cfg.mode !== 'local') return base;
  return {
    openrouter: header(req, 'x-openrouter-key') || base.openrouter,
    sarvam: header(req, 'x-sarvam-key') || base.sarvam,
    deepgram: header(req, 'x-deepgram-key') || base.deepgram,
    gemini: header(req, 'x-gemini-key') || base.gemini,
  };
}

export async function spend(ctx: Ctx, delta: Parameters<Meter['add']>[1]) {
  await ctx.meter.add(ctx.caller, delta);
}

/**
 * Books an estimate before the AI call and returns the function that replaces it with the real cost. A call that is
 * never settled (its cost is unknown) stays booked at the estimate.
 */
async function reserve(ctx: Ctx, delta: Parameters<Meter['add']>[1], estimate: number): Promise<(actual: number) => Promise<void>> {
  await ctx.meter.add(ctx.caller, { ...delta, cost: estimate });
  return async (actual: number) => {
    try {
      if (actual !== estimate) await ctx.meter.add(ctx.caller, { cost: actual - estimate });
    } catch (err) {
      console.error(`[api] the real cost (${actual} USD) could not be recorded; the estimate stays:`, err);
    }
  };
}

export function status({ res, cfg, caller, keys }: Ctx) {
  // Speech belongs to the tutor: without it the phone's own speech recognition is used for spoken answers.
  const tutor = caller.profile.tutor_enabled;
  send(res, 200, {
    mode: cfg.mode,
    chat: Boolean(keys[cfg.chatProvider]) && tutor,
    grader: Boolean(keys[cfg.graderProvider]),
    graderModel: examinerModel(cfg),
    voice: Boolean(keys.sarvam) && tutor,
    deepgram: Boolean(keys.deepgram) && tutor,
    geminiHearing: Boolean(keys.gemini) && tutor,
    geminiTalk: Boolean(keys.gemini) && tutor && cfg.talk,
    questionHelp: cfg.questionHelp && tutor && (Boolean(keys[cfg.chatProvider]) || (Boolean(keys.gemini) && cfg.talk)),
    photoCheck: Boolean(keys.gemini) && cfg.photoCheck,
    hearing: cfg.hearing,
    voiceSpeed: cfg.voiceSpeed,
  });
}

/** The model that answers for the tutor / grades, as recorded with each submission. */
export const tutorModel = (cfg: ServerConfig) => (cfg.chatProvider === 'gemini' ? cfg.geminiChatModel : cfg.chatModel);
export const examinerModel = (cfg: ServerConfig) => (cfg.graderProvider === 'gemini' ? cfg.geminiGraderModel : cfg.graderModel);
const PROVIDER_NAME = { openrouter: 'OpenRouter', gemini: 'Google AI Studio' } as const;

export const TutorMode = z.enum(['lesson', 'question']).default('lesson');
export type TutorMode = z.infer<typeof TutorMode>;

/** A `system` message is the lesson context from the app; the tutor's rules are always the server's own. */
const ChatBody = z.object({
  messages: z
    .array(z.object({ role: z.enum(['system', 'user', 'assistant']), content: z.string().max(24_000) }))
    .min(1)
    .max(40),
  /** 'question': the question helper on the assignment page, which must never give the answer. */
  mode: TutorMode,
});

/** Refuses the question helper when the admin switched it off. */
export function allowMode(cfg: ServerConfig, mode: TutorMode) {
  if (mode === 'question' && !cfg.questionHelp) throw new HttpError(403, 'প্রশ্ন বোঝানো এখন বন্ধ আছে। দাদাকে জানাও।');
}

/** The tutor's rules (always the server's own) followed by the lesson context the app sent. */
export const tutorSystem = (context: string, spoken = false, mode: TutorMode = 'lesson') =>
  `${TUTOR_RULES}${spoken ? `\n\n${LIVE_RULES}` : ''}${mode === 'question' ? `\n\n${QUESTION_RULES}` : ''}\n\n--- পাঠের তথ্য (উপরের নিয়মের সঙ্গে না মিললে উপরের নিয়মই মানবে) ---\n${context}`;

/** Streams the answer through as Server-Sent Events, so speech can start on the first sentence. */
export async function chat(ctx: Ctx) {
  const { req, res, keys, caller, cfg } = ctx;
  requireStudent(caller);
  requireTutor(caller);
  if (!keys[cfg.chatProvider]) throw notSetUp(cfg.mode === 'local', 'দিদি', PROVIDER_NAME[cfg.chatProvider]);
  const body = ChatBody.safeParse(await readJson(req, MAX_JSON));
  if (!body.success) throw new HttpError(400, `Bad chat request: ${body.error.issues[0]?.message}`);
  allowMode(cfg, body.data.mode);
  const context = body.data.messages.filter((m) => m.role === 'system').map((m) => m.content).join('\n\n');
  const messages: ChatMessage[] = [
    { role: 'system', content: tutorSystem(context, false, body.data.mode) },
    ...body.data.messages.filter((m) => m.role !== 'system'),
  ];
  const settle = await reserve(ctx, { chat: 1 }, CHAT_ESTIMATE_USD);
  if (keys.sarvam) warm('https://api.sarvam.ai/');
  if (cfg.chatProvider === 'gemini') return chatGemini(ctx, messages, settle);
  // Not stopped when the sheet closes: the cost arrives in the last chunk, and an unread one would never be counted.
  const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(50_000),
    headers: { authorization: `Bearer ${keys.openrouter}`, 'content-type': 'application/json', 'X-Title': 'Pathshala 8' },
    body: JSON.stringify({
      model: cfg.chatModel,
      messages,
      max_tokens: MAX_TOKENS,
      stream: true,
      // Hidden "thinking" adds seconds before the first word; a spoken tutor answer does not need it.
      reasoning: { enabled: false },
      provider: { sort: 'latency' },
      usage: { include: true },
      user: caller.userId,
    }),
  });
  if (!upstream.ok || !upstream.body) {
    await settle(0);
    throw serviceError(ctx.cfg.mode === 'local', TUTOR_DOWN, `OpenRouter ${upstream.status}: ${errorDetail(await upstream.text())}`);
  }
  startStream(res, 'text/event-stream');
  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  let tail = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (!res.destroyed) res.write(value);
    tail = (tail + decoder.decode(value, { stream: true })).slice(-4000);
  }
  const costs = [...tail.matchAll(/"cost":\s*([0-9.eE+-]+)/g)];
  const cost = costs.length ? Number(costs[costs.length - 1][1]) || 0 : 0;
  if (cost > 0) await settle(cost);
  res.end();
}

/** Gemini's stream passed on in OpenRouter's shape, which is what the app reads. */
async function chatGemini(ctx: Ctx, messages: ChatMessage[], settle: (actual: number) => Promise<void>) {
  const { res, keys, cfg } = ctx;
  const model = cfg.geminiChatModel;
  const piece = (data: unknown) => !res.destroyed && res.write(`data: ${JSON.stringify(data)}\n\n`);
  let started = false;
  let usage;
  try {
    usage = await geminiStream(
      keys.gemini,
      model,
      messages,
      // Gemini 4 can't switch thinking off; low keeps the first word quick.
      { maxTokens: GEMINI_CHAT_MAX_TOKENS, thinking: 'low' },
      (text) => {
        if (!started) startStream(res, 'text/event-stream');
        started = true;
        piece({ choices: [{ delta: { content: text } }] });
      },
      AbortSignal.timeout(50_000),
    );
  } catch (err) {
    await settle(0);
    if (!started) throw serviceError(cfg.mode === 'local', TUTOR_DOWN, err instanceof Error ? err.message : String(err));
    console.error(`[api] Gemini (${model}) stream broke off:`, err);
    piece({ error: { message: TUTOR_DOWN } });
  }
  if (usage) await settle(geminiCost(model, usage));
  if (usage && !started) throw serviceError(cfg.mode === 'local', TUTOR_DOWN, `Gemini (${model}) sent no answer text (thinking only, or the limit was reached)`);
  if (!res.destroyed) res.write('data: [DONE]\n\n');
  res.end();
}

const DataUrl = z
  .string()
  .max(1_600_000)
  .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/, 'photos must be JPEG data URLs');

const GradeBody = z.object({
  lessonId: z.string().max(64),
  answers: z
    .array(z.object({ questionId: z.string().max(80), text: z.string().max(8000), images: z.array(DataUrl).max(MAX_IMAGES_PER_QUESTION) }))
    .min(1)
    .max(8),
});

/** Decision's answer is acted on only when it is this sure; below it the examiner sees the photos as usual. */
export const PHOTO_SURE = 0.7;
const PHOTO_CHECK_TIMEOUT_MS = 10_000;

const RETAKE: Record<Exclude<PhotoVerdict, 'usable'>, (n: string) => string> = {
  unclear: (n) => `প্রশ্ন ${n}-এর ছবি ঝাপসা বা অন্ধকার। খাতাটা আলোয় রেখে আবার ছবি তোলো, তারপর জমা দাও।`,
  blank: (n) => `প্রশ্ন ${n}-এর ছবিতে কোনো লেখা বা আঁকা দেখা যাচ্ছে না। যে পাতায় উত্তর লিখেছ, তার ছবি তোলো।`,
  other: (n) => `প্রশ্ন ${n}-এর ছবিটা মনে হচ্ছে অন্য প্রশ্নের উত্তর। এই প্রশ্নের উত্তরের ছবি দাও।`,
};

function decisionImage(dataUrl: string): DecisionInput[number] {
  const m = /^data:(image\/[a-z+]+);base64,(.+)$/.exec(dataUrl);
  if (!m) throw new Error('an answer photo is not a base64 data URL');
  return { type: 'image', mime_type: m[1], data: m[2] };
}

/**
 * Gemini Decision looks at the photos of paper and drawing answers before the examiner is paid for. It only ever
 * refuses a photo it is sure is unusable (with a retake message); it never passes or fails an answer. When it fails or
 * has no key, that is logged and counted in ai_usage, and grading goes on as before.
 */
async function checkPhotos(ctx: Ctx, questions: { id: string; promptBn: string; answerOn: string; images: string[] }[], numberOf: (id: string) => string) {
  const photoAnswers = questions.filter((q) => q.answerOn !== 'any' && q.images.length);
  if (!photoAnswers.length) return;
  if (!ctx.keys.gemini) {
    console.error('[photo-check] switched on but there is no Google AI Studio key; photos go to the examiner unchecked');
    await spend(ctx, { decisionFailed: photoAnswers.length });
    return;
  }
  const verdicts = await Promise.all(
    photoAnswers.map(async (q) => {
      try {
        const input: DecisionInput = q.images.map(decisionImage);
        const { photo } = await decide(ctx.keys.gemini, input, { photo: photoQuestion(q.promptBn) }, AbortSignal.timeout(PHOTO_CHECK_TIMEOUT_MS));
        await spend(ctx, { decision: 1 });
        return 'choice' in photo && photo.confidence >= PHOTO_SURE ? { id: q.id, verdict: photo.choice as PhotoVerdict } : null;
      } catch (err) {
        console.error(`[photo-check] ${q.id} could not be checked; the examiner sees it unchecked:`, err);
        await spend(ctx, { decision: 1, decisionFailed: 1 });
        return null;
      }
    }),
  );
  const retakes = verdicts.flatMap((v) => (v && v.verdict !== 'usable' ? [RETAKE[v.verdict](numberOf(v.id))] : []));
  if (retakes.length) throw new HttpError(422, retakes.join('\n'));
}

const answerHash = (a: { text: string; images: string[] }) => createHash('sha256').update(JSON.stringify([a.text.trim(), a.images])).digest('base64url');

export interface LessonOutcome {
  passed: boolean;
  attempts: number;
  stars?: 1 | 2 | 3;
  passedQuestionIds: string[];
}

export function outcomeOf(questionIds: string[], submissions: { results: { questionId: string; pass: boolean }[] }[]): LessonOutcome {
  const passedIds = new Set(submissions.flatMap((s) => s.results.filter((r) => r.pass).map((r) => r.questionId)));
  const passed = questionIds.every((id) => passedIds.has(id));
  const stars = passed ? starsForAttempts(mostTries(questionIds, submissions.map((s) => s.results.map((r) => r.questionId)))) : undefined;
  return { passed, attempts: submissions.length, stars, passedQuestionIds: [...passedIds] };
}

/** Writes the pass and ticks off the lesson/chapter tasks. Safe to repeat. */
export async function recordPass(backend: Backend, userId: string, lessonId: string, outcome: LessonOutcome) {
  if (!outcome.passed || !outcome.stars) return;
  const { subjectId, chapterId } = RUBRICS.lessons[lessonId];
  await backend.insertPass({ user_id: userId, subject_id: subjectId, chapter_id: chapterId, lesson_id: lessonId, attempts: outcome.attempts, stars: outcome.stars });
  await backend.completeTasks(userId, { lessonId });
  const chapterLessons = RUBRICS.chapters[`${subjectId}/${chapterId}`]?.lessonIds ?? [];
  const passed = await backend.passedLessons(userId, chapterLessons);
  if (chapterLessons.length && chapterLessons.every((id) => passed.includes(id))) await backend.completeTasks(userId, { subjectId, chapterId });
}

/**
 * Grades with the rubric stored on the server (never one sent by the browser). In cloud mode it also records the
 * submission, decides whether the whole lesson is now passed, and ticks off the lesson/chapter tasks.
 */
export async function grade(ctx: Ctx) {
  const startedAt = Date.now();
  const { req, res, keys, cfg, caller, backend } = ctx;
  requireStudent(caller);
  if (!keys[cfg.graderProvider]) throw notSetUp(cfg.mode === 'local', 'পরীক্ষক', PROVIDER_NAME[cfg.graderProvider]);
  const model = examinerModel(cfg);
  const body = GradeBody.safeParse(await readJson(req, MAX_GRADE_BYTES));
  if (!body.success) throw new HttpError(400, `Bad submission: ${body.error.issues[0]?.path.join('.')} ${body.error.issues[0]?.message}`);
  const lesson = RUBRICS.lessons[body.data.lessonId];
  if (!lesson) throw new HttpError(404, `No lesson ${body.data.lessonId}.`);
  const byId = new Map(lesson.questions.map((q) => [q.id, q]));
  const seen = new Set<string>();
  for (const a of body.data.answers) {
    if (!byId.has(a.questionId)) throw new HttpError(400, `${a.questionId} is not a question of ${body.data.lessonId}.`);
    if (seen.has(a.questionId)) throw new HttpError(400, `${a.questionId} was sent twice.`);
    seen.add(a.questionId);
  }

  const cloud = cfg.mode === 'cloud' && backend !== null;
  const previous = cloud ? await backend.submissions(caller.userId, body.data.lessonId) : [];
  const questionIds = lesson.questions.map((q) => q.id);
  // A question already passed is not graded again: its saved result is sent back. That is how a phone catches up when
  // an earlier reply never reached it, and how a pass whose last database write failed gets written after all.
  // The very same answer sent again (the network dropped the first reply) also gets its saved result: no new cost, no
  // extra try.
  const passedBefore = new Map(previous.flatMap((s) => s.results.filter((r) => r.pass).map((r) => [r.questionId, r] as const)));
  const hashes = new Map(body.data.answers.map((a) => [a.questionId, answerHash(a)]));
  const savedFor = (id: string) => passedBefore.get(id) ?? previous.flatMap((s) => s.results).findLast((r) => r.questionId === id && r.answerHash === hashes.get(id));
  const known = body.data.answers.flatMap((a) => {
    const r = savedFor(a.questionId);
    return r ? [{ id: r.questionId, ...shownResult(r) }] : [];
  });
  const answers = body.data.answers.filter((a) => !savedFor(a.questionId));
  if (cloud && !answers.length) {
    const outcome = outcomeOf(questionIds, previous);
    await recordPass(backend, caller.userId, body.data.lessonId, outcome);
    return send(res, 200, { results: known, lesson: outcome });
  }

  const questions = answers.map((a) => ({ ...byId.get(a.questionId)!, answerText: a.text, images: a.images }));
  const unanswered = questions.find((q) => !hasAnswer(q));
  if (unanswered) {
    const n = toBnDigits(questionIds.indexOf(unanswered.id) + 1);
    throw new HttpError(400, unanswered.answerOn === 'any' ? `প্রশ্ন ${n}-এর উত্তর ফাঁকা।` : `প্রশ্ন ${n}-এর উত্তর খাতায় করে ছবি দিতে হবে।`);
  }
  if (cfg.photoCheck) await checkPhotos(ctx, questions, (id) => toBnDigits(questionIds.indexOf(id) + 1));
  const settle = await reserve(ctx, { grade: 1 }, GRADE_ESTIMATE_USD);
  const messages = buildGraderMessages({ subjectTitle: RUBRICS.subjects[lesson.subjectId] ?? lesson.subjectId, lessonTitle: lesson.titleBn, questions, mark: randomUUID().slice(0, 8) });
  const local = cfg.mode === 'local';
  // Not stopped when the phone goes away: the grading is paid for either way, so it is finished and saved.
  const signal = AbortSignal.timeout(Math.max(1000, GRADER_TIMEOUT_MS - (Date.now() - startedAt)));
  let cost = 0;
  /** A call given up on halfway is probably still billed, so its estimate stays booked. */
  let unknownCost = 0;
  const late = (err: unknown): never => {
    unknownCost = GRADE_ESTIMATE_USD;
    if (err instanceof Error && err.name === 'TimeoutError') throw new HttpError(504, 'পরীক্ষক এবার অনেক সময় নিল, দেখা শেষ করতে পারেনি। তোমার উত্তর রাখা আছে, একটু পরে আবার জমা দাও।');
    throw err;
  };
  /** One examiner call: its reply text, why it stopped ('length' = cut off) and what it cost. */
  async function askExaminer(): Promise<{ content: string; finish: string; cost: number }> {
    if (cfg.graderProvider === 'gemini') {
      const r: GeminiReply =
        model === AGENT_ID
          ? await agentGenerate(keys.gemini, messages, signal)
          : await geminiGenerate(keys.gemini, model, messages, { maxTokens: GRADER_MAX_TOKENS, thinking: cfg.graderThinking, json: true }, signal);
      return { content: r.text, finish: r.finish, cost: geminiCost(model, r.usage) };
    }
    const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal,
      headers: { authorization: `Bearer ${keys.openrouter}`, 'content-type': 'application/json', 'X-Title': 'Pathshala 8' },
      body: JSON.stringify({
        model,
        messages,
        // Bengali feedback for up to 6 questions is long, and thinking tokens count against max_tokens:
        // with 4000 the model sometimes thought until the limit and sent an empty reply.
        max_tokens: GRADER_MAX_TOKENS,
        temperature: 0,
        reasoning: { effort: cfg.graderThinking },
        response_format: { type: 'json_object' },
        usage: { include: true },
        user: caller.userId,
      }),
    });
    const raw = await upstream.text();
    let json: { choices?: { message?: { content?: string }; finish_reason?: string }[]; usage?: { cost?: number }; error?: { message?: string } };
    try {
      json = JSON.parse(raw);
    } catch {
      throw serviceError(local, GRADER_DOWN, `OpenRouter (${model}) sent no JSON (${upstream.status}): ${errorDetail(raw)}`);
    }
    if (!upstream.ok) throw serviceError(local, GRADER_DOWN, `OpenRouter (${model}) ${upstream.status}: ${json.error?.message ?? 'unknown error'}`);
    const choice = json.choices?.[0];
    return { content: choice?.message?.content ?? '', finish: choice?.finish_reason ?? 'none', cost: json.usage?.cost ?? 0 };
  }
  let results;
  try {
    for (let attempt = 1; ; attempt++) {
      const reply = await askExaminer().catch((err: unknown) => {
        if (err instanceof GeminiError) throw serviceError(local, GRADER_DOWN, err.message);
        return late(err);
      });
      cost += reply.cost;
      const { content, finish } = reply;
      try {
        if (!content.trim()) throw new Error(`empty reply, finish_reason ${finish}`);
        results = parseGraderReply(content, questions.map((q) => q.id));
        break;
      } catch (err) {
        const why = err instanceof Error ? err.message : String(err);
        console.error(`[api] examiner (${model}) reply ${attempt} could not be read (${why}):`, content.slice(0, 500));
        // One quiet retry, only when it can still finish inside the time limit.
        if (attempt === 1 && Date.now() - startedAt < GRADER_RETRY_BEFORE_MS) continue;
        throw new HttpError(
          502,
          finish === 'length'
            ? 'পরীক্ষকের উত্তর মাঝপথে কেটে গেল। এবার কম প্রশ্ন একসঙ্গে জমা দাও (কয়েকটা প্রশ্ন ফাঁকা রেখে)।'
            : `পরীক্ষকের উত্তর পড়া গেল না${local ? ` (${why})` : ''}। তোমার উত্তর রাখা আছে, আবার জমা দাও।`,
        );
      }
    }
  } finally {
    await settle(cost + unknownCost);
  }
  let outcome = outcomeOf(questionIds, [...previous, { results: results.map((r) => ({ questionId: r.id, pass: r.pass })) }]);

  if (cloud) {
    const folder = `${body.data.lessonId}/${randomUUID()}`;
    // The grade is already paid for, so a failed photo upload must not throw it away: it is logged, and the
    // mentor page shows that photos are missing (photoPaths shorter than photos).
    const saved = await Promise.all(
      answers.map((a) =>
        a.images.length
          ? backend.savePhotos(caller.userId, body.data.lessonId, `${folder}/${a.questionId}`, a.images).catch((err: unknown) => {
              console.error(`[api] answer photos of ${a.questionId} not saved:`, err);
              return [] as string[];
            })
          : Promise.resolve([] as string[]),
      ),
    );
    const stored: StoredResult[] = results.map((r) => {
      const i = answers.findIndex((x) => x.questionId === r.id);
      const a = answers[i];
      return {
        photoPaths: saved[i],
        answerHash: hashes.get(r.id),
        questionId: r.id,
        pass: r.pass,
        answerText: a.text,
        photos: a.images.length,
        photoIssueBn: r.photoIssueBn,
        readBn: r.readBn,
        goodBn: r.goodBn,
        mistakesBn: r.mistakesBn,
        feedbackBn: r.feedbackBn,
      };
    });
    const row = { user_id: caller.userId, subject_id: lesson.subjectId, chapter_id: lesson.chapterId, lesson_id: body.data.lessonId };
    await backend.insertSubmission({ ...row, attempt: outcome.attempts, lesson_passed: outcome.passed, results: stored, model, cost_usd: cost });
    // Another phone may have passed the other questions while this grading ran.
    if (!outcome.passed) outcome = outcomeOf(questionIds, await backend.submissions(caller.userId, body.data.lessonId));
    await recordPass(backend, caller.userId, body.data.lessonId, outcome);
  }
  send(res, 200, { results: [...known, ...results], lesson: outcome });
}

const TtsBody = z.object({ text: z.string().min(1), lang: z.enum(['bn-IN', 'en-IN']).default('bn-IN'), speed: z.number().min(0.5).max(2).default(1) });

/** One sentence in, raw 16-bit PCM out (TTS_SAMPLE_RATE, mono), passed on as Sarvam streams it. */
export async function tts(ctx: Ctx) {
  const { req, res, keys } = ctx;
  requireStudent(ctx.caller);
  requireTutor(ctx.caller);
  if (!keys.sarvam) throw notSetUp(ctx.cfg.mode === 'local', 'দিদির গলা', 'Sarvam');
  const body = TtsBody.safeParse(await readJson(req, MAX_JSON));
  if (!body.success) throw new HttpError(400, `Bad speech request: ${body.error.issues[0]?.message}`);
  const text = body.data.text.trim().slice(0, TTS_MAX_CHARS);
  if (!text) throw new HttpError(400, 'No text.');
  await spend(ctx, { tts: text.length });
  const upstream = await fetch('https://api.sarvam.ai/text-to-speech/stream', {
    method: 'POST',
    signal: abortOnClose(res),
    headers: { 'api-subscription-key': keys.sarvam, 'content-type': 'application/json' },
    body: JSON.stringify({
      text,
      target_language_code: body.data.lang,
      model: SARVAM_TTS_MODEL,
      speaker: SPEAKERS[body.data.lang],
      pace: Math.min(1.5, Math.max(0.6, body.data.speed)),
      speech_sample_rate: TTS_SAMPLE_RATE,
      output_audio_codec: 'linear16',
    }),
  });
  if (!upstream.ok || !upstream.body) throw serviceError(ctx.cfg.mode === 'local', VOICE_DOWN, `Sarvam TTS ${upstream.status}: ${errorDetail(await upstream.text())}`);
  startStream(res, 'application/octet-stream');
  const reader = upstream.body.getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    res.write(value);
  }
  res.end();
}

const AUDIO_TYPES = /^audio\/(wav|x-wav|webm|ogg|mp4|mpeg|aac)$/;

export async function stt(ctx: Ctx) {
  const { req, res, keys } = ctx;
  requireStudent(ctx.caller);
  requireTutor(ctx.caller);
  // Gemini hearing streams straight to Google; this route is its fallback, so it uses Sarvam then.
  const chosen = ctx.cfg.mode === 'local' ? header(req, 'x-stt-provider') : ctx.cfg.hearing;
  const provider = chosen === 'deepgram' ? 'deepgram' : 'sarvam';
  const type = (req.headers['content-type'] ?? 'audio/wav').split(';')[0].trim();
  if (!AUDIO_TYPES.test(type)) throw new HttpError(415, `Unsupported audio type ${type}.`);
  const audio = await readBody(req, MAX_AUDIO);
  if (audio.length === 0) throw new HttpError(400, 'No audio.');
  if (provider === 'deepgram' && !keys.deepgram) throw notSetUp(ctx.cfg.mode === 'local', 'কথা শোনা', 'Deepgram');
  if (provider === 'sarvam' && !keys.sarvam) throw notSetUp(ctx.cfg.mode === 'local', 'কথা শোনা', 'Sarvam');
  const local = ctx.cfg.mode === 'local';
  const signal = AbortSignal.timeout(30_000);
  await spend(ctx, { stt: 1 });
  const started = Date.now();
  if (keys.openrouter) warm('https://openrouter.ai/api/v1/models?limit=1');

  if (provider === 'deepgram') {
    const url = `https://api.deepgram.com/v1/listen?model=${DEEPGRAM_STT_MODEL}&language=${ctx.cfg.deepgramLanguage}&smart_format=true&punctuate=true`;
    const upstream = await fetch(url, { method: 'POST', signal, headers: { authorization: `Token ${keys.deepgram}`, 'content-type': type }, body: new Uint8Array(audio) });
    if (!upstream.ok) throw serviceError(local, EARS_DOWN, `Deepgram ${upstream.status}: ${errorDetail(await upstream.text())}`);
    const json = (await upstream.json()) as { results?: { channels?: { alternatives?: { transcript?: string }[] }[] } };
    return send(res, 200, { transcript: json.results?.channels?.[0]?.alternatives?.[0]?.transcript ?? '', provider, ms: Date.now() - started });
  }

  const ext = type.includes('wav') ? 'wav' : type.includes('mp4') ? 'm4a' : 'webm';
  const form = new FormData();
  form.append('file', new Blob([new Uint8Array(audio)], { type }), `question.${ext}`);
  form.append('model', SARVAM_STT_MODEL);
  form.append('language_code', 'bn-IN');
  const upstream = await fetch('https://api.sarvam.ai/speech-to-text', { method: 'POST', signal, headers: { 'api-subscription-key': keys.sarvam }, body: form });
  if (!upstream.ok) throw serviceError(local, EARS_DOWN, `Sarvam STT ${upstream.status}: ${errorDetail(await upstream.text())}`);
  const json = (await upstream.json()) as { transcript?: string };
  send(res, 200, { transcript: json.transcript ?? '', provider, ms: Date.now() - started });
}

/** Tiny real calls, so Settings (local) or the admin (cloud) can see whether each key works. */
export async function check(ctx: Ctx) {
  const { res, cfg, caller, keys } = ctx;
  if (cfg.mode === 'cloud') requireMentor(caller);
  const probe = async (name: string, have: string, run: () => Promise<Response>) => {
    if (!have) return [name, { ok: false, message: 'no key' }] as const;
    try {
      const r = await run();
      return [name, r.ok ? { ok: true, message: 'works' } : { ok: false, message: `${r.status}: ${errorDetail(await r.text())}` }] as const;
    } catch (err) {
      return [name, { ok: false, message: err instanceof Error ? err.message : String(err) }] as const;
    }
  };
  const results = await Promise.all([
    probe('openrouter', keys.openrouter, () => fetch('https://openrouter.ai/api/v1/key', { headers: { authorization: `Bearer ${keys.openrouter}` } })),
    probe('sarvam', keys.sarvam, () =>
      fetch('https://api.sarvam.ai/text-to-speech', {
        method: 'POST',
        headers: { 'api-subscription-key': keys.sarvam, 'content-type': 'application/json' },
        body: JSON.stringify({ text: 'নমস্কার', target_language_code: 'bn-IN', model: SARVAM_TTS_MODEL, speaker: SPEAKERS['bn-IN'], speech_sample_rate: TTS_SAMPLE_RATE }),
      }),
    ),
    probe('deepgram', keys.deepgram, () => fetch('https://api.deepgram.com/v1/projects', { headers: { authorization: `Token ${keys.deepgram}` } })),
    probe('gemini', keys.gemini, () => fetch(`${GEMINI_API}/models?pageSize=1`, { headers: { 'x-goog-api-key': keys.gemini } })),
  ]);
  send(res, 200, Object.fromEntries(results));
}

