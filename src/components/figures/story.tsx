import { useId, type ReactNode } from 'react';
import { Badge, Chip } from './art';
import { C, T } from './kit';
import { LOOKS, Scene, Someone, type Look, type Mood } from './scene';

/* Props for the "Clouds" chapter and the English grammar and writing pages. */

/** A tied bundle of cut grass; (x, y) = its middle, 60 wide at s = 1. */
export function GrassBundle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -30 -8 Q -34 2 -28 9 Q 0 15 28 9 Q 34 2 30 -8 Q 0 -15 -30 -8 Z" fill="#6DAE45" />
      <path d="M -30 -8 l -7 -6 M -31 -2 l -9 -1 M -29 6 l -8 5 M 30 -8 l 7 -6 M 31 -2 l 9 -1 M 29 6 l 8 5" stroke="#6DAE45" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M -24 -5 Q 0 -10 24 -5 M -26 2 Q 0 -2 26 2 M -22 8 Q 0 5 22 8" stroke="#4C8A2E" strokeWidth={1.6} fill="none" />
      <path d="M -10 -12 Q -13 0 -10 13 M 10 -12 Q 13 0 10 13" stroke="#B5823F" strokeWidth={3} fill="none" />
    </g>
  );
}

/** An ox with a plough behind it, facing right; (x, y) = between its feet. */
export function OxAndPlough({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -62 -2 L -78 -42 M -64 -6 L -20 -34 L 22 -46" stroke="#8A6240" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M -70 4 L -52 4 L -62 -10 Z" fill="#6B7A86" />
      <g stroke="#E8DCC6" strokeWidth={7} strokeLinecap="round"><path d="M -18 -18 L -20 0 M -8 -18 L -6 0 M 18 -18 L 16 0 M 27 -18 L 29 0" /></g>
      <path d="M -26 -32 Q -28 -44 -14 -44 Q 2 -42 14 -47 Q 24 -56 34 -46 L 33 -22 Q 4 -12 -22 -17 Q -28 -22 -26 -32 Z" fill="#F4EBDA" stroke="#CDBFA3" strokeWidth={1} />
      <path d="M 30 -46 Q 38 -58 50 -52 L 60 -40 Q 60 -33 52 -34 L 40 -34 Z" fill="#F4EBDA" stroke="#CDBFA3" strokeWidth={1} />
      <path d="M 43 -54 Q 40 -66 48 -70 M 49 -53 Q 52 -64 60 -66" stroke="#7A6A55" strokeWidth={3} fill="none" strokeLinecap="round" />
      <circle cx={48} cy={-46} r={1.7} fill="#2A1C14" />
      <path d="M -26 -38 Q -36 -30 -32 -14" stroke="#CDBFA3" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** A bed seen from the side with someone asleep or sitting up; (x, y) = middle of its floor line, 150 wide at s = 1. */
export function Bed({ x, y, s = 1, awake, mood = 'wow', look = LOOKS.seeker }: { x: number; y: number; s?: number; awake?: boolean; mood?: Mood; look?: Look }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -70 0 V -50 M 70 0 V -38" stroke="#7B5535" strokeWidth={7} strokeLinecap="round" />
      <rect x={-70} y={-28} width={140} height={10} rx={3} fill="#9B6B43" />
      <rect x={-64} y={-38} width={130} height={12} rx={5} fill="#FFFDF6" stroke="#D8CDB6" />
      <rect x={-64} y={-49} width={36} height={14} rx={7} fill="#FFFFFF" stroke="#D8CDB6" />
      {awake
        ? <Someone x={-24} y={4} s={0.8} legs="sit" mood={mood} look={look} front={[28, -50]} back={[-18, -42]} shadow={false} />
        : <g transform="translate(34 -46) rotate(-90)"><Someone x={0} y={0} s={0.74} mood="sleep" look={look} front={[10, -46]} back={[-6, -46]} shadow={false} /></g>}
      <path d={awake ? 'M -26 -34 Q -20 -48 4 -44 Q 40 -46 66 -38 V -27 H -26 Z' : 'M -26 -34 Q -24 -62 0 -60 Q 42 -58 66 -42 V -27 H -26 Z'} fill="#5E8FC9" />
      <path d={awake ? 'M -22 -40 Q 18 -38 64 -33' : 'M -23 -44 Q 18 -46 64 -36'} stroke="#C9DDF3" strokeWidth={3} fill="none" />
    </g>
  );
}

/** Only a face in a ring, for mood charts. */
export function FaceDisc({ x, y, r = 20, mood, look = LOOKS.seeker, ring = C.highlight, bg = '#FFF6E0' }: { x: number; y: number; r?: number; mood: Mood; look?: Look; ring?: string; bg?: string }) {
  const id = `face${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g>
      <clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath>
      <circle cx={x} cy={y} r={r} fill={bg} />
      <g clipPath={`url(#${id})`}><Someone x={x - r * 0.08} y={y + r * 4.35} s={r / 22} mood={mood} look={look} shadow={false} /></g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={ring} strokeWidth={2.6} />
    </g>
  );
}

/** One numbered comic panel with its title strip on top. */
export function ComicPanel({ x, y, w = 176, h, n, title, sky, children }: { x: number; y: number; w?: number; h: number; n: number; title: string; sky?: Parameters<typeof Scene>[0]['sky']; children: ReactNode }) {
  return (
    <g>
      <Scene x={x} y={y} w={w} h={h} sky={sky}>
        {children}
        <rect x={x} y={y} width={w} height={26} fill="#FFFEFA" opacity={0.94} />
      </Scene>
      <Badge x={x + 16} y={y + 13} n={n} r={9.5} />
      <T x={x + 31} y={y + 18} size={14} weight={700}>{title}</T>
    </g>
  );
}

/** An English word from the page with its meaning, on one pill. */
export function Word({ x, y, en, bn, anchor = 'middle' }: { x: number; y: number; en: string; bn?: string; anchor?: 'start' | 'middle' | 'end' }) {
  return <Chip x={x} y={y} anchor={anchor} size={13} weight={700} bg="#FFFEFA" border="#8A8578">{bn ? `${en} = ${bn}` : en}</Chip>;
}

/** A clock showing a whole hour. */
export function Clock({ x, y, hour, r = 17 }: { x: number; y: number; hour: number; r?: number }) {
  const a = (hour * Math.PI) / 6;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#FFFEFA" stroke="#4D4A42" strokeWidth={2.4} />
      {[0, 3, 6, 9].map((h) => <circle key={h} cx={x + Math.sin((h * Math.PI) / 6) * r * 0.8} cy={y - Math.cos((h * Math.PI) / 6) * r * 0.8} r={1.4} fill="#4D4A42" />)}
      <path d={`M ${x} ${y} L ${x + Math.sin(a) * r * 0.5} ${y - Math.cos(a) * r * 0.5}`} stroke="#DC2626" strokeWidth={3.2} strokeLinecap="round" />
      <path d={`M ${x} ${y} V ${y - r * 0.72}`} stroke="#4D4A42" strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );
}

