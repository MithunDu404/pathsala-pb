import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { C, T } from './kit';
export { T };

/*
 * Illustration layer on top of kit.tsx: soft depth, real-world materials, readable labels, friendly people.
 * Rules in authoring/FIGURE-STYLE.md. Every gradient/filter id comes from useId, so figures never clash.
 */

function useSvgId(prefix: string) {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
}

/** Lifts its children off the page with a soft shadow (cards, blocks, objects in front). */
export function Lift({ children, dy = 2, blur = 2.5, opacity = 0.2 }: { children: ReactNode; dy?: number; blur?: number; opacity?: number }) {
  const id = useSvgId('lift');
  return (
    <g>
      <defs>
        <filter id={id} x="-25%" y="-25%" width="150%" height="170%">
          <feDropShadow dx="0" dy={dy} stdDeviation={blur} floodColor="#1C1B18" floodOpacity={opacity} />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
}

/** Rough text width for layout; Bengali conjuncts make it approximate, pass `width` when exactness matters. */
export function textWidth(text: string, size: number) {
  const chars = [...text].filter((ch) => !/[ঁ-ঃ়-্ৗৢৣ]/.test(ch)).length;
  return chars * size * 0.56;
}

/** A label on a rounded pill: never clashes with lines behind it. (x, y) is the pill's centre (anchor middle) or left/right edge.
 * The pill is sized to the rendered text (measured once fonts are ready); the estimate only covers the first paint. */
export function Chip({ x, y, children, color = C.ink, bg = C.paper, border, size = 13, weight = 600, anchor = 'middle', width, pad = 7 }: {
  x: number; y: number; children: string; color?: string; bg?: string; border?: string; size?: number; weight?: number; anchor?: 'start' | 'middle' | 'end'; width?: number; pad?: number;
}) {
  const textRef = useRef<SVGGElement>(null);
  const [measured, setMeasured] = useState<number | null>(null);
  useLayoutEffect(() => {
    const g = textRef.current;
    if (!g) return;
    let live = true;
    const measure = () => { if (live) setMeasured(g.getBBox().width); };
    measure();
    void document.fonts.ready.then(measure);
    return () => { live = false; };
  }, [children, size, weight]);
  const w = (width ?? measured ?? textWidth(children, size)) + pad * 2;
  const h = size + 10;
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return (
    <g>
      <rect x={left} y={y - h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={border ?? color} strokeOpacity={border ? 1 : 0.35} strokeWidth={1.2} />
      <g ref={textRef}>
        <T x={left + w / 2} y={y + size * 0.36} anchor="middle" size={size} weight={weight} color={color}>
          {children}
        </T>
      </g>
    </g>
  );
}

/** Points at something: a dot on the object, a thin leader line, and a chip with the words. */
export function Callout({ from, to, children, color = C.ink2, size = 13, anchor = 'middle' }: {
  from: [number, number]; to: [number, number]; children: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end';
}) {
  return (
    <g>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={1.3} />
      <circle cx={from[0]} cy={from[1]} r={2.8} fill={color} />
      <Chip x={to[0]} y={to[1]} color={color} size={size} anchor={anchor}>{children}</Chip>
    </g>
  );
}

/** A numbered circle for steps (1, 2, 3 …). */
export function Badge({ x, y, n, color = C.push, r = 11 }: { x: number; y: number; n: number | string; color?: string; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} />
      <T x={x} y={y + r * 0.42} anchor="middle" size={r * 1.15} weight={700} color="#fff">{String(n)}</T>
    </g>
  );
}

/** A soft rounded backdrop that groups one sub-picture, with an optional title chip on its top edge. */
export function Panel({ x, y, w, h, title, tone = C.paper, titleColor = C.ink2, children }: {
  x: number; y: number; w: number; h: number; title?: string; tone?: string; titleColor?: string; children?: ReactNode;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={tone} stroke="#D9D2C3" strokeWidth={1} />
      {title && <Chip x={x + 12} y={y} anchor="start" color={titleColor} bg={tone} border="#D9D2C3" size={12.5}>{title}</Chip>}
      {children}
    </g>
  );
}

/** Water (or any liquid) seen from the side: lighter at the top, deeper below, with a bright surface line. */
export function Liquid({ x, y, w, h, top = '#BFE0F5', bottom = '#5FA4D6', surface = '#E9F6FF' }: { x: number; y: number; w: number; h: number; top?: string; bottom?: string; surface?: string }) {
  const id = useSvgId('liq');
  if (h <= 0) return null;
  const waves = Array.from({ length: Math.max(1, Math.floor(w / 26)) }, (_, i) => x + 10 + i * 26);
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
      <line x1={x} y1={y + 1} x2={x + w} y2={y + 1} stroke={surface} strokeWidth={2} />
      {h > 18 && waves.map((wx) => wx + 12 < x + w && <path key={wx} d={`M ${wx} ${y + 8} q 3 -2.5 6 0 t 6 0`} fill="none" stroke={surface} strokeOpacity={0.7} strokeWidth={1.2} />)}
    </g>
  );
}

