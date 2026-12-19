import { useId, type ReactNode } from 'react';
import { textWidth } from './art';
import { C, T } from './kit';

/*
 * Storybook layer on top of kit.tsx and art.tsx: people with faces and moods, weather, places, speech bubbles.
 * Use it when a page needs a scene; keep art.tsx for apparatus and labels.
 */

function useSceneId(prefix: string) {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
}

export type Mood = 'happy' | 'glad' | 'neutral' | 'sad' | 'wow' | 'think' | 'cross' | 'sleep';
type Hair = 'short' | 'plaits' | 'bun' | 'turban' | 'cap' | 'bald';
type Bottom = 'shorts' | 'trousers' | 'dhoti' | 'saree' | 'skirt';

export interface Look {
  shirt?: string;
  bottom?: Bottom;
  bottomColor?: string;
  hair?: Hair;
  hairColor?: string;
  beard?: boolean;
  skin?: string;
  accent?: string;
}

export const LOOKS = {
  boy: { shirt: '#2F80C9', bottom: 'shorts', bottomColor: '#5B4A3A', hair: 'short' },
  girl: { shirt: '#E0567A', bottom: 'skirt', bottomColor: '#6D4BB5', hair: 'plaits', accent: '#F5B83D' },
  seeker: { shirt: '#F08A3C', bottom: 'shorts', bottomColor: '#4F6B8A', hair: 'short' },
  mother: { shirt: '#B23A68', bottom: 'saree', bottomColor: '#D9558A', hair: 'bun', accent: '#F5C451' },
  grasscutter: { shirt: '#F3EBD8', bottom: 'dhoti', bottomColor: '#EDE3CB', hair: 'turban', accent: '#D9822B', skin: '#C98D5C' },
  farmer: { shirt: '#7FA65A', bottom: 'dhoti', bottomColor: '#F1E8D2', hair: 'turban', accent: '#C43D3D', skin: '#BF8251' },
  elder: { shirt: '#EFE6D3', bottom: 'dhoti', bottomColor: '#E2D6BC', hair: 'cap', hairColor: '#E9E6DF', accent: '#F4F1E8', beard: true, skin: '#CE9566' },
  uncle: { shirt: '#4E9A8A', bottom: 'trousers', bottomColor: '#5F5A4F', hair: 'short', hairColor: '#4A4A4A', skin: '#CE9566' },
} satisfies Record<string, Look>;

type Pt = [number, number];

/** Arm from shoulder to hand with a natural elbow. */
function arm([sx, sy]: Pt, [hx, hy]: Pt, bend: number) {
  const len = Math.hypot(hx - sx, hy - sy) || 1;
  const slack = Math.max(0, 34 - len) * 0.75 + 2;
  const nx = (-(hy - sy) / len) * slack * bend;
  const ny = ((hx - sx) / len) * slack * bend;
  return `M ${sx} ${sy} Q ${(sx + hx) / 2 + nx} ${(sy + hy) / 2 + ny} ${hx} ${hy}`;
}

