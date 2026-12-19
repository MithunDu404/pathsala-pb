import { z } from 'zod';
import { allowMode, spend, TutorMode, tutorSystem, type Ctx } from './ai.js';
import { requireStudent, requireTutor } from './auth.js';
import { GEMINI_LIVE_WS, GeminiError, LIVE_MODEL, liveSetup, mintToken, sessionCost, TRANSCRIBE_MODEL, transcribeSetup } from './gemini.js';
import { HttpError, notSetUp, readJson, send, serviceError } from './http.js';

/*
 * Gemini hearing (Transcribe Live) and talking (Live). The browser opens Google's WebSocket itself with a one-use
 * token minted here; the token is locked to the setup built here, so the key and the tutor's rules stay on the server.
 */

const MAX_JSON = 64 * 1024;
const EARS_DOWN = 'কথা শোনা এখন চলছে না। প্রশ্নটা লিখে পাঠাও।';
const TALK_DOWN = 'দিদির সাথে কথা বলা এখন চলছে না। প্রশ্নটা লিখে বা মাইকে জিজ্ঞাসা করো।';

const HearBody = z.object({ terms: z.array(z.string().trim().min(1).max(80)).max(1000).default([]) });
const TalkBody = z.object({ context: z.string().max(24_000), handle: z.string().min(1).max(4000).optional(), mode: TutorMode });
const Count = z.object({ modality: z.string().max(24), tokenCount: z.number().int().min(0).max(10_000_000) });
const UsageBody = z.object({
  model: z.enum([LIVE_MODEL, TRANSCRIBE_MODEL]),
  prompt: z.array(Count).max(12),
  response: z.array(Count).max(12),
});

function needGemini(ctx: Ctx, feature: string): string {
  requireStudent(ctx.caller);
  requireTutor(ctx.caller);
  if (!ctx.keys.gemini) throw notSetUp(ctx.cfg.mode === 'local', feature, 'Gemini');
  return ctx.keys.gemini;
}

async function ticket(ctx: Ctx, setup: Record<string, unknown>, friendly: string) {
  try {
    return { token: await mintToken(ctx.keys.gemini, setup), url: GEMINI_LIVE_WS, setup };
  } catch (err) {
    if (err instanceof GeminiError) throw serviceError(ctx.cfg.mode === 'local', friendly, err.message);
    throw err;
  }
}

/** POST /api/voice/gemini-token: one hearing session (Gemini Transcribe Live), the lesson's terms as vocabulary. */
export async function geminiToken(ctx: Ctx) {
  needGemini(ctx, 'কথা শোনা');
  const body = HearBody.safeParse(await readJson(ctx.req, MAX_JSON));
  if (!body.success) throw new HttpError(400, `Bad hearing request: ${body.error.issues[0]?.message}`);
  const t = await ticket(ctx, transcribeSetup([...new Set(body.data.terms)]), EARS_DOWN);
  await spend(ctx, { stt: 1 });
  send(ctx.res, 200, t);
}

/** POST /api/voice/gemini-live-token: one talking session (Gemini Live) with the tutor's rules and the lesson context. */
export async function geminiLiveToken(ctx: Ctx) {
  needGemini(ctx, 'দিদির সাথে মুখে কথা বলা');
  if (!ctx.cfg.talk) throw new HttpError(403, 'দিদির সাথে মুখে কথা বলা এখন বন্ধ আছে। প্রশ্নটা লিখে বা মাইকে জিজ্ঞাসা করো।');
  const body = TalkBody.safeParse(await readJson(ctx.req, MAX_JSON));
  if (!body.success) throw new HttpError(400, `Bad talk request: ${body.error.issues[0]?.message}`);
  allowMode(ctx.cfg, body.data.mode);
  const t = await ticket(ctx, liveSetup(tutorSystem(body.data.context, true, body.data.mode), body.data.handle), TALK_DOWN);
  await spend(ctx, { live: 1 });
  send(ctx.res, 200, t);
}

/** POST /api/voice/gemini-usage: the usageMetadata of a finished session, priced and recorded (never refused). */
export async function geminiUsage(ctx: Ctx) {
  requireStudent(ctx.caller);
  const body = UsageBody.safeParse(await readJson(ctx.req, MAX_JSON));
  if (!body.success) throw new HttpError(400, `Bad usage report: ${body.error.issues[0]?.message}`);
  const cost = sessionCost(body.data.model, body.data.prompt, body.data.response);
  if (cost > 0) await spend(ctx, { cost });
  send(ctx.res, 200, { ok: true });
}
