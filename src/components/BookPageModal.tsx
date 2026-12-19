import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { toBnDigits } from '../lib/bn';
import Sheet from './Sheet';
import Notice from './Notice';

interface Props {
  open: boolean;
  onClose: () => void;
  subjectId: string;
  pages: [number, number];
  startPage?: number;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

export default function BookPageModal({ open, onClose, subjectId, pages, startPage }: Props) {
  const [page, setPage] = useState(startPage ?? pages[0]);
  const [zoom, setZoom] = useState(1);
  const [failed, setFailed] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<{ dist: number; zoom: number } | null>(null);

  useEffect(() => {
    if (open) setPage(startPage ?? pages[0]);
  }, [open, startPage, pages]);

  useEffect(() => {
    setZoom(1);
    setFailed(false);
  }, [page]);

  const go = (delta: number) => setPage((p) => Math.min(pages[1], Math.max(pages[0], p + delta)));
  const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

  const distance = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const onPointerDown = (e: PointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) pinchStart.current = { dist: distance(), zoom };
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinchStart.current) {
      setZoom(clampZoom((pinchStart.current.zoom * distance()) / pinchStart.current.dist));
    }
  };
  const onPointerUp = (e: PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
  };

  const src = `./book-pages/${subjectId}/p${String(page).padStart(3, '0')}.webp`;

  return (
    <Sheet open={open} onClose={onClose} title={`বইয়ের পাতা · পৃষ্ঠা ${toBnDigits(page)}`} full>
      <div className="flex h-full flex-col gap-3">
        <div
          className="flex-1 touch-pan-x touch-pan-y overflow-auto rounded-2xl border border-line bg-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
        >
          {failed ? (
            <Notice tone="hint" className="m-4">
              এই কপিতে বইয়ের পাতা রাখা হয়নি। পাঠ্যবই খুলে পৃষ্ঠা {toBnDigits(page)} দেখো।
            </Notice>
          ) : (
            <img
              key={src}
              src={src}
              alt={`বইয়ের পৃষ্ঠা ${toBnDigits(page)}`}
              loading="lazy"
              draggable={false}
              onError={() => setFailed(true)}
              style={{ width: `${zoom * 100}%`, maxWidth: 'none' }}
              className="mx-auto block select-none"
            />
          )}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="tactile min-h-12 px-4 disabled:opacity-40" onClick={() => go(-1)} disabled={page <= pages[0]} aria-label="আগের পাতা">
            ←
          </button>
          <span className="flex-1 text-center text-[15px] text-ink-2">
            পৃষ্ঠা {toBnDigits(page)} / {toBnDigits(pages[1])}
          </span>
          <button type="button" className="tactile min-h-12 px-4 disabled:opacity-40" onClick={() => setZoom((z) => clampZoom(z - 0.5))} aria-label="ছোটো করো">
            −
          </button>
          <button type="button" className="tactile min-h-12 px-4 disabled:opacity-40" onClick={() => setZoom((z) => clampZoom(z + 0.5))} aria-label="বড়ো করো">
            +
          </button>
          <button type="button" className="tactile min-h-12 px-4 disabled:opacity-40" onClick={() => go(1)} disabled={page >= pages[1]} aria-label="পরের পাতা">
            →
          </button>
        </div>
      </div>
    </Sheet>
  );
}