function Face({ mood, hairColor }: { mood: Mood; hairColor: string }) {
  const ink = '#2A1C14';
  const stroke = { stroke: ink, strokeWidth: 1.7, strokeLinecap: 'round' as const, fill: 'none' };
  const closed = mood === 'sleep' || mood === 'glad';
  const eyeY = -96;
  return (
    <g>
      {closed ? (
        <path d={mood === 'glad' ? `M -2.5 ${eyeY + 1} q 2.5 -3.5 5 0 M 7.5 ${eyeY + 1} q 2.5 -3.5 5 0` : `M -2.5 ${eyeY} q 2.5 3 5 0 M 7.5 ${eyeY} q 2.5 3 5 0`} {...stroke} />
      ) : (
        <g>
          {[0, 10].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex} cy={eyeY} rx={mood === 'wow' ? 3.3 : 2.7} ry={mood === 'wow' ? 3.9 : 3.1} fill="#fff" />
              <circle cx={ex + 0.8} cy={eyeY + (mood === 'think' ? -1.3 : mood === 'sad' ? 1 : 0.2)} r={1.9} fill={ink} />
            </g>
          ))}
        </g>
      )}
      {mood === 'sad' && <path d={`M -3.5 ${eyeY - 5} l 5.5 -2 M 13 ${eyeY - 5} l -5.5 -2`} {...stroke} stroke={hairColor} />}
      {mood === 'cross' && <path d={`M -3.5 ${eyeY - 7} l 6 2.5 M 13.5 ${eyeY - 7} l -6 2.5`} {...stroke} stroke={hairColor} />}
      {(mood === 'wow' || mood === 'think') && <path d={`M -3 ${eyeY - 6.5} q 2.5 -2.5 5 -0.5 M 8 ${eyeY - 7} q 2.5 -2 5 0.5`} {...stroke} stroke={hairColor} />}
      {(mood === 'happy' || mood === 'glad') && <path d="M 0 -89 Q 5 -81 10.5 -89 Z" fill="#8E2B2B" />}
      {mood === 'neutral' && <path d="M 2 -87.5 q 3.5 2 7 0" {...stroke} />}
      {mood === 'think' && <path d="M 3 -87 l 6 -1" {...stroke} />}
      {mood === 'sleep' && <path d="M 3 -87.5 q 2.5 1.5 5 0" {...stroke} />}
      {(mood === 'sad' || mood === 'cross') && <path d="M 1.5 -85.5 q 4 -4 8 0" {...stroke} />}
      {mood === 'wow' && <ellipse cx={5.5} cy={-86.5} rx={2.8} ry={3.6} fill="#8E2B2B" />}
      {(mood === 'happy' || mood === 'glad') && <g fill="#E8735A" opacity={0.35}><circle cx={-5} cy={-90.5} r={2.6} /><circle cx={14} cy={-90.5} r={2.2} /></g>}
    </g>
  );
}

/**
 * A storybook person. (x, y) = the feet (for sit: the feet hang 40 below the seat). `front`/`back` = the two hands,
 * measured from the feet in body units, looking right; `facing` -1 mirrors everything. About 112 units tall at s = 1.
 */
