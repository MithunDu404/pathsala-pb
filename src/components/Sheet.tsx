import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  full?: boolean;
}

/** A native modal dialog: it holds the keyboard focus, gives it back on closing, and Esc or Android's Back closes it. */
function OpenSheet({ onClose, title, children, full }: Omit<Props, 'open'>) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);

  useLayoutEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => (pressedOutside.current = e.target === e.currentTarget)}
      onClick={(e) => {
        if (e.target === e.currentTarget && pressedOutside.current) onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none items-end justify-center overflow-hidden bg-transparent text-ink backdrop:bg-ink/40 open:flex sm:items-center"
    >
      <div className={`safe-bottom flex w-full max-w-2xl flex-col rounded-t-3xl bg-paper shadow-xl sm:rounded-3xl ${full ? 'h-[92dvh]' : 'max-h-[85dvh]'}`}>
        <div className="flex items-center gap-2 border-b border-line px-4 py-2">
          <h2 className="text-[20px]">{title}</h2>
          <button type="button" onClick={onClose} className="ml-auto grid size-12 place-items-center rounded-full text-xl" aria-label="বন্ধ করো">
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </dialog>,
    document.body,
  );
}

export default function Sheet({ open, ...rest }: Props) {
  return open ? <OpenSheet {...rest} /> : null;
}
