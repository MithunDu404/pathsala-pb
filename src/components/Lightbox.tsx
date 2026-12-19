import { useEffect, useRef, useState } from 'react';

/** Full-screen photo: Esc, the button or a tap beside the photo closes it; a tap on the photo switches to full size. */
export default function Lightbox({ src, alt, onClose, closeLabel }: { src: string; alt: string; onClose: () => void; closeLabel: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={alt}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-auto bg-ink/90 p-3 backdrop:bg-ink/60"
    >
      <button type="button" autoFocus onClick={() => ref.current?.close()} className="fixed right-3 top-3 z-10 min-h-11 rounded-lg bg-card px-4 text-[15px] font-semibold text-ink shadow-lg">
        ✕ {closeLabel}
      </button>
      <img
        src={src}
        alt={alt}
        onClick={() => setZoomed((z) => !z)}
        className={`rounded-lg ${zoomed ? 'max-w-none cursor-zoom-out' : 'mx-auto max-h-full max-w-full cursor-zoom-in object-contain'}`}
      />
    </dialog>
  );
}
