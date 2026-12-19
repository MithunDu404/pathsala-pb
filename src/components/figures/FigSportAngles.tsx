import { CHART_COLORS } from './charts';
import { C, Figure, T } from './kit';
import { Takeaway } from './scene';
import { Sport, type SportKind } from './things';

const PARTS: { name: string; kind: SportKind; pct: number; frac: string; deg: number }[] = [
  { name: 'ক্রিকেট', kind: 'cricket', pct: 50, frac: '1/2', deg: 180 },
  { name: 'ফুটবল', kind: 'football', pct: 30, frac: '3/10', deg: 108 },
  { name: 'ব্যাডমিন্টন', kind: 'badminton', pct: 20, frac: '1/5', deg: 72 },
];
const LEFT = 8;
const W = 344;

export default function FigSportAngles() {
  let at = LEFT;
  return (
    <Figure viewBox="0 0 360 298" label="শতকরা ফিতে আর ডিগ্রি ফিতে পাশাপাশি: 50% = 180°, 30% = 108°, 20% = 72°" caption="দুটি ফিতে সমান লম্বা: ওপরেরটা পুরো 100%, নীচেরটা পুরো 360°। একই ফালি দুই ফিতেতেই একই ভগ্নাংশ।">
      <T x={LEFT} y={82} size={14} weight={700}>পুরো ফিতে = 100%</T>
      <T x={LEFT} y={252} size={14} weight={700}>পুরো ফিতে = 360°</T>
      {PARTS.map((p, i) => {
        const x = at;
        const w = (p.pct / 100) * W;
        at += w;
        const mid = x + w / 2;
        return (
          <g key={p.name}>
            <Sport x={mid} y={22} kind={p.kind} />
            <T x={mid} y={58} anchor="middle" size={14} weight={700}>{p.name}</T>
            <rect x={x} y={90} width={w} height={42} fill={CHART_COLORS[i].fill} stroke={C.paper} strokeWidth={2} />
            <T x={mid} y={117} anchor="middle" size={18} weight={700}>{`${p.pct}%`}</T>
            <path d={`M ${x + 2} 134 V 192 H ${x + w - 2} V 134 Z`} fill={CHART_COLORS[i].fill} opacity={0.28} />
            <T x={mid} y={169} anchor="middle" size={19} weight={700} color={C.highlight}>{p.frac}</T>
            <rect x={x} y={192} width={w} height={42} fill={CHART_COLORS[i].fill} stroke={C.paper} strokeWidth={2} />
            <T x={mid} y={219} anchor="middle" size={18} weight={700}>{`${p.deg}°`}</T>
          </g>
        );
      })}
      <Takeaway y={276} size={16}>180° + 108° + 72° = 360°</Takeaway>
    </Figure>
  );
}
