/*
 * Cloud mode = the server has DATABASE_URL + NEON_AUTH_BASE_URL (the build learns only that, as VITE_PATHSHALA_CLOUD).
 * Without them `npm run dev` runs in local mode; a production build shows a setup error instead of running without login.
 * The browser never talks to the database: everything goes through this site's /api.
 */
const CLOUD = (import.meta.env as Record<string, string | undefined>).VITE_PATHSHALA_CLOUD === '1';

export type CloudSetup = { kind: 'cloud' } | { kind: 'local' } | { kind: 'broken'; message: string };

export function cloudSetup(): CloudSetup {
  if (CLOUD) return { kind: 'cloud' };
  return import.meta.env.DEV ? { kind: 'local' } : { kind: 'broken', message: 'This build was made without DATABASE_URL and NEON_AUTH_BASE_URL. Set both in Vercel (see db/SETUP.md) and deploy again.' };
}

export const isCloud = () => CLOUD;

/** On a dead mobile connection a request can hang for minutes and block every later sync; give up and try again instead. */
export const fetchWithTimeout: typeof fetch = (url, init) => fetch(url, init?.signal ? init : { ...init, signal: AbortSignal.timeout(30_000) });
