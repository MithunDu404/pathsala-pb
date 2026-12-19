import type { IncomingMessage, ServerResponse } from 'node:http';
import { chat, check, grade, keysFor, status, stt, tts, type Ctx } from './ai.js';
import { authenticate, dbMeter, noMeter, settingsOwner, type Meter, type Verify } from './auth.js';
import { neonBackend, type Backend } from './backend.js';
import type { ServerConfig } from './config.js';
import { crossSite, fail, HttpError, send } from './http.js';
import { geminiLiveToken, geminiToken, geminiUsage } from './geminiVoice.js';
import { mentor } from './mentor.js';
import { liveSettings } from './settings.js';
import { authProxy, verifyToken } from './neonAuth.js';
import { student } from './student.js';

type Handler = (ctx: Ctx) => Promise<void> | void;

const ROUTES: Record<string, Handler> = {
  '/api/me': ({ res, caller }) => send(res, 200, caller.profile),
  '/api/status': status,
  '/api/check': check,
  '/api/ai/chat': chat,
  '/api/ai/grade': grade,
  '/api/voice/tts': tts,
  '/api/voice/stt': stt,
  '/api/voice/gemini-token': geminiToken,
  '/api/voice/gemini-live-token': geminiLiveToken,
  '/api/voice/gemini-usage': geminiUsage,
  '/api/student': student,
  '/api/mentor': mentor,
};

const SERVER_ERROR: Record<string, string> = {
  '/api/mentor': 'Server error. The details are in the server log (Vercel → Logs).',
};

/** Vercel sends every /api/* call to api/router.ts with the original path in ?path=. */
export function apiPath(rawUrl: string | undefined): string {
  const url = new URL(rawUrl ?? '/', 'http://x');
  if (url.pathname === '/api/router') return `/api/${url.searchParams.get('path') ?? ''}`.replace(/\/+$/, '');
  return url.pathname.replace(/\/+$/, '');
}

export function createRouter(cfg: ServerConfig, injected?: { backend?: Backend; meter?: Meter; verify?: Verify }) {
  const backend = injected?.backend ?? (cfg.mode === 'cloud' ? neonBackend(cfg.databaseUrl) : null);
  const meter = injected?.meter ?? (backend ? dbMeter(backend) : noMeter);
  const verify = injected?.verify ?? ((token: string) => verifyToken(cfg, token));

  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = apiPath(req.url);
    if (!path.startsWith('/api/')) return next();
    if (crossSite(req)) return fail(res, 403, 'Requests from other sites are not allowed.');
    try {
      if (path.startsWith('/api/auth/')) {
        if (cfg.mode !== 'cloud') throw new HttpError(503, 'Login is not set up on this server (Neon).');
        return await authProxy(req, res, cfg, path.slice('/api/auth/'.length));
      }
      const route = ROUTES[path];
      if (!route) return fail(res, 404, `No API route ${path}.`);
      if (req.method !== 'POST') return fail(res, 405, 'POST only.');
      // Both read the database (each cached 30 s); the settings are the caller's mentor's, so they come second.
      const caller = await authenticate(req, cfg, backend, verify);
      const live = (await liveSettings(cfg, backend, settingsOwner(caller))).cfg;
      await route({ req, res, cfg: live, baseCfg: cfg, caller, keys: keysFor(req, live), meter, backend });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      if (err instanceof HttpError) return fail(res, err.status, err.message);
      console.error(`[api] ${path} failed:`, err);
      const detail = err instanceof Error ? err.message : String(err);
      fail(res, 502, cfg.mode === 'local' ? `${path} failed: ${detail}` : SERVER_ERROR[path] ?? 'Server-এ একটা সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করো।');
    }
  };
}