export function Someone({ x, y, s = 1, facing = 1, mood = 'neutral', legs = 'stand', front = [15, -44], back = [-15, -44], look = {}, shadow = true }: {
  x: number; y: number; s?: number; facing?: 1 | -1; mood?: Mood; legs?: 'stand' | 'walk' | 'sit'; front?: Pt; back?: Pt; look?: Look; shadow?: boolean;
}) {
  const { shirt = '#2F80C9', bottom = 'shorts', bottomColor = '#5B4A3A', hair = 'short', hairColor = '#2B1D16', beard, skin = '#DDA273', accent = '#F5B83D' } = look;
  const sit = legs === 'sit';
  const a: Pt = sit ? [20, -3] : legs === 'walk' ? [-13, -4] : [-6, -3];
  const b: Pt = sit ? [12, -3] : legs === 'walk' ? [13, -3] : [6, -3];
  const leg = (p: Pt) => (sit ? `M 0 -41 L ${p[0] - 2} -41 L ${p[0]} ${p[1]}` : `M ${p[0] * 0.5} -42 L ${p[0]} ${p[1]}`);
  const long = bottom === 'trousers' || bottom === 'dhoti';
  const limb = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const sleeve = (p: Pt, from: Pt): Pt => [from[0] + (p[0] - from[0]) * 0.36, from[1] + (p[1] - from[1]) * 0.36 + 1];
  const sf: Pt = [9, -72];
  const sb: Pt = [-9, -72];
  return (
    <g transform={`translate(${x} ${y}) scale(${facing * s} ${s})`}>
      {shadow && !sit && <ellipse cx={1} cy={0} rx={21} ry={3.6} fill="#1C1B18" opacity={0.14} />}
      <path d={arm(sb, back, -1)} stroke={skin} strokeWidth={6.4} {...limb} />
      <path d={`M ${sb[0]} ${sb[1]} L ${sleeve(back, sb).join(' ')}`} stroke={shirt} strokeWidth={9.5} {...limb} />
      <circle cx={back[0]} cy={back[1]} r={4} fill={skin} />
      {hair === 'plaits' && <path d="M -11 -96 Q -21 -84 -15 -70" stroke={hairColor} strokeWidth={6} {...limb} />}
      {[a, b].map((p, i) => (
        <g key={i}>
          <path d={leg(p)} stroke={long ? bottomColor : skin} strokeWidth={long ? 11 : 7.5} {...limb} />
          {!long && bottom === 'shorts' && <path d={sit ? 'M 0 -41 L 11 -41' : `M ${p[0] * 0.5} -42 L ${p[0] * 0.78} -24`} stroke={bottomColor} strokeWidth={12} {...limb} strokeLinecap="butt" />}
          <path d={`M ${p[0] - 4} ${p[1] + 3.5} q 0 -6 6 -5.5 q 7 1 7.5 5.5 Z`} fill="#4A3326" />
        </g>
      ))}
      {bottom === 'skirt' && <path d="M -11 -46 L 11 -46 L 17 -20 Q 0 -15 -17 -20 Z" fill={bottomColor} />}
      {bottom === 'saree' && !sit && <path d="M -12 -48 L 12 -48 L 17 -5 Q 0 0 -17 -5 Z" fill={bottomColor} />}
      {bottom === 'saree' && !sit && <path d="M -16.6 -9 Q 0 -4 16.6 -9" stroke={accent} strokeWidth={3} fill="none" />}
      <path d="M -13 -71 Q -13 -79 -5 -79 L 6 -79 Q 14 -79 14 -71 L 13 -41 Q 0 -37 -13 -41 Z" fill={shirt} />
      {bottom === 'saree' && <path d="M -11 -79 Q 6 -66 13 -44 L 4 -42 Q -6 -60 -14 -70 Z" fill={bottomColor} stroke={accent} strokeWidth={1.4} />}
      <path d="M -13 -71 Q -13 -60 -13 -41 Q -8 -39 -5 -39 Q -9 -58 -7 -78 Q -13 -78 -13 -71 Z" fill="#000" opacity={0.08} />
      <rect x={-3.5} y={-84} width={8} height={8} rx={3} fill={skin} />
      <circle cx={2} cy={-95} r={15.5} fill={skin} />
      <ellipse cx={-12} cy={-93} rx={3} ry={4} fill={skin} />
      {beard && <path d="M -9 -90 Q -8 -70 6 -70 Q 17 -73 17 -90 Q 11 -82 5 -84 Q -2 -82 -9 -90 Z" fill="#F0EDE6" stroke="#D5D0C4" strokeWidth={0.8} />}
      <Face mood={mood} hairColor={hairColor} />
      {beard && <path d="M -1 -90 Q 5 -93 11.5 -90 Q 5 -87.5 -1 -90 Z" fill="#F0EDE6" />}
      {(hair === 'short' || hair === 'plaits' || hair === 'bun') && (
        <path d="M -13.5 -92 Q -18 -113 1 -113 Q 18 -113 17 -97 Q 13 -105 4 -104.5 Q -7 -105 -10 -97 Q -11 -93 -13.5 -92 Z" fill={hairColor} />
      )}
      {hair === 'short' && <path d="M 4 -112 q 5 -5 8 -2 q -3 1 -3 4 Z" fill={hairColor} />}
      {hair === 'bun' && <circle cx={-14} cy={-101} r={6.5} fill={hairColor} />}
      {hair === 'plaits' && <circle cx={-15} cy={-72} r={3.4} fill={accent} />}
      {hair === 'turban' && (
        <g>
          <path d="M -15 -100 Q -15 -117 3 -117 Q 20 -116 18.5 -100 Q 2 -106 -15 -100 Z" fill={accent} />
          <path d="M -14 -103 Q 2 -115 17 -108 M -12 -108 Q 3 -119 14 -112" stroke="#000" strokeOpacity={0.15} strokeWidth={1.6} fill="none" />
        </g>
      )}
      {hair === 'cap' && (
        <g>
          <path d="M -13.5 -93 Q -15 -101 -11 -104 L -10 -96 Z" fill={hairColor} />
          <path d="M -13 -102 Q -10 -114 3 -114 Q 16 -114 17 -102 Q 2 -107 -13 -102 Z" fill={accent} stroke="#D5D0C4" strokeWidth={1} />
        </g>
      )}
      <path d={arm(sf, front, -1)} stroke={skin} strokeWidth={6.4} {...limb} />
      <path d={`M ${sf[0]} ${sf[1]} L ${sleeve(front, sf).join(' ')}`} stroke={shirt} strokeWidth={10} {...limb} />
      <path d={`M ${sf[0]} ${sf[1]} L ${sleeve(front, sf).join(' ')}`} stroke="#000" strokeOpacity={0.06} strokeWidth={10} {...limb} />
      <circle cx={front[0]} cy={front[1]} r={4.2} fill={skin} />
    </g>
  );
}

