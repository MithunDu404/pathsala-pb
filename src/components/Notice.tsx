import type { ReactNode } from 'react';

const TONE = {
  error: { role: 'alert', box: 'bg-wrong-tint text-wrong-ink', button: 'border-wrong' },
  hint: { role: 'status', box: 'bg-hint-tint text-hint-ink', button: 'border-hint' },
} as const;

/** The one way the student app shows a problem: a calm tinted box, read out by screen readers, with a way forward. */
export default function Notice({
  tone = 'error',
  children,
  action,
  className = '',
}: {
  tone?: keyof typeof TONE;
  children: ReactNode;
  action?: { label: string; onClick: () => void; disabled?: boolean };
  className?: string;
}) {
  const t = TONE[tone];
  return (
    <div role={t.role} className={`space-y-2 rounded-xl p-3 text-[15px] leading-relaxed ${t.box} ${className}`}>
      <p>{children}</p>
      {action && (
        <button type="button" onClick={action.onClick} disabled={action.disabled} className={`min-h-11 rounded-lg border bg-card px-4 font-semibold disabled:opacity-50 ${t.button}`}>
          {action.label}
        </button>
      )}
    </div>
  );
}
