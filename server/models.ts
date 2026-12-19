import { HttpError } from './http.js';

/** One OpenRouter model as the admin page shows it. Prices are USD per 1M tokens; below zero means it varies. */
export interface ModelInfo {
  id: string;
  name: string;
  context: number | null;
  priceIn: number | null;
  priceOut: number | null;
  images: boolean;
  json: boolean;
  /** The Antigravity agent: a sandboxed agent, not a plain model. */
  agent?: boolean;
}

export const MODEL_ID = /^[a-z0-9][a-z0-9._-]*\/[A-Za-z0-9][A-Za-z0-9._:-]*$/;

const TTL_MS = 60 * 60_000;
let cache: { at: number; models: ModelInfo[] } | null = null;

interface Raw {
  id?: unknown;
  name?: unknown;
  context_length?: unknown;
  pricing?: { prompt?: unknown; completion?: unknown };
  architecture?: { input_modalities?: unknown };
  supported_parameters?: unknown;
}

const perMillion = (v: unknown): number | null => {
  const n = typeof v === 'string' || typeof v === 'number' ? Number(v) : NaN;
  if (!Number.isFinite(n)) return null;
  return n < 0 ? -1 : Math.round(n * 1e6 * 1e4) / 1e4;
};

export function toModelInfo(r: Raw): ModelInfo | null {
  if (typeof r.id !== 'string' || !MODEL_ID.test(r.id)) return null;
  const params = Array.isArray(r.supported_parameters) ? r.supported_parameters : [];
  const inputs = Array.isArray(r.architecture?.input_modalities) ? r.architecture.input_modalities : [];
  return {
    id: r.id,
    name: typeof r.name === 'string' ? r.name : r.id,
    context: typeof r.context_length === 'number' ? r.context_length : null,
    priceIn: perMillion(r.pricing?.prompt),
    priceOut: perMillion(r.pricing?.completion),
    images: inputs.includes('image'),
    json: params.includes('response_format') || params.includes('structured_outputs'),
  };
}

/** OpenRouter's public model list (no key needed), kept for an hour. */
export async function openRouterModels(refresh = false): Promise<ModelInfo[]> {
  if (!refresh && cache && Date.now() - cache.at < TTL_MS) return cache.models;
  let res: Response;
  try {
    res = await fetch('https://openrouter.ai/api/v1/models', { signal: AbortSignal.timeout(15_000) });
  } catch (err) {
    console.error('[models] OpenRouter model list could not be fetched:', err);
    throw new HttpError(502, `OpenRouter's model list could not be loaded (${(err as Error).message}).`);
  }
  if (!res.ok) throw new HttpError(502, `OpenRouter's model list could not be loaded (${res.status}).`);
  const body = (await res.json()) as { data?: Raw[] };
  if (!Array.isArray(body.data)) throw new HttpError(502, 'OpenRouter sent a model list in an unknown shape.');
  const models = body.data.map(toModelInfo).filter((m): m is ModelInfo => m !== null);
  cache = { at: Date.now(), models };
  return models;
}

export function forgetModels() {
  cache = null;
}