/** A glass beaker / jar with an optional liquid level (px above the inside floor). */
export function Beaker({ x, bottom, w, h, level = 0, liquid, wall = '#6B7A86' }: {
  x: number; bottom: number; w: number; h: number; level?: number; liquid?: { top: string; bottom: string; surface?: string }; wall?: string;
}) {
  const id = useSvgId('glass');
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
          <stop offset="0.18" stopColor="#FFFFFF" stopOpacity={0.05} />
          <stop offset="0.85" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.35} />
        </linearGradient>
      </defs>
      <rect x={x} y={bottom - h} width={w} height={h} fill="#EEF6FA" fillOpacity={0.6} />
      {level > 0 && <Liquid x={x} y={bottom - level} w={w} h={level} {...(liquid ?? {})} />}
      <rect x={x} y={bottom - h} width={w} height={h} fill={`url(#${id})`} />
      <path d={`M ${x - 3} ${bottom - h} V ${bottom + 2} Q ${x - 3} ${bottom + 4} ${x} ${bottom + 4} H ${x + w} Q ${x + w + 3} ${bottom + 4} ${x + w + 3} ${bottom + 2} V ${bottom - h}`} fill="none" stroke={wall} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
}

/** A wooden table top / floor plank with grain. */
export function Wood({ x, y, w, h = 14, light = '#D6A874', dark = '#A97A47' }: { x: number; y: number; w: number; h?: number; light?: string; dark?: string }) {
  const id = useSvgId('wood');
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={3} fill={`url(#${id})`} />
      <path d={`M ${x + w * 0.08} ${y + h * 0.45} q ${w * 0.1} -3 ${w * 0.22} 0 M ${x + w * 0.5} ${y + h * 0.6} q ${w * 0.12} -3 ${w * 0.26} 0`} fill="none" stroke={dark} strokeOpacity={0.45} strokeWidth={1} />
    </g>
  );
}

/** Ground with grass on top (outdoor scenes). */
export function Grass({ x, y, w, h = 16 }: { x: number; y: number; w: number; h?: number }) {
  const tufts = Array.from({ length: Math.floor(w / 18) }, (_, i) => x + 6 + i * 18);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#9C7A4F" />
      <rect x={x} y={y} width={w} height={5} fill="#6FAF5A" />
      {tufts.map((tx) => <path key={tx} d={`M ${tx} ${y} l 2 -6 l 2 6 l 2 -4 l 1 4`} fill="#5E9E4B" />)}
    </g>
  );
}

/** A soft sky band behind outdoor scenes. */
export function Sky({ x, y, w, h, top = '#CFE8F7', bottom = '#F3EFE6' }: { x: number; y: number; w: number; h: number; top?: string; bottom?: string }) {
  const id = useSvgId('sky');
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={`url(#${id})`} />
    </g>
  );
}

export function Cloud({ x, y, s = 1, fill = '#FFFFFF' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <ellipse cx={0} cy={0} rx={18} ry={11} />
      <ellipse cx={16} cy={-6} rx={14} ry={12} />
      <ellipse cx={30} cy={1} rx={14} ry={9} />
    </g>
  );
}

/** A box / block with a lit top edge and a darker side, so it reads as a solid object. */
export function Solid({ x, y, w, h, fill = C.box, edge = C.woodDark, label, size = 14, rx = 4 }: {
  x: number; y: number; w: number; h: number; fill?: string; edge?: string; label?: string; size?: number; rx?: number;
}) {
  const id = useSvgId('solid');
  return (
    <Lift dy={2} blur={2} opacity={0.18}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.45} />
          <stop offset="0.35" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.12} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={edge} strokeWidth={1.6} />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={`url(#${id})`} />
      {label && <T x={x + w / 2} y={y + h / 2 + size * 0.36} anchor="middle" size={size} weight={700} color={C.ink}>{label}</T>}
    </Lift>
  );
}

