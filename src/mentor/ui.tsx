import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { signOut } from '../lib/cloud/session';

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--subject-science)]';
const base = `inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-4 text-[15px] font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${focus}`;
/** The one main action of a form or screen. */
export const btnPrimary = `${base} bg-[var(--subject-science)] text-card hover:brightness-110`;
/** Other actions that change something but lose nothing. */
export const btn = `${base} border border-line-strong bg-card text-ink hover:bg-muted`;
/** Low-weight actions: Cancel, Hide, Done, "show more". */
export const btnGhost = `${base} px-3 text-ink-2 hover:bg-muted hover:text-ink`;
/** Opens a confirmation for something that loses data or locks someone out. */
export const btnDanger = `${base} border border-wrong bg-card text-wrong-ink hover:bg-wrong-tint`;
/** Small row actions in lists. */
export const btnSm = `inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-line-strong bg-card px-3 text-[14px] font-semibold hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45 ${focus}`;
export const btnSmDanger = `inline-flex min-h-11 items-center justify-center gap-1 rounded-lg px-3 text-[14px] font-semibold text-wrong-ink hover:bg-wrong-tint disabled:cursor-not-allowed disabled:opacity-45 ${focus}`;
export const input = 'min-h-11 w-full rounded-lg border border-line-strong bg-card px-3 text-[16px] outline-none focus:border-[var(--subject-science)] focus:ring-2 focus:ring-[var(--subject-science-tint)] disabled:bg-muted disabled:opacity-70';
export const card = 'rounded-2xl border border-line bg-card p-4 shadow-[var(--shadow-card)] sm:p-5';

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="text-[14px] font-semibold text-ink-2">{label}</span>
      <span className="mt-1 block">{children}</span>
      {hint && <span className="mt-1 block text-[13px] text-ink-3">{hint}</span>}
    </label>
  );
}

export function ErrorText({ error, onRetry }: { error: string; onRetry?: () => void }) {
  if (!error) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg bg-wrong-tint p-3 text-[14.5px] text-wrong-ink">
      <span className="min-w-0 flex-1">{error}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="min-h-11 rounded-lg border border-wrong px-3 font-semibold">
          Retry
        </button>
      )}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="rounded-lg bg-ok-tint p-3 text-[14.5px] text-ok-ink">{children}</p>;
}

export function Loading() {
  return <p className="py-6 text-center text-ink-3">Loading…</p>;
}

