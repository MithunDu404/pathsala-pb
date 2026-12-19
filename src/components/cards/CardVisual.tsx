import { Suspense } from 'react';
import { VISUALS } from '../visuals';

export default function CardVisual({ id, cardId }: { id: string; cardId: string }) {
  const Visual = VISUALS[id];
  if (!Visual) throw new Error(`Unknown visual "${id}" on card ${cardId}`);
  return (
    <div className="-mx-5 min-w-0 border-y border-line bg-stage px-3 pb-2.5 pt-2 sm:mx-0 sm:rounded-[16px_11px_18px_10px] sm:border-x">
      <Suspense fallback={<div className="h-56 animate-pulse rounded-xl bg-muted" />}>
        <Visual />
      </Suspense>
    </div>
  );
}
