import { Arrow, C, Dim, Figure, T } from './kit';
import { Globe, Scene, Stars, Takeaway } from './scene';

function Rocket({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M -17 -5 l -10 5 l 10 5 Z" fill="#F59E0B" />
      <path d="M -16 -8 H 4 Q 16 -6 20 0 Q 16 6 4 8 H -16 Z" fill="#F4F1EA" stroke="#8A93A3" />
      <path d="M -16 -8 l -5 -7 h 10 l 5 7 Z M -16 8 l -5 7 h 10 l 5 -7 Z" fill="#E5484D" />
      <circle cx={4} cy={0} r={4} fill="#4C8DF0" stroke="#fff" />
    </g>
  );
}

const STOPS = [
  { x: 128, d: 'd', label: 'F', frac: 1 },
  { x: 220, d: '2d', label: 'F/4', frac: 1 / 4 },
  { x: 312, d: '3d', label: 'F/9', frac: 1 / 9 },
];

export default function FigDistanceForce() {
  return (
    <Figure viewBox="0 0 360 344" label="পৃথিবী থেকে দূরে গেলে টান দ্রুত কমে, তবু শূন্য হয় না" caption="দণ্ডের উচ্চতা দেখো: দূরত্ব 2 গুণে টান 4 ভাগের 1 ভাগ, 3 গুণে 9 ভাগের 1 ভাগ। ছোটো হতেই থাকে, কিন্তু মুছে যায় না।">
      <Scene h={172} sky="space">
        <Stars h={172} n={34} />
        <Globe x={36} y={70} r={46} glow />
        <circle cx={36} cy={70} r={3.5} fill="#FFE04A" />
        {STOPS.map((p, i) => (
          <g key={p.d}>
            <Rocket x={p.x} y={70} />
            <Dim x1={36} y1={124 + i * 15} x2={p.x} y2={124 + i * 15} label="" color="#7FE0A8" />
            <T x={p.x + 8} y={129 + i * 15} size={14} weight={700} color="#7FE0A8">{p.d}</T>
          </g>
        ))}
        <T x={218} y={32} anchor="middle" size={14} color="#FFE9A8">একই রকেট, তিন দূরত্বে</T>
      </Scene>
      {STOPS.map((p) => (
        <g key={p.label}>
          <rect x={p.x - 19} y={286 - 84 * p.frac} width={38} height={84 * p.frac} rx={3} fill={C.weight} />
          <T x={p.x} y={304} anchor="middle" size={16} weight={700} color={C.weight}>{p.label}</T>
        </g>
      ))}
      <T x={12} y={232} size={14} weight={700}>পৃথিবীর</T>
      <T x={12} y={250} size={14} weight={700}>টান</T>
      <line x1={92} y1={286} x2={336} y2={286} stroke={C.ink2} strokeWidth={2} />
      <path d="M 160 208 Q 196 250 296 262" fill="none" stroke={C.highlight} strokeWidth={2} strokeDasharray="5 4" />
      <Arrow x1={296} y1={262} x2={316} y2={265} color={C.highlight} width={2} />
      <Takeaway y={326}>টান কমে, কমে… কিন্তু কখনো 0 নয়</Takeaway>
    </Figure>
  );
}
