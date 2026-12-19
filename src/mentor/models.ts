import type { ModelInfo } from '../../server/models';

export type { ModelInfo };
export type ModelSort = 'default' | 'price' | 'name';
export type ModelRole = 'chat' | 'grader';

export interface GraderCost {
  model: string;
  submissions: number;
  avgUsd: number;
}

/** USD per 1M tokens, as OpenRouter lists it. */
export function formatPrice(p: number | null): string {
  if (p == null) return '?';
  if (p < 0) return 'varies';
  if (p === 0) return 'free';
  if (p < 0.01) return '<$0.01';
  return `$${p < 1 ? p.toFixed(3).replace(/0+$/, '') : p.toFixed(2)}`;
}

export function formatContext(n: number | null): string {
  if (!n) return '';
  return n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : `${Math.round(n / 1000)}K`;
}

/** Why a model can't, or may not, do this job; empty when it is fine. */
export function modelProblem(m: ModelInfo, role: ModelRole): { block: boolean; text: string } | null {
  if (role !== 'grader') return m.agent ? { block: true, text: 'Examiner only' } : null;
  if (!m.images) return { block: true, text: "Can't read photos" };
  if (m.agent) return { block: false, text: 'Agent, experimental' };
  if (!m.json) return { block: false, text: 'No JSON mode listed' };
  return null;
}

/** Search (every word must match the id or name), then sort. "default" puts the current and default models first. */
export function filterModels(models: ModelInfo[], opts: { query: string; sort: ModelSort; first: string[] }): ModelInfo[] {
  const words = opts.query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = models.filter((m) => words.every((w) => `${m.id} ${m.name}`.toLowerCase().includes(w)));
  const known = (p: number | null) => (p == null || p < 0 ? Infinity : p);
  switch (opts.sort) {
    case 'price':
      return [...found].sort((a, b) => known(a.priceIn) + known(a.priceOut) - (known(b.priceIn) + known(b.priceOut)) || a.name.localeCompare(b.name));
    case 'name':
      return [...found].sort((a, b) => a.name.localeCompare(b.name));
    default: {
      const rank = (id: string) => {
        const i = opts.first.indexOf(id);
        return i < 0 ? opts.first.length : i;
      };
      return [...found].sort((a, b) => rank(a.id) - rank(b.id));
    }
  }
}