const SKIES = {
  day: ['#A9DAF5', '#EAF6FC'],
  hot: ['#FBD98A', '#FDF2D5'],
  dawn: ['#BFE3F7', '#FDEBD2'],
  night: ['#0F1B3D', '#2C3F73'],
  storm: ['#39465F', '#7C8AA3'],
  rain: ['#8DA5BA', '#C9D7E0'],
  space: ['#0B1026', '#1B2450'],
  room: ['#F9EBD3', '#FDF6E9'],
  plain: ['#FBF8F0', '#F6F0E2'],
} as const;

/** One framed picture: rounded corners, a sky or room behind, everything inside clipped to the frame. */
export function Scene({ x = 0, y = 0, w = 360, h, sky = 'day', children }: { x?: number; y?: number; w?: number; h: number; sky?: keyof typeof SKIES; children?: ReactNode }) {
  const id = useSceneId('scene');
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKIES[sky][0]} />
          <stop offset="1" stopColor={SKIES[sky][1]} />
        </linearGradient>
        <clipPath id={`${id}c`}><rect x={x} y={y} width={w} height={h} rx={14} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x={x} y={y} width={w} height={h} fill={`url(#${id}g)`} />
        {children}
      </g>
      <rect x={x + 0.5} y={y + 0.5} width={w - 1} height={h - 1} rx={14} fill="none" stroke="#1C1B18" strokeOpacity={0.14} />
    </g>
  );
}

export function Sun({ x, y, r = 18, hot }: { x: number; y: number; r?: number; hot?: boolean }) {
  const rays = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
  return (
    <g>
      <circle cx={x} cy={y} r={r * (hot ? 2.1 : 1.7)} fill="#FFD75E" opacity={0.25} />
      {rays.map((a) => (
        <line key={a} x1={x + Math.cos(a) * r * 1.22} y1={y + Math.sin(a) * r * 1.22} x2={x + Math.cos(a) * r * (hot ? 1.85 : 1.55)} y2={y + Math.sin(a) * r * (hot ? 1.85 : 1.55)} stroke="#F5A524" strokeWidth={2.6} strokeLinecap="round" />
      ))}
      <circle cx={x} cy={y} r={r} fill="#FFC53D" />
      <circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.55} fill="#FFE08A" opacity={0.7} />
    </g>
  );
}

export function Stars({ x = 0, y = 0, w = 360, h, n = 26 }: { x?: number; y?: number; w?: number; h: number; n?: number }) {
  return (
    <g fill="#FFF6D8">
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={x + ((i * 0.7549) % 1) * w} cy={y + ((i * 0.5698 + 0.07) % 1) * h} r={i % 4 === 0 ? 1.8 : 1.1} opacity={i % 3 === 0 ? 1 : 0.65} />
      ))}
    </g>
  );
}

export function Moon({ x, y, r = 14 }: { x: number; y: number; r?: number }) {
  return <path d={`M ${x} ${y - r} A ${r} ${r} 0 1 0 ${x + r} ${y + r * 0.3} A ${r * 0.8} ${r * 0.8} 0 1 1 ${x} ${y - r} Z`} fill="#FFE9A8" />;
}

const CLOUD_TONE = { white: ['#FFFFFF', '#DCE8F0'], grey: ['#B9C4D0', '#8E9BAB'], dark: ['#5B6880', '#39445A'] } as const;

