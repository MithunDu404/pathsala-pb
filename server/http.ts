import type { IncomingMessage, ServerResponse } from 'node:http';

/** An error whose message is safe and useful to show the user (Bengali where the student sees it). */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  const declared = Number(req.headers['content-length']);
  if (declared > limit) return Promise.reject(new HttpError(413, `Request too large (over ${Math.round(limit / 1024)} KB).`));
  return new Promise((resolve, reject) => {
    let size = 0;
    const parts: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > limit) {
        reject(new HttpError(413, `Request too large (over ${Math.round(limit / 1024)} KB).`));
        req.destroy();
      } else parts.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(parts)));
    req.on('error', reject);
  });
}

export async function readJson(req: IncomingMessage, limit: number): Promise<unknown> {
  const raw = (await readBody(req, limit)).toString('utf8');
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'Body is not valid JSON.');
  }
}

export function header(req: IncomingMessage, name: string): string {
  const v = req.headers[name];
  return (Array.isArray(v) ? v[0] : (v ?? '')).trim();
}

/** Browsers mark requests from other sites; the API only serves this app's own pages. */
export function crossSite(req: IncomingMessage): boolean {
  const site = req.headers['sec-fetch-site'];
  if (site === 'cross-site' || site === 'same-site') return true;
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    const host = header(req, 'x-forwarded-host') || header(req, 'host');
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

const SECURITY_HEADERS: Record<string, string> = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
};

export function startStream(res: ServerResponse, contentType: string) {
  res.statusCode = 200;
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
  res.setHeader('content-type', contentType);
}

export function send(res: ServerResponse, status: number, body: unknown) {
  if (res.writableEnded) return;
  if (res.headersSent) {
    res.end();
    return;
  }
  res.statusCode = status;
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export function fail(res: ServerResponse, status: number, message: string) {
  send(res, status, { error: { message } });
}

/** Opens the TLS connection to a service the next step will call, so that call does not pay for the handshake. */
export function warm(url: string) {
  void fetch(url, { method: 'HEAD' }).catch((err: unknown) => console.warn(`[api] warm-up of ${url} failed:`, err));
}

/** The provider's own error message when its body is JSON, else the start of the raw body. */
export function errorDetail(body: string): string {
  try {
    const json = JSON.parse(body) as { error?: { message?: string } | string; message?: string };
    if (typeof json.error === 'string') return json.error;
    return json.error?.message ?? json.message ?? body.slice(0, 300);
  } catch {
    return body.slice(0, 300);
  }
}

/**
 * The AI or voice service failed. The details go to the log; a child sees only `friendly` (a developer's own
 * machine shows the details too).
 */
export function serviceError(local: boolean, friendly: string, detail: string): HttpError {
  console.error('[api] service failed:', detail);
  return new HttpError(502, local ? `${friendly} (${detail})` : friendly);
}

/**
 * A feature whose key is missing. The developer (local mode) learns which key; a child on the live site is only told
 * that it is off and to tell the grown-up who runs the app; the key's name goes to the log.
 */
export function notSetUp(local: boolean, feature: string, key: string): HttpError {
  if (local) return new HttpError(503, `${feature} চালু নেই: ${key} key নেই। সেটিংসে key বসাও।`);
  console.error(`[api] ${key} key missing: "${feature}" is off`);
  return new HttpError(503, `${feature} এখন চালু নেই। দাদাকে জানাও।`);
}

/** Aborts the upstream call when the browser goes away (closed sheet, new question). */
export function abortOnClose(res: ServerResponse): AbortSignal {
  const ctrl = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) ctrl.abort();
  });
  return ctrl.signal;
}
