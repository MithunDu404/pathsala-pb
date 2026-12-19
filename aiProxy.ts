import type { Plugin } from 'vite';
import { loadEnv } from 'vite';
import { configFromEnv } from './server/config.ts';
import { createRouter } from './server/router.ts';

/*
 * Runs the same API as the Vercel function (server/*) inside `npm run dev` / `npm run preview`. Keys are read from
 * .env.local without a VITE_ prefix, so they never reach the browser bundle. With DATABASE_URL + NEON_AUTH_BASE_URL
 * it behaves exactly like production (login required); without them it is the local, no-login mode. `vite --host`
 * exposes these routes to the whole Wi-Fi network: use it only on a trusted home network.
 */
export function aiProxyPlugin(): Plugin {
  let route: ReturnType<typeof createRouter> | null = null;
  return {
    name: 'pathshala-ai-proxy',
    // The browser bundle learns only whether this build has a login (the addresses stay on the server).
    config(_, { mode }) {
      const cloud = configFromEnv(loadEnv(mode, process.cwd(), ''), { allowLocal: true }).mode === 'cloud';
      return { define: { 'import.meta.env.VITE_PATHSHALA_CLOUD': JSON.stringify(cloud ? '1' : '') } };
    },
    configResolved(config) {
      route = createRouter(configFromEnv(loadEnv(config.mode, config.root, ''), { allowLocal: true }));
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => route!(req, res, next));
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => route!(req, res, next));
    },
  };
}