/** A puffy cloud, about 84 wide at s = 1; (x, y) is its middle. `face` makes it a character of the story. */
export function Puff({ x, y, s = 1, tone = 'white', face }: { x: number; y: number; s?: number; tone?: keyof typeof CLOUD_TONE; face?: 'happy' | 'sad' | 'sleep' }) {
  const [light, shade] = CLOUD_TONE[tone];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -32 14 Q -44 13 -42 2 Q -40 -9 -28 -8 Q -24 -24 -7 -22 Q 8 -30 20 -15 Q 34 -18 38 -5 Q 45 8 34 14 Z" fill={light} />
      <path d="M -32 14 Q -44 13 -42 3 Q -20 12 4 6 Q 26 2 39 -2 Q 45 8 34 14 Z" fill={shade} opacity={0.75} />
      {face && (
        <g stroke="#2A1C14" strokeWidth={2} strokeLinecap="round" fill="none">
          {face === 'sleep' ? <path d="M -12 -5 q 3 3 6 0 M 7 -5 q 3 3 6 0" /> : <g fill="#2A1C14" stroke="none"><circle cx={-8} cy={-6} r={2.2} /><circle cx={10} cy={-6} r={2.2} /></g>}
          <path d={face === 'sad' ? 'M -3 4 q 4 -4 8 0' : 'M -4 1 q 5 5 10 0'} />
          {face === 'sad' && <path d="M -9 0 q -3 5 0 6 q 3 -1 0 -6" fill="#6FB7E8" stroke="none" />}
        </g>
      )}
    </g>
  );
}

export function Rain({ x, y, w, h, n = 30, color = '#4F8FC0' }: { x: number; y: number; w: number; h: number; n?: number; color?: string }) {
  return (
    <g stroke={color} strokeWidth={1.8} strokeLinecap="round" opacity={0.8}>
      {Array.from({ length: n }, (_, i) => {
        const rx = x + ((i * 73.3 + 7) % w);
        const ry = y + ((i * 41.7 + 5) % h);
        return <line key={i} x1={rx} y1={ry} x2={rx - 3} y2={ry + 10} />;
      })}
    </g>
  );
}

export function Bolt({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M 4 0 L -8 20 L 0 20 L -6 40 L 12 14 L 3 14 L 10 0 Z" fill="#FFE04A" stroke="#F5A524" strokeWidth={1} />;
}

/** Rolling ground across the picture; `dry` earth, green grass, or wet earth with puddles. */
export function Land({ y, w = 360, x = 0, h = 80, kind = 'grass' }: { y: number; w?: number; x?: number; h?: number; kind?: 'grass' | 'dry' | 'wet' }) {
  const fill = { grass: '#8CC36B', dry: '#E2BE85', wet: '#A98458' }[kind];
  const edge = { grass: '#6FAE50', dry: '#CFA567', wet: '#7FB35E' }[kind];
  return (
    <g>
      <path d={`M ${x} ${y} Q ${x + w * 0.25} ${y - 7} ${x + w * 0.5} ${y} T ${x + w} ${y} V ${y + h} H ${x} Z`} fill={fill} />
      <path d={`M ${x} ${y} Q ${x + w * 0.25} ${y - 7} ${x + w * 0.5} ${y} T ${x + w} ${y}`} fill="none" stroke={edge} strokeWidth={4} />
    </g>
  );
}

export function Puddle({ x, y, w = 40 }: { x: number; y: number; w?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={w / 2} ry={w / 9} fill="#8EC3E6" />
      <ellipse cx={x - w * 0.08} cy={y - 0.6} rx={w / 4} ry={w / 24} fill="#E4F4FD" />
    </g>
  );
}

/** A leafy tree, base of the trunk at (x, y), about 120 tall at s = 1. */
export function LeafTree({ x, y, s = 1, tone = 'green', drops, fruit }: { x: number; y: number; s?: number; tone?: 'green' | 'dusty' | 'fresh'; drops?: boolean; fruit?: string }) {
  const [a, b, c] = { green: ['#4F9A4A', '#66B25C', '#86C979'], dusty: ['#9A9168', '#AFA67B', '#C4BC95'], fresh: ['#2F9A45', '#48B85A', '#86DB7E'] }[tone];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -7 0 Q -4 -26 -8 -52 L 8 -52 Q 4 -26 8 0 Z" fill="#8A6240" />
      <path d="M -2 -38 L -20 -60 M 2 -40 L 20 -62" stroke="#8A6240" strokeWidth={5} strokeLinecap="round" />
      <g fill={a}><circle cx={-27} cy={-67} r={21} /><circle cx={27} cy={-67} r={21} /><circle cx={0} cy={-62} r={23} /></g>
      <g fill={b}><circle cx={-18} cy={-85} r={21} /><circle cx={19} cy={-86} r={21} /><circle cx={0} cy={-99} r={20} /></g>
      <g fill={c} opacity={0.85}><circle cx={-12} cy={-99} r={10} /><circle cx={12} cy={-92} r={8} /><circle cx={-28} cy={-77} r={8} /></g>
      {fruit && [[-25, -62], [-6, -74], [14, -66], [28, -78], [4, -54]].map(([fx, fy]) => <circle key={fx} cx={fx} cy={fy} r={4} fill={fruit} />)}
      {drops && [[-34, -44], [-16, -38], [13, -36], [30, -43], [-2, -32]].map(([dx, dy]) => <path key={dx} d={`M ${dx} ${dy} q -4 7 0 8.5 q 4 -1.5 0 -8.5`} fill="#4FA3DC" />)}
    </g>
  );
}

