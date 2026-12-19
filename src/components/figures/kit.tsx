import { useState, type CSSProperties, type ReactNode } from 'react';
import Notice from '../Notice';

/*
 * Drawing kit for lesson figures. Every figure uses the same colour language so a student learns it once:
 * blue = a push or pull someone applies, purple = weight (the earth's pull), red = friction or any force that
 * opposes, green = support / reaction / buoyancy (a surface or liquid pushing back), sky = air pressure.
 * viewBox is 360 wide so 1 unit ≈ 1 CSS px on a phone; keep text at fontSize >= 14.
 */
export const C = {
  push: '#2563EB',
  weight: '#7C3AED',
  friction: '#DC2626',
  support: '#059669',
  air: '#0284C7',
  ink: '#1C1B18',
  ink2: '#4D4A42',
  muted: '#5F5A4F',
  paper: '#FFFEFA',
  stage: '#F3EFE6',
  wood: '#B7895A',
  woodDark: '#8A6A33',
  box: '#E9C98B',
  metal: '#5F5A4F',
  water: '#9CC9E8',
  waterDeep: '#6FAED8',
  salt: '#7FB3A8',
  mercury: '#A7ADB5',
  oil: '#E8C95A',
  kerosene: '#F2D27A',
  glass: '#BFDDE6',
  highlight: '#D97706',
};

export function Figure({ label, caption, children, viewBox = '0 0 360 220', controls }: { label: string; caption?: ReactNode; children: ReactNode; viewBox?: string; controls?: ReactNode }) {
  return (
    <figure className="space-y-2">
      <svg viewBox={viewBox} className="-mx-2 block max-h-[60vh] w-[calc(100%+1rem)] max-w-none sm:mx-auto sm:w-full" role="img" aria-label={label}>
        {children}
      </svg>
      {controls}
      {caption && <figcaption className="min-h-[2.8em] text-[15px] leading-snug text-ink-2" aria-live="off">{caption}</figcaption>}
    </figure>
  );
}

/** The same colours a step darker, for words: the arrow colours are too pale to read as small text. */
const TEXT_COLOR: Record<string, string> = { [C.friction]: '#B91C1C', [C.support]: '#047857', [C.air]: '#0369A1', [C.highlight]: '#A34A07' };

/** Text. `halo` paints a paper-coloured outline behind the letters so a label stays readable over lines and fills. */
export function T({ x, y, children, size = 15, anchor = 'start', color = C.ink, weight = 400, style, halo }: { x: number; y: number; children: ReactNode; size?: number; anchor?: 'start' | 'middle' | 'end'; color?: string; weight?: number; style?: CSSProperties; halo?: boolean | string }) {
  const haloStyle: CSSProperties | undefined = halo ? { paintOrder: 'stroke', stroke: halo === true ? C.paper : halo, strokeWidth: 4, strokeLinejoin: 'round' } : undefined;
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={TEXT_COLOR[color] ?? color} fontWeight={weight} style={{ ...haloStyle, ...style }}>
      {children}
    </text>
  );
}

/** A force arrow; the head is drawn as a polygon so no <marker> ids can collide between figures. */
export function Arrow({ x1, y1, x2, y2, color, width = 5, label, labelSide = 'end', labelSize = 14, dashed, className, style }: {
  x1: number; y1: number; x2: number; y2: number; color: string; width?: number; label?: ReactNode; labelSide?: 'end' | 'start' | 'above' | 'below'; labelSize?: number; dashed?: boolean; className?: string; style?: CSSProperties;
}) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 1) return null;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const head = Math.min(14, len * 0.6);
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const hw = head * 0.6;
  const pts = `${x2},${y2} ${bx - uy * hw},${by + ux * hw} ${bx + uy * hw},${by - ux * hw}`;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const lp =
    labelSide === 'end'
      ? { x: x2 + ux * 8 + (Math.abs(uy) > 0.7 ? 6 : 0), y: y2 + uy * 16 + (Math.abs(ux) > 0.7 ? 5 : 0), anchor: ux > 0.3 ? 'start' : ux < -0.3 ? 'end' : 'start' }
      : labelSide === 'start'
        ? { x: x1 - ux * 8, y: y1 - uy * 10 + 5, anchor: ux > 0.3 ? 'end' : 'start' }
        : { x: mx, y: labelSide === 'above' ? my - 10 : my + 20, anchor: 'middle' };
  return (
    <g className={className} style={style}>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '7 5' : undefined} />
      <polygon points={pts} fill={color} />
      {label && (
        <T x={lp.x} y={lp.y} anchor={lp.anchor as 'start' | 'end' | 'middle'} color={color} size={labelSize} weight={600}>
          {label}
        </T>
      )}
    </g>
  );
}

