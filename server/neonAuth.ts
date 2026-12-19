import type { IncomingMessage, ServerResponse } from 'node:http';
import { createPublicKey, verify as verifySignature, type KeyObject } from 'node:crypto';
import { STUDENT_EMAIL_DOMAIN } from '../src/lib/cloud/studentLogin.js';
import type { ServerConfig } from './config.js';
import { errorDetail, header, HttpError, readBody } from './http.js';

/*
 * Neon Auth (Managed Better Auth). The browser signs in through /api/auth/* on this site (a plain rewrite fails:
 * Neon refuses Vercel's x-forwarded-host, and Safari drops third-party cookies). The sign-in is an http-only cookie;
 * get-session answers with a short-lived JWT in `set-auth-jwt`, which the app sends as a Bearer token to /api/*.
 */

const SENT = ['content-type', 'cookie', 'origin', 'user-agent'];
const RETURNED = ['content-type', 'set-auth-jwt'];

function originOf(req: IncomingMessage): string {
  const origin = header(req, 'origin');
  if (origin) return origin;
  const host = header(req, 'x-forwarded-host') || header(req, 'host');
  const proto = header(req, 'x-forwarded-proto') || (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? 'http' : 'https');
  return `${proto}://${host}`;
}

function forwardHeaders(req: IncomingMessage): Headers {
  const h = new Headers();
  for (const name of SENT) {
    const v = header(req, name);
    if (v) h.set(name, v);
  }
  h.set('origin', originOf(req));
  return h;
}

/** The only Neon Auth calls the app makes. */
const AUTH_PATHS = new Set(['sign-in/email', 'sign-up/email', 'get-session', 'sign-out', 'change-password']);

/** Student logins are made only by the server; a sign-up with such an address would take that username away. */
function refuseStudentAddress(body: string) {
  let email: unknown;
  try {
    email = (JSON.parse(body) as { email?: unknown } | null)?.email;
  } catch {
    throw new HttpError(400, 'Body is not valid JSON.');
  }
  if (typeof email !== 'string' || email.trim().toLowerCase().endsWith(`@${STUDENT_EMAIL_DOMAIN}`)) throw new HttpError(400, 'This email address cannot be used.');
}

/** Passes one sign-in request (sign-in/email, get-session, sign-out, …) on to Neon Auth. */
export async function authProxy(req: IncomingMessage, res: ServerResponse, cfg: ServerConfig, path: string) {
  if (!AUTH_PATHS.has(path)) throw new HttpError(404, 'Not found.');
  const method = req.method === 'POST' ? 'POST' : 'GET';
  const body = method === 'POST' ? (await readBody(req, 16 * 1024)).toString('utf8') : undefined;
  if (path === 'sign-up/email') refuseStudentAddress(body ?? '');
  const answer = await fetch(`${cfg.neonAuthUrl}/${path}`, { method, headers: forwardHeaders(req), body });
  res.statusCode = answer.status;
  for (const name of RETURNED) {
    const v = answer.headers.get(name);
    if (v) res.setHeader(name, v);
  }
  const cookies = answer.headers.getSetCookie();
  if (cookies.length) res.setHeader('set-cookie', cookies);
  res.setHeader('cache-control', 'no-store');
  res.end(Buffer.from(await answer.arrayBuffer()));
}

let service: { email: string; cookie: string } | null = null;