const COACH = ['#CFE3FB', '#FBE3B8', '#FAD3CB', '#CDEBD9'];
const COACH_EDGE = ['#4C86CC', '#C98A1B', '#CF6A55', '#3D9A6B'];

/** A sentence pattern as a train: one coach per part, example sentences in the same columns below. Draws 360 wide from y to y + 92 + 34·rows. */
export function SentenceTrain({ y, parts, rows }: { y: number; parts: [string, string][]; rows: string[][] }) {
  const w = [98, 72, 62, 92];
  const x = w.map((_, i) => 6 + w.slice(0, i).reduce((a, b) => a + b + 8, 0));
  return (
    <g>
      {parts.map(([top, sub], i) => (
        <g key={top}>
          {i > 0 && <path d={`M ${x[i] - 9} ${y + 50} H ${x[i] + 1}`} stroke="#4D4A42" strokeWidth={4} />}
          <path d={`M ${x[i]} ${y + 14} q ${w[i] / 2} -12 ${w[i]} 0 Z`} fill={COACH_EDGE[i]} />
          <rect x={x[i]} y={y + 13} width={w[i]} height={46} rx={6} fill={COACH[i]} stroke={COACH_EDGE[i]} strokeWidth={2} />
          <T x={x[i] + w[i] / 2} y={y + 33} anchor="middle" size={14} weight={700}>{top}</T>
          <T x={x[i] + w[i] / 2} y={y + 51} anchor="middle" size={13} color={C.ink2}>{sub}</T>
          {[16, w[i] - 16].map((cx) => <g key={cx}><circle cx={x[i] + cx} cy={y + 63} r={7} fill="#4D4A42" /><circle cx={x[i] + cx} cy={y + 63} r={2.4} fill="#D9D3C4" /></g>)}
        </g>
      ))}
      <path d={`M 2 ${y + 72} H 358`} stroke="#8A8578" strokeWidth={3} />
      {rows.map((row, r) => row.map((word, i) => (
        <g key={`${r}-${word}`}>
          <rect x={x[i]} y={y + 84 + r * 34} width={w[i]} height={28} rx={7} fill={COACH[i]} opacity={0.6} />
          <T x={x[i] + w[i] / 2} y={y + 103 + r * 34} anchor="middle" size={14} weight={600}>{word}</T>
        </g>
      )))}
    </g>
  );
}