export function Ground({ x = 0, y, w = 360, color = C.wood, label }: { x?: number; y: number; w?: number; color?: string; label?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={12} rx={3} fill={color} />
      {label && <T x={x + 6} y={y + 28} size={13} color={C.muted}>{label}</T>}
    </g>
  );
}

export function Block({ x, y, w, h, label, fill = C.box, stroke = C.woodDark, size = 14, style }: { x: number; y: number; w: number; h: number; label?: ReactNode; fill?: string; stroke?: string; size?: number; style?: CSSProperties }) {
  return (
    <g style={style}>
      <rect x={x} y={y} width={w} height={h} rx={5} fill={fill} stroke={stroke} strokeWidth={2} />
      {label && (
        <T x={x + w / 2} y={y + h / 2 + size * 0.35} anchor="middle" size={size} weight={600} color={C.ink}>
          {label}
        </T>
      )}
    </g>
  );
}

/** A coil spring hanging down from (x, y) with the given stretched length. */
export function Spring({ x, y, length, width = 16, coils = 9, color = C.metal }: { x: number; y: number; length: number; width?: number; coils?: number; color?: string }) {
  const lead = 8;
  const body = Math.max(10, length - lead * 2);
  const step = body / (coils * 2);
  let d = `M ${x} ${y} L ${x} ${y + lead}`;
  for (let i = 0; i < coils * 2; i++) d += ` L ${x + (i % 2 === 0 ? width / 2 : -width / 2)} ${y + lead + step * (i + 0.5)}`;
  d += ` L ${x} ${y + lead + body} L ${x} ${y + length}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />;
}

/** An open container (walls + floor) with liquid filled to `level` px above the floor. */
export function Vessel({ x, bottom, w, h, level, fill = C.water, wall = C.ink2, children }: { x: number; bottom: number; w: number; h: number; level: number; fill?: string; wall?: string; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={bottom - level} width={w} height={level} fill={fill} />
      {children}
      <path d={`M ${x} ${bottom - h} V ${bottom} H ${x + w} V ${bottom - h}`} fill="none" stroke={wall} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
}

/** A vertical scale with ticks; returns nothing interactive. */
export function Scale({ x, y, h, ticks, labels }: { x: number; y: number; h: number; ticks: number; labels?: string[] }) {
  return (
    <g>
      <rect x={x} y={y} width={26} height={h} rx={3} fill={C.paper} stroke={C.ink2} strokeWidth={1.5} />
      {Array.from({ length: ticks + 1 }, (_, i) => {
        const ty = y + 6 + ((h - 12) * i) / ticks;
        return (
          <g key={i}>
            <line x1={x} y1={ty} x2={x + 10} y2={ty} stroke={C.ink2} strokeWidth={1.5} />
            {labels?.[i] && <T x={x + 32} y={ty + 5} size={13} color={C.ink2}>{labels[i]}</T>}
          </g>
        );
      })}
    </g>
  );
}

/** A figure with a few pictures in a row: the student taps a step button to see it. No timer, no animation. */
export function useStages(count: number) {
  const [stage, setStage] = useState(0);
  return { stage, setStage: (i: number) => setStage(Math.max(0, Math.min(count - 1, i))) };
}

export function StageSteps({ labels, stage, onPick }: { labels: string[]; stage: number; onPick: (i: number) => void }) {
  return (
    <div className="flex gap-1.5" role="tablist" aria-label="ছবির ধাপ">
      {labels.map((l, i) => (
        <button
          key={l}
          type="button"
          role="tab"
          aria-selected={stage === i}
          onClick={() => onPick(i)}
          className={`min-h-11 flex-1 rounded-lg border px-1.5 text-[13px] leading-tight ${stage === i ? 'border-[var(--accent)] bg-[var(--accent)] font-semibold text-card' : 'border-line bg-card text-ink-2'}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

/** Shows a group only when `show` is true (for stage-based figures). */
export function Show({ show, children }: { show: boolean; children: ReactNode }) {
  return <g style={{ opacity: show ? 1 : 0 }} aria-hidden={!show}>{children}</g>;
}

/** A dimension line with end ticks and a centred label. */
export function Dim({ x1, y1, x2, y2, label, side = 'above', color = C.ink2, size = 13 }: {
  x1: number; y1: number; x2: number; y2: number; label: ReactNode; side?: 'above' | 'below' | 'left' | 'right'; color?: string; size?: number;
}) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 1) return null;
  const tx = (-(y2 - y1) / len) * 4;
  const ty = ((x2 - x1) / len) * 4;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const pos =
    side === 'above' ? { x: mx, y: my - 6, anchor: 'middle' as const } :
    side === 'below' ? { x: mx, y: my + size + 2, anchor: 'middle' as const } :
    side === 'left' ? { x: mx - 6, y: my + size * 0.35, anchor: 'end' as const } :
    { x: mx + 6, y: my + size * 0.35, anchor: 'start' as const };
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.5} />
      <line x1={x1 - tx} y1={y1 - ty} x2={x1 + tx} y2={y1 + ty} stroke={color} strokeWidth={1.5} />
      <line x1={x2 - tx} y1={y2 - ty} x2={x2 + tx} y2={y2 + ty} stroke={color} strokeWidth={1.5} />
      <T x={pos.x} y={pos.y} anchor={pos.anchor} size={size} color={color} weight={600}>
        {label}
      </T>
    </g>
  );
}