/** A mud hut with a thatched roof; (x, y) = middle of the floor, 84 wide at s = 1. */
export function Hut({ x, y, s = 1, wall = '#D9A36B' }: { x: number; y: number; s?: number; wall?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-34} y={-42} width={68} height={42} fill={wall} />
      <rect x={-34} y={-9} width={68} height={9} fill="#B97F4A" />
      <rect x={-9} y={-30} width={18} height={30} rx={2} fill="#6B4528" />
      <rect x={16} y={-31} width={11} height={11} fill="#6B4528" />
      <path d="M -46 -36 Q -22 -74 0 -78 Q 22 -74 46 -36 Q 22 -43 0 -42 Q -22 -43 -46 -36 Z" fill="#C79B4B" />
      <path d="M -32 -44 L -8 -74 M -16 -43 L -3 -76 M 0 -43 V -77 M 16 -43 L 4 -76 M 32 -44 L 9 -74" stroke="#9C7430" strokeWidth={1.4} />
    </g>
  );
}

/** A pukka village house with a courtyard door; (x, y) = middle of the floor, 100 wide at s = 1. */
export function House({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-46} y={-58} width={92} height={58} fill="#F2DDB8" />
      <rect x={-46} y={-8} width={92} height={8} fill="#C9774F" />
      <path d="M -54 -56 L -38 -84 H 38 L 54 -56 Z" fill="#C65B3D" />
      <path d="M -45 -65 H 45 M -41 -74 H 41" stroke="#A4452B" strokeWidth={1.4} />
      <rect x={-12} y={-40} width={22} height={40} rx={2} fill="#4D7F86" />
      <circle cx={5} cy={-20} r={1.6} fill="#F5C451" />
      <g fill="#7FB9C9" stroke="#8A6240" strokeWidth={2}><rect x={-37} y={-38} width={16} height={16} /><rect x={20} y={-38} width={16} height={16} /></g>
    </g>
  );
}

/** The Persian wheel of the story: pots on a rim lifting water into a trough. (x, y) = its axle. */
export function PersianWheel({ x, y, r = 34 }: { x: number; y: number; r?: number }) {
  const spokes = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  return (
    <g>
      <path d={`M ${x - r * 1.25} ${y + r * 1.3} H ${x + r * 1.25} V ${y + r * 1.65} H ${x - r * 1.25} Z`} fill="#A77B52" />
      <rect x={x - r * 1.1} y={y + r * 1.12} width={r * 2.2} height={r * 0.28} fill="#6FB4DD" />
      <path d={`M ${x} ${y} L ${x - r * 0.8} ${y + r * 1.35} M ${x} ${y} L ${x + r * 0.8} ${y + r * 1.35}`} stroke="#7B5535" strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#8A6240" strokeWidth={5} />
      <g stroke="#A77B52" strokeWidth={2.6}>
        {spokes.map((a) => <line key={a} x1={x} y1={y} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r} />)}
      </g>
      {spokes.map((a) => {
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        return <path key={a} d={`M ${px - 6} ${py - 6} H ${px + 6} Q ${px + 8} ${py + 6} ${px} ${py + 7} Q ${px - 8} ${py + 6} ${px - 6} ${py - 6} Z`} fill="#C9673A" stroke="#96451F" strokeWidth={1} />;
      })}
      <circle cx={x} cy={y} r={5} fill="#5F4026" />
    </g>
  );
}

