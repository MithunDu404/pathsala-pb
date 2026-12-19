import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

export interface ConfirmOptions {
  title: string;
  body?: ReactNode;
  /** The action's own name ("Delete", "Logout"), never "OK". */
  confirm: string;
  cancel?: string;
  /** danger = something is lost or someone is locked out; the button turns red. */
  tone?: 'danger' | 'primary';
}

interface Open extends ConfirmOptions {
  resolve: (ok: boolean) => void;
}

/** An in-app confirmation (replaces window.confirm): the safe choice has focus, Esc or a tap outside cancels. */
export function useConfirm(): [(o: ConfirmOptions) => Promise<boolean>, ReactNode] {
  const [open, setOpen] = useState<Open | null>(null);
  const ref = useRef<HTMLDialogElement>(null);

  const ask = useCallback((o: ConfirmOptions) => new Promise<boolean>((resolve) => setOpen({ ...o, resolve })), []);

  useEffect(() => {
    const d = ref.current;
    if (open && d && !d.open) d.showModal();
  }, [open]);

  function finish(ok: boolean) {
    if (!open) return;
    open.resolve(ok);
    ref.current?.close();
    setOpen(null);
  }

  const dialog = open ? (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        finish(false);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) finish(false);
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-card p-0 text-ink shadow-xl backdrop:bg-black/45"
    >
      <div className="space-y-3 p-5">
        <h2 id="confirm-title" className="text-lg font-bold leading-snug">
          {open.tone === 'danger' && <span aria-hidden className="mr-1.5 text-wrong">⚠</span>}
          {open.title}
        </h2>
        {open.body && <div className="text-[15px] leading-relaxed text-ink-2">{open.body}</div>}
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={() => finish(false)}
            className="min-h-12 rounded-xl border border-line-strong bg-card px-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            {open.cancel ?? 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => finish(true)}
            className={`min-h-12 rounded-xl px-5 font-semibold text-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
              open.tone === 'danger' ? 'bg-wrong' : 'bg-[var(--accent,var(--subject-science))]'
            }`}
          >
            {open.confirm}
          </button>
        </div>
      </div>
    </dialog>
  ) : null;

  return [ask, dialog];
}