type Pose = 'stand' | 'push' | 'pull' | 'walk' | 'hold';

/**
 * A friendly flat-illustration person standing on (x, y) — y is the floor. `facing` 1 = looks right.
 * push: leans in with both arms forward · pull: leans back with arms forward · hold: one arm forward at chest height.
 * handAt() tells where the hands are, so arrows and objects can start exactly there.
 */
export function Person({ x, y, h = 96, facing = 1, pose = 'stand', shirt = '#3B82F6', pants = '#334155', skin = '#E3A774', hair = '#2E2018' }: {
  x: number; y: number; h?: number; facing?: 1 | -1; pose?: Pose; shirt?: string; pants?: string; skin?: string; hair?: string;
}) {
  const u = h / 96;
  const lean = pose === 'push' ? 10 : pose === 'pull' ? -8 : 0;
  const hip = { x: 0, y: -42 };
  const neck = { x: lean, y: -76 };
  const head = { x: lean + 1, y: -86 };
  const reach = pose === 'push' || pose === 'pull' ? 26 : pose === 'hold' ? 20 : 6;
  const handY = pose === 'stand' || pose === 'walk' ? -44 : pose === 'push' ? -50 : -58;
  const legA = pose === 'walk' || pose === 'push' ? { x: -10, y: 0 } : { x: -5, y: 0 };
  const legB = pose === 'walk' || pose === 'push' ? { x: 12, y: 0 } : { x: 5, y: 0 };
  const limb = { strokeLinecap: 'round' as const, fill: 'none' };
  return (
    <g transform={`translate(${x} ${y}) scale(${facing * u} ${u})`}>
      <ellipse cx={0} cy={2} rx={20} ry={3.5} fill="#1C1B18" opacity={0.12} />
      <path d={`M ${hip.x} ${hip.y} L ${legA.x} ${legA.y - 4}`} stroke={pants} strokeWidth={9} {...limb} />
      <path d={`M ${hip.x} ${hip.y} L ${legB.x} ${legB.y - 4}`} stroke={pants} strokeWidth={9} {...limb} />
      <ellipse cx={legA.x + 3} cy={-2} rx={7} ry={3.5} fill="#1F2937" />
      <ellipse cx={legB.x + 3} cy={-2} rx={7} ry={3.5} fill="#1F2937" />
      <path d={`M ${neck.x} ${neck.y + 4} L ${neck.x - 4 + reach * 0.15} ${handY + 22} M ${neck.x + 2} ${neck.y + 6} L ${reach} ${handY}`} stroke={skin} strokeWidth={6.5} {...limb} />
      <path d={`M ${hip.x - 10} ${hip.y + 4} Q ${lean * 0.5 - 12} ${neck.y + 2} ${neck.x} ${neck.y} Q ${lean * 0.5 + 12} ${neck.y + 2} ${hip.x + 10} ${hip.y + 4} Z`} fill={shirt} />
      <path d={`M ${neck.x + 3} ${neck.y + 6} L ${reach} ${handY}`} stroke={shirt} strokeWidth={8} strokeLinecap="round" opacity={0.95} />
      <circle cx={reach} cy={handY} r={4} fill={skin} />
      <circle cx={head.x} cy={head.y} r={11} fill={skin} />
      <path d={`M ${head.x - 11} ${head.y - 1} Q ${head.x - 10} ${head.y - 14} ${head.x + 1} ${head.y - 13} Q ${head.x + 12} ${head.y - 12} ${head.x + 11} ${head.y - 3} Q ${head.x + 4} ${head.y - 8} ${head.x - 11} ${head.y - 1} Z`} fill={hair} />
      <circle cx={head.x + 5} cy={head.y + 1} r={1.4} fill="#1C1B18" />
    </g>
  );
}

/** Where a Person's front hand is (to start an arrow or attach a rope / object there). */
export function handAt({ x, y, h = 96, facing = 1, pose = 'stand' }: { x: number; y: number; h?: number; facing?: 1 | -1; pose?: Pose }) {
  const u = h / 96;
  const reach = pose === 'push' || pose === 'pull' ? 26 : pose === 'hold' ? 20 : 6;
  const handY = pose === 'stand' || pose === 'walk' ? -44 : pose === 'push' ? -50 : -58;
  return { x: x + facing * reach * u, y: y + handY * u };
}