/** The globe, with land that stays inside the disc. */
export function Globe({ x, y, r, glow }: { x: number; y: number; r: number; glow?: boolean }) {
  const id = useSceneId('globe');
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#7CC4F5" /><stop offset="0.6" stopColor="#2F80D0" /><stop offset="1" stopColor="#1B4F95" /></radialGradient>
        <clipPath id={`${id}c`}><circle cx={x} cy={y} r={r} /></clipPath>
      </defs>
      {glow && <circle cx={x} cy={y} r={r * 1.1} fill="#8FD0FF" opacity={0.25} />}
      <circle cx={x} cy={y} r={r} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`} fill="#6FBF73">
        <path transform={`translate(${x} ${y}) scale(${r / 50})`} d="M -46 -22 Q -34 -42 -16 -38 Q -6 -32 -14 -22 Q -10 -10 -22 -4 Q -26 8 -36 4 Q -44 -6 -46 -22 Z M 4 -20 Q 18 -32 34 -24 Q 48 -10 40 4 Q 30 2 28 14 Q 20 26 14 12 Q 2 4 4 -20 Z M -18 18 Q -4 14 -4 26 Q -8 42 -16 38 Q -24 28 -18 18 Z" />
      </g>
      {r < 100 && <ellipse cx={x - r * 0.35} cy={y - r * 0.45} rx={r * 0.32} ry={r * 0.18} fill="#fff" opacity={0.22} transform={`rotate(-35 ${x - r * 0.35} ${y - r * 0.45})`} />}
    </g>
  );
}

const BUBBLE_LINE = 17;

/** What someone says. (x, y) is the bubble's centre; `tail` is the mouth it points to. */
export function Say({ x, y, lines, tail, size = 13.5, color = C.ink, bg = '#FFFFFF', width }: { x: number; y: number; lines: string[]; tail: Pt; size?: number; color?: string; bg?: string; width?: number }) {
  const w = width ?? Math.max(...lines.map((l) => textWidth(l, size))) * 1.06 + 22;
  const h = lines.length * BUBBLE_LINE + 12;
  const beside = Math.abs(tail[1] - y) < h / 2 + 4;
  const side = Math.sign(tail[0] - x);
  const ty = tail[1] > y ? y + h / 2 - 1 : y - h / 2 + 1;
  const tx = Math.max(x - w / 2 + 14, Math.min(x + w / 2 - 14, tail[0]));
  const root = beside
    ? [[x + side * (w / 2 - 1), y - 6], [x + side * (w / 2 - 1), y + 6]]
    : [[tx - 6, ty], [tx + 6, ty]];
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={11} fill={bg} stroke="#4D4A42" strokeWidth={1.5} />
      <path d={`M ${root[0]} L ${tail} L ${root[1]}`} fill={bg} stroke="#4D4A42" strokeWidth={1.5} strokeLinejoin="round" />
      {lines.map((l, i) => <T key={l} x={x} y={y - h / 2 + 19 + i * BUBBLE_LINE} anchor="middle" size={size} weight={600} color={color}>{l}</T>)}
    </g>
  );
}

/** What someone thinks or remembers: a soft bubble with dots leading to the head. */
export function Think({ x, y, w, h, from, children, bg = '#FFFFFF' }: { x: number; y: number; w: number; h: number; from: Pt; children?: ReactNode; bg?: string }) {
  const dx = x - from[0];
  const dy = y + (from[1] > y ? h / 2 : -h / 2) - from[1];
  return (
    <g>
      <circle cx={from[0] + dx * 0.12} cy={from[1] + dy * 0.2} r={2.6} fill={bg} stroke="#8A8578" />
      <circle cx={from[0] + dx * 0.28} cy={from[1] + dy * 0.6} r={4.4} fill={bg} stroke="#8A8578" />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={Math.min(h / 2, 26)} fill={bg} stroke="#8A8578" strokeWidth={1.5} strokeDasharray="1 5" strokeLinecap="round" />
      {children}
    </g>
  );
}

/** A round charge: red + or blue −. */
export function Charge({ x, y, sign, r = 8, ghost }: { x: number; y: number; sign: '+' | '-'; r?: number; ghost?: boolean }) {
  const color = sign === '+' ? '#DC2626' : '#2563EB';
  return (
    <g opacity={ghost ? 0.35 : 1}>
      <circle cx={x} cy={y} r={r} fill={ghost ? 'none' : color} stroke={color} strokeWidth={ghost ? 1.5 : 0} strokeDasharray={ghost ? '3 2' : undefined} />
      <path d={sign === '+' ? `M ${x - r * 0.5} ${y} H ${x + r * 0.5} M ${x} ${y - r * 0.5} V ${y + r * 0.5}` : `M ${x - r * 0.5} ${y} H ${x + r * 0.5}`} stroke={ghost ? color : '#fff'} strokeWidth={Math.max(1.6, r * 0.26)} strokeLinecap="round" />
    </g>
  );
}

/** A ball with a highlight. */
export function Ball({ x, y, r = 9, color = '#E5484D', ghost }: { x: number; y: number; r?: number; color?: string; ghost?: boolean }) {
  return (
    <g opacity={ghost ? 0.4 : 1}>
      <circle cx={x} cy={y} r={r} fill={color} />
      <path d={`M ${x - r} ${y} A ${r} ${r} 0 0 0 ${x + r} ${y} A ${r * 1.4} ${r * 1.1} 0 0 1 ${x - r} ${y}`} fill="#000" opacity={0.14} />
      <ellipse cx={x - r * 0.4} cy={y - r * 0.58} rx={r * 0.26} ry={r * 0.15} fill="#fff" opacity={0.75} transform={`rotate(-30 ${x - r * 0.4} ${y - r * 0.58})`} />
    </g>
  );
}

/** The one thing to remember, under the picture. */
export function Takeaway({ y, children, size = 14.5, tone = 'amber' }: { y: number; children: string; size?: number; tone?: 'amber' | 'blue' }) {
  const [bg, border] = tone === 'amber' ? ['#FEF3C7', C.highlight] : ['#E3EEFD', C.push];
  return (
    <g>
      <rect x={4} y={y - 15} width={352} height={30} rx={15} fill={bg} stroke={border} strokeWidth={1.4} />
      <T x={180} y={y + 5} anchor="middle" size={size} weight={700}>{children}</T>
    </g>
  );
}

/** A spring balance hanging from (x, y); the pointer drops with `load` (0–1) and the window shows `reading`. Returns the hook at y + 78 + load·22. */
export function SpringScale({ x, y, load, reading }: { x: number; y: number; load: number; reading: string }) {
  const drop = load * 22;
  return (
    <g>
      <circle cx={x} cy={y + 4} r={5} fill="none" stroke="#6B7A86" strokeWidth={3} />
      <path d={`M ${x} ${y + 56} V ${y + 70 + drop}`} stroke="#6B7A86" strokeWidth={3} />
      <path d={`M ${x} ${y + 70 + drop} q 7 2 4 7 q -4 4 -8 0`} stroke="#6B7A86" strokeWidth={3} fill="none" strokeLinecap="round" />
      <rect x={x - 25} y={y + 9} width={50} height={50} rx={7} fill="#F4F7F9" stroke="#6B7A86" strokeWidth={2} />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={x - 21} x2={x - 13} y1={y + 16 + i * 6} y2={y + 16 + i * 6} stroke="#6B7A86" strokeWidth={1.2} />)}
      <path d={`M ${x - 11} ${y + 16 + load * 24} l 9 -4 v 8 Z`} fill="#DC2626" />
      <T x={x} y={y + 54} anchor="middle" size={13} weight={700}>{reading}</T>
    </g>
  );
}
