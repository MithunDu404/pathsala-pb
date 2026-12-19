import type { ComponentType } from 'react';
import { preloadable } from '../../lib/preloadable';

type Loader = () => Promise<{ default: ComponentType }>;

const figures = import.meta.glob<{ default: ComponentType }>('../figures/Fig*.tsx');

export function visualId(path: string): string {
  const name = path.split('/').pop()!.replace(/\.tsx$/, '');
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export const VISUALS: Record<string, ReturnType<typeof preloadable<object>>> = Object.fromEntries(
  Object.entries(figures).map(([path, load]) => [visualId(path), preloadable(load as Loader)]),
);

/** Fetches a figure's code ahead of time (the next page's), so turning the page shows it at once. */
export function preloadVisual(id: string | undefined) {
  if (!id) return;
  VISUALS[id]?.preload().catch((err: unknown) => console.warn(`Figure ${id} could not be fetched ahead of time; it loads when shown.`, err));
}