/**
 * Loads data once (and again on `reload()`); errors are shown, never swallowed. A failed reload keeps the old data
 * (so a half-filled form survives); data of other `deps` (another student) is never returned.
 */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[]): { data: T | null; error: string; loading: boolean; reload: () => void } {
  const [loaded, setLoaded] = useState<{ run: () => Promise<T>; data: T } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const run = useCallback(load, deps);
  useEffect(() => {
    let live = true;
    setError('');
    setLoading(true);
    run()
      .then((data) => live && setLoaded({ run, data }))
      .catch((err: unknown) => {
        console.error(err);
        if (live) setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [run, tick]);
  return { data: loaded?.run === run ? loaded.data : null, error, loading, reload: () => setTick((t) => t + 1) };
}

export function RefreshButton({ onClick, loading, label }: { onClick: () => void; loading: boolean; label: string }) {
  return (
    <button type="button" onClick={onClick} disabled={loading} className={btn}>
      <span aria-hidden>↻</span> {loading ? 'Loading…' : label}
    </button>
  );
}

/** A long list in pieces: the first `step` items, then a button for more; another `filter` starts from the top again. */
export function useMore<T>(list: T[], step: number, filter = ''): { shown: T[]; left: number; more: () => void } {
  const [opened, setOpened] = useState({ filter, count: step });
  const count = opened.filter === filter ? opened.count : step;
  return { shown: list.slice(0, count), left: Math.max(0, list.length - count), more: () => setOpened({ filter, count: count + step }) };
}

/** An empty number box is NaN, not 0: a cleared limit must never be saved as zero. */
export const toNumber = (text: string): number => (text.trim() === '' ? NaN : Number(text));

/** Dollar limits are stored with two decimals; more would be rounded without a word. */
export const isCents = (n: number): boolean => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;

/** Runs an action, tracking busy/error/success; returns true when it worked. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  async function run(fn: () => Promise<unknown>, success = ''): Promise<boolean> {
    setBusy(true);
    setError('');
    setDone('');
    try {
      await fn();
      setDone(success);
      return true;
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : String(err));
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, done, run, setError };
}

const dateTime = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const dateOnly = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

export const when = (iso: string) => dateTime.format(new Date(iso));
export const day = (iso: string) => dateOnly.format(new Date(iso.length === 10 ? `${iso}T12:00:00+05:30` : iso));

export function minutes(sec: number): string {
  if (sec > 0 && sec < 60) return 'less than 1 min';
  const m = Math.round(sec / 60);
  const hours = m >= 60 ? `${Math.floor(m / 60)} h` : '';
  return [hours, (m % 60 > 0 || !hours) && `${m % 60} min`].filter(Boolean).join(' ');
}

/** A parent sees how much of today's AI allowance is used, never dollars. */
/** AI cost in US dollars, e.g. $0.042. */
export function usd(spent: number): string {
  return `$${spent < 1 ? spent.toFixed(3) : spent.toFixed(2)}`;
}

export function ago(iso: string | undefined | null): string {
  if (!iso) return 'never';
  const mins = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (mins < 2) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

export function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start gap-3 py-2 text-left disabled:opacity-50"
    >
      <span className={`mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 ${checked ? 'bg-[var(--subject-science)]' : 'bg-line-strong'}`}>
        <span className={`size-5 rounded-full bg-card shadow ${checked ? 'translate-x-5' : ''}`} />
      </span>
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-[13.5px] text-ink-3">{hint}</span>}
      </span>
    </button>
  );
}

/** Study minutes per day, one teal series: hover or tap a bar for its value; screen readers get every day in the label. */
export function MinutesChart({ days }: { days: { date: string; sec: number }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(30 * 60, ...days.map((d) => d.sec));
  const W = 14;
  const GAP = 2;
  const H = 96;
  const width = days.length * (W + GAP);
  const shown = active ?? days.length - 1;
  const empty = days.every((d) => d.sec === 0);
  return (
    <figure className="relative">
      {empty && <p className="absolute inset-x-0 top-12 text-center text-[14px] text-ink-3">No study time in the last 14 days.</p>}
      <div className="flex items-baseline justify-between text-[13.5px] text-ink-3">
        <span>
          {day(days[shown].date)}: <strong className="text-ink">{minutes(days[shown].sec)}</strong>
        </span>
        <span>Top line = {minutes(max)}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${H + 2}`} className="mt-1 h-28 w-full" preserveAspectRatio="none" role="img" aria-label={`Daily study time. ${days.map((d) => `${day(d.date)}: ${minutes(d.sec)}`).join(', ')}`}>
        <line x1={0} x2={width} y1={0.5} y2={0.5} stroke="var(--border-subtle)" strokeWidth={1} strokeDasharray="3 3" />
        <line x1={0} x2={width} y1={H + 1} y2={H + 1} stroke="var(--border-subtle)" strokeWidth={1} />
        {days.map((d, i) => {
          const h = d.sec ? Math.max(5, (d.sec / max) * H) : 0;
          return (
            <g key={d.date} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onClick={() => setActive(i)}>
              <rect x={i * (W + GAP)} y={0} width={W + GAP} height={H + 2} fill="transparent" />
              {h > 0 && (
                <path
                  d={`M${i * (W + GAP)} ${H} v${-(h - 4)} q0 -4 4 -4 h${W - 8} q4 0 4 4 v${h - 4} z`}
                  fill="var(--subject-science)"
                  opacity={active === null || active === i ? 1 : 0.45}
                />
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 flex justify-between text-[12.5px] text-ink-3">
        <span>{day(days[0].date)}</span>
        <span>Today</span>
      </figcaption>
    </figure>
  );
}

/** Name button in the header; Logout sits inside it so it is never tapped by accident. */
function UserMenu({ user, items }: { user: string; items: { to: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  async function logout() {
    setBusy(true);
    setError('');
    try {
      await signOut();
    } catch (err) {
      console.error('Logout failed.', err);
      setError(`Logout didn't go through (${err instanceof Error ? err.message : String(err)}). Check the internet and try again.`);
      setBusy(false);
    }
  }

  const item = `flex min-h-11 w-full items-center rounded-lg px-3 text-left text-[15px] font-semibold hover:bg-muted ${'focus-visible:outline-2 focus-visible:outline-[var(--subject-science)]'}`;
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-label={`${user}, Account`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-card py-1 pl-1 pr-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-[var(--subject-science)]"
      >
        <span aria-hidden className="grid size-8 place-items-center rounded-full bg-[var(--subject-science-tint)] font-display text-[15px] font-bold text-[var(--subject-science)]">
          {(Array.from(user.trim())[0] ?? '?').toUpperCase()}
        </span>
        <span className="hidden max-w-40 truncate text-[14px] font-semibold sm:block">{user}</span>
        <span aria-hidden className="text-[11px] text-ink-3">▼</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-2 w-60 rounded-xl border border-line bg-card p-1.5 shadow-xl">
          <p className="truncate px-3 py-2 text-[14px] text-ink-3">{user}</p>
          {items.map((i) => (
            <Link key={i.to} role="menuitem" to={i.to} onClick={() => setOpen(false)} className={item}>
              {i.label}
            </Link>
          ))}
          <div className="my-1 border-t border-line" />
          <button type="button" role="menuitem" disabled={busy} onClick={() => void logout()} className={`${item} text-wrong-ink`}>
            {busy ? 'Logging out…' : 'Logout'}
          </button>
          {error && (
            <p role="alert" className="mx-1 rounded-lg bg-wrong-tint px-3 py-2 text-[13px] text-wrong-ink">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export interface NavItem {
  to: string;
  label: string;
  end?: boolean;
  /** Also highlighted on pages under this path (e.g. one student's pages under the students list). */
  also?: string;
}

/** Header + tab row of the admin page. */
export function ConsoleShell({ home, brand, role, nav, user, menu = [], extra, lang, children }: { home: string; brand: string; role: string; nav: NavItem[]; user: string; menu?: { to: string; label: string }[]; extra?: ReactNode; lang?: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const tab = (also: string | undefined) => ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center whitespace-nowrap border-b-2 px-3 text-[15px] font-semibold ${isActive || (also && pathname.startsWith(also)) ? 'border-[var(--subject-science)] text-ink' : 'border-transparent text-ink-3 hover:text-ink-2'}`;
  return (
    <div lang={lang} className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-3">
          <Link to={home} className="font-display text-xl font-bold text-[var(--subject-science)]">
            {brand}
          </Link>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-[13px] font-semibold text-ink-2">{role}</span>
          <span className="ml-auto" />
          <UserMenu user={user} items={menu} />
        </div>
        <nav className="mx-auto flex max-w-6xl overflow-x-auto px-2">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={tab(n.also)}>
              {n.label}
            </NavLink>
          ))}
          {extra}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">{children}</main>
    </div>
  );
}

export function PageHead({ title, desc, action }: { title: ReactNode; desc?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl">{title}</h1>
        {desc && <p className="mt-1 max-w-3xl text-[14.5px] text-ink-2">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export function Stat({ label, value, sub, tone }: { label: ReactNode; value: ReactNode; sub?: ReactNode; tone?: 'ok' | 'bad' | 'warn' }) {
  const color = tone === 'bad' ? 'text-wrong-ink' : tone === 'warn' ? 'text-hint-ink' : tone === 'ok' ? 'text-ok-ink' : '';
  return (
    <div className={card}>
      <p className="text-[13.5px] text-ink-3">{label}</p>
      <p className={`mt-0.5 text-[26px] font-bold leading-tight ${color}`}>{value}</p>
      {sub && <div className="mt-1 text-[13.5px] text-ink-3">{sub}</div>}
    </div>
  );
}

/** A thin used-of-limit bar; turns amber past 80% and red at the limit. */
export function Meter({ ratio, label }: { ratio: number; label: string }) {
  const r = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
  const color = r >= 1 ? 'bg-wrong' : r >= 0.8 ? 'bg-hint' : 'bg-[var(--subject-science)]';
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(r * 100)} className="h-2 rounded-full bg-muted">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${r * 100}%` }} />
    </div>
  );
}

const BADGE = {
  ok: 'bg-ok-tint text-ok-ink',
  bad: 'bg-wrong-tint text-wrong-ink',
  warn: 'bg-hint-tint text-hint-ink',
  plain: 'bg-muted text-ink-2',
} as const;

export function Badge({ tone = 'plain', children }: { tone?: keyof typeof BADGE; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[12.5px] font-semibold ${BADGE[tone]}`}>{children}</span>;
}

export function Avatar({ name }: { name: string }) {
  const letter = Array.from(name.trim())[0] ?? '?';
  return (
    <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--subject-science-tint)] font-display text-[18px] font-bold text-[var(--subject-science)]">
      {letter.toUpperCase()}
    </span>
  );
}

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch (err) {
      console.error('Clipboard write failed.', err);
      setState('failed');
    }
  }
  return (
    <button type="button" onClick={() => void copy()} className={btn}>
      {state === 'copied' ? 'Copied ✓' : state === 'failed' ? 'Copy failed' : label}
    </button>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong p-6 text-center">
      <p className="font-semibold text-ink-2">{title}</p>
      {children && <div className="mt-1 text-[14.5px] text-ink-3">{children}</div>}
    </div>
  );
}
