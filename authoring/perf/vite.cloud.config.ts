import path from 'node:path';
import { defineConfig, mergeConfig, type Plugin } from 'vite';
import base from '../../vite.config.ts';

// Measurement only (authoring/PERF-AUDIT.md): cloud mode against a fake auth/API with fixed delays (ms) taken from the live site's timings.
const SESSION_MS = Number(process.env.FAKE_SESSION_MS ?? 300);
const ME_MS = Number(process.env.FAKE_ME_MS ?? 400);
const API_MS = Number(process.env.FAKE_API_MS ?? 400);
const ID = '00000000-0000-4000-8000-000000000001';
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const profile = { id: ID, role: 'student', display_name: 'perf', username: 'perf', email: null, lock_lessons: false, tutor_enabled: true, disabled: false, created_at: '2026-01-01T00:00:00Z' };
const status = { chat: true, grader: true, graderModel: 'x', voice: true, deepgram: false, geminiHearing: false, geminiTalk: false, photoCheck: false, questionHelp: true, hearing: 'sarvam', voiceSpeed: 1 };

// PERF_OLD_AUTH=1 puts back the old start (wait for get-session + /api/me, offline fallback after 4 s) for the comparison.
const fake: Plugin = {
  name: 'perf-fake-cloud',
  enforce: 'pre',
  transform(code, id) {
    if (process.env.PERF_OLD_AUTH && id.replace(/\\/g, '/').endsWith('src/lib/cloud/session.ts')) {
      return code.replace(/  openOffline\(\);\r?\n  void load\(\);/, "  setTimeout(() => state.kind === 'loading' && openOffline(), navigator.onLine ? 4000 : 0);\n  void load();");
    }
    return null;
  },
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = req.url ?? '';
      if (!url.startsWith('/api/')) return next();
      const reply = (ms: number, body: unknown, headers: Record<string, string> = {}) =>
        setTimeout(() => { res.writeHead(200, { 'content-type': 'application/json', ...headers }); res.end(JSON.stringify(body)); }, ms);
      if (url.startsWith('/api/auth/get-session')) {
        const now = Math.floor(Date.now() / 1000);
        return reply(SESSION_MS, { user: { id: ID } }, { 'set-auth-jwt': `${b64({ alg: 'none' })}.${b64({ sub: ID, iat: now, exp: now + 900 })}.x` });
      }
      if (url.startsWith('/api/me')) return reply(ME_MS, profile);
      if (url.startsWith('/api/status')) return reply(API_MS, status);
      if (url.startsWith('/api/student')) {
        let body = '';
        req.on('data', (d) => (body += d));
        req.on('end', () => {
          const a = JSON.parse(body || '{}').action;
          reply(API_MS, a === 'pull' ? { progress: null, passes: [], open: [] } : a === 'push' ? { rev: 1 } : a === 'tasks' ? { tasks: [] } : { ok: true });
        });
        return;
      }
      return reply(API_MS, {});
    });
  },
};
const cloudDefine: Plugin = { name: 'perf-cloud-define', enforce: 'post', config: () => ({ define: { 'import.meta.env.VITE_PATHSHALA_CLOUD': JSON.stringify('1') } }) };
export default mergeConfig(base, defineConfig({ root: path.resolve(import.meta.dirname, '../..'), plugins: [fake, cloudDefine], build: { outDir: process.env.PERF_OUT!, emptyOutDir: true } }));
