import type { IncomingMessage, ServerResponse } from 'node:http';
import { configFromEnv } from '../server/config.js';
import { fail } from '../server/http.js';
import { createRouter } from '../server/router.js';

// The only Vercel function. vercel.json rewrites /api/* here; a deployment without the Neon settings answers 503.
const route = createRouter(configFromEnv(process.env, { allowLocal: false }));

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return route(req, res, () => fail(res, 404, 'Not found.'));
}