/** Draws a right-angle square mark at vertex (cx, cy) between rays toward (ax, ay) and (bx, by). */
export function RightAngle({ cx, cy, ax, ay, bx, by, size = 10, color = C.friction, width = 1.8 }: {
  cx: number; cy: number; ax: number; ay: number; bx: number; by: number; size?: number; color?: string; width?: number;
}) {
  const la = Math.hypot(ax - cx, ay - cy);
  const lb = Math.hypot(bx - cx, by - cy);
  if (la < 1 || lb < 1) return null;
  const uax = ((ax - cx) / la) * size;
  const uay = ((ay - cy) / la) * size;
  const ubx = ((bx - cx) / lb) * size;
  const uby = ((by - cy) / lb) * size;
  return (
    <polyline
      points={`${cx + uax},${cy + uay} ${cx + uax + ubx},${cy + uay + uby} ${cx + ubx},${cy + uby}`}
      fill="none"
      stroke={color}
      strokeWidth={width}
    />
  );
}

/** A picture from public/book-art/. If it doesn't arrive (no internet on a first visit), says so instead of a broken image. */
function ArtImage({ src, alt }: { src: string; alt: string }) {
  const [tries, setTries] = useState(0);
  const [broken, setBroken] = useState(false);
  if (broken) {
    return (
      <Notice tone="hint" action={{ label: 'আবার দেখাও', onClick: () => { setBroken(false); setTries((n) => n + 1); } }}>
        ছবিটা এখন দেখানো যাচ্ছে না। ইন্টারনেট চালু করে আবার চেষ্টা করো।
      </Notice>
    );
  }
  return (
    <img
      key={tries}
      src={`${import.meta.env.BASE_URL}book-art/${src}`}
      alt={alt}
      onError={() => {
        console.error(`Book picture ${src} did not load.`);
        setBroken(true);
      }}
      className="mx-auto block max-h-[50vh] w-full rounded-lg object-contain"
    />
  );
}

/** Stands in for an illustration from the textbook, which this public copy does not include. */
export function BookPicture({ alt, caption, page }: { alt: string; caption: ReactNode; page: number }) {
  return (
    <figure className="space-y-2">
      <div role="img" aria-label={alt} className="flex min-h-40 items-center justify-center rounded-lg border-2 border-dashed border-line p-4 text-center text-[15px] text-ink-3">
        বইয়ের ছবি (পৃষ্ঠা {page}) এই কপিতে রাখা হয়নি। পাঠ্যবইয়ে ছবিটা দেখো।
      </div>
      <figcaption className="text-[15px] leading-snug text-ink-2">
        {caption} <span className="text-ink-3">(বইয়ের ছবি, পৃ. {page})</span>
      </figcaption>
    </figure>
  );
}

/** A story scene painted for this app (public/book-art/), labelled so it is never mistaken for the book's own picture. */
export function StoryScene({ src, alt, caption }: { src: string; alt: string; caption: ReactNode }) {
  return (
    <figure className="space-y-2">
      <ArtImage src={src} alt={alt} />
      <figcaption className="text-[15px] leading-snug text-ink-2">
        {caption} <span className="text-ink-3">(গল্পের দৃশ্য)</span>
      </figcaption>
    </figure>
  );
}