/** Signs the server's own admin login in (NEON_AUTH_SERVICE_EMAIL) and keeps its session cookie for later calls. */
async function serviceSession(cfg: ServerConfig, req: IncomingMessage): Promise<string> {
  if (!cfg.serviceEmail || !cfg.servicePassword) {
    throw new HttpError(503, "Student logins can't be managed yet: the server needs its own admin login (NEON_AUTH_SERVICE_EMAIL and NEON_AUTH_SERVICE_PASSWORD, see db/SETUP.md).");
  }
  const answer = await fetch(`${cfg.neonAuthUrl}/sign-in/email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: originOf(req) },
    body: JSON.stringify({ email: cfg.serviceEmail, password: cfg.servicePassword }),
  });
  if (!answer.ok) {
    console.error(`[auth] service login sign-in ${answer.status}: ${(await answer.text()).slice(0, 500)}`);
    throw new HttpError(503, 'The server could not sign in with its own admin login (NEON_AUTH_SERVICE_EMAIL / NEON_AUTH_SERVICE_PASSWORD, see db/SETUP.md).');
  }
  const cookie = answer.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  if (!cookie) throw new Error('Neon Auth sign-in for the service login returned no session cookie');
  service = { email: cfg.serviceEmail, cookie };
  return cookie;
}

/**
 * One Better Auth admin call, made with the server's own admin login (Neon Auth checks that it is an admin). The
 * caller must already have checked that the signed-in mentor may do this to this user.
 */
export async function adminCall<T>(cfg: ServerConfig, req: IncomingMessage, path: string, body: Record<string, unknown>): Promise<T> {
  const call = (cookie: string) =>
    fetch(`${cfg.neonAuthUrl}/admin/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: originOf(req), cookie },
      body: JSON.stringify(body),
    });
  const reused = service?.email === cfg.serviceEmail ? service.cookie : null;
  let answer = await call(reused ?? (await serviceSession(cfg, req)));
  // The kept session may have ended: sign in once more.
  if (reused && (answer.status === 401 || answer.status === 403)) answer = await call(await serviceSession(cfg, req));
  const text = await answer.text();
  if (!answer.ok) {
    console.error(`[auth] admin/${path} ${answer.status}: ${text.slice(0, 500)}`);
    if (answer.status === 401 || answer.status === 403) throw new HttpError(503, "Neon Auth did not accept the server's own admin login: give the NEON_AUTH_SERVICE_EMAIL user the admin role (db/SETUP.md).");
    throw new HttpError(answer.status === 400 || answer.status === 422 ? 400 : 502, `Neon Auth: ${errorDetail(text)}`);
  }
  return (text ? JSON.parse(text) : {}) as T;
}

/** Tests start each case without a kept session. */
export function forgetServiceSession() {
  service = null;
}

interface Jwk {
  kid?: string;
  kty: string;
  crv?: string;
  x?: string;
}

const JWKS_TTL_MS = 60 * 60 * 1000;
let jwks: { url: string; at: number; keys: Map<string, KeyObject> } | null = null;

async function loadKeys(url: string): Promise<Map<string, KeyObject>> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`JWKS ${url} answered ${r.status}`);
  const { keys } = (await r.json()) as { keys: Jwk[] };
  const map = new Map<string, KeyObject>();
  for (const k of keys) map.set(k.kid ?? '', createPublicKey({ key: k as unknown as import('node:crypto').JsonWebKey, format: 'jwk' }));
  jwks = { url, at: Date.now(), keys: map };
  return map;
}

async function keyFor(cfg: ServerConfig, kid: string): Promise<KeyObject | undefined> {
  const url = `${cfg.neonAuthUrl}/.well-known/jwks.json`;
  const fresh = jwks && jwks.url === url && Date.now() - jwks.at < JWKS_TTL_MS;
  const keys = fresh ? jwks!.keys : await loadKeys(url);
  // A new signing key appears before the cached set expires.
  return keys.get(kid) ?? (fresh ? (await loadKeys(url)).get(kid) : undefined);
}

const b64 = (s: string) => Buffer.from(s, 'base64url');

/** The user id in a Neon Auth JWT, after checking its signature and expiry. */
export async function verifyToken(cfg: ServerConfig, token: string, now = Date.now()): Promise<string> {
  const expired = new HttpError(401, 'লগইনের মেয়াদ শেষ। আবার লগইন করো।');
  const parts = token.split('.');
  if (parts.length !== 3) throw expired;
  let head: { alg?: string; kid?: string };
  let claims: { sub?: unknown; exp?: unknown; nbf?: unknown };
  try {
    head = JSON.parse(b64(parts[0]).toString('utf8'));
    claims = JSON.parse(b64(parts[1]).toString('utf8'));
  } catch {
    throw expired;
  }
  if (head.alg !== 'EdDSA') throw expired;
  const key = await keyFor(cfg, head.kid ?? '');
  let signed = false;
  try {
    signed = Boolean(key) && verifySignature(null, Buffer.from(`${parts[0]}.${parts[1]}`), key!, b64(parts[2]));
  } catch (err) {
    console.warn('[auth] token signature could not be checked:', err);
  }
  if (!signed) throw expired;
  const seconds = now / 1000;
  if (typeof claims.exp !== 'number' || claims.exp < seconds - 30) throw expired;
  if (typeof claims.nbf === 'number' && claims.nbf > seconds + 30) throw expired;
  if (typeof claims.sub !== 'string' || !claims.sub) throw expired;
  return claims.sub;
}
