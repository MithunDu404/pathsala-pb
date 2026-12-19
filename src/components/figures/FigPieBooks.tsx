import { CHART_COLORS, PieChart } from './charts';
import { C, Figure } from './kit';
import { Takeaway } from './scene';

const KINDS = [
  { label: 'ছোটো গল্প', pct: 40, color: CHART_COLORS[0].fill },
  { label: 'উপন্যাস', pct: 20, color: CHART_COLORS[3].fill },
  { label: 'ভ্রমণ', pct: 5, color: CHART_COLORS[1].fill },
  { label: 'কমিক্স', pct: 25, color: CHART_COLORS[2].fill },
  { label: 'জীবনী', pct: 10, color: CHART_COLORS[4].fill },
];
const SHELF = KINDS.flatMap((k) => Array.from({ length: k.pct / 5 }, () => k.color));

export default function FigPieBooks() {
  return (
    <Figure viewBox="0 0 360 356" label="গ্রন্থাগারের 20টি বইয়ের তাক আর তার পাই চিত্র" caption="তাকে প্রতি 20টি বইয়ের হিসাব: একটি বই = 5% = 18°। তাই 8টি ছোটো গল্প 8 × 18° = 144°, আর একটি ভ্রমণের বই 18°।">
      <rect x={2} y={2} width={356} height={90} rx={8} fill="#E9D3AE" stroke="#A97A47" strokeWidth={3} />
      {SHELF.map((color, i) => {
        const h = 56 + ((i * 7) % 4) * 5;
        return <g key={i}><rect x={12 + i * 16.9} y={82 - h} width={15} height={h} rx={2} fill={color} stroke={C.ink2} /><path d={`M ${15 + i * 16.9} ${92 - h} h 9 M ${15 + i * 16.9} ${97 - h} h 9`} stroke={C.ink2} /></g>;
      })}
      <rect x={4} y={82} width={352} height={9} fill="#A97A47" />
      <PieChart cx={196} cy={208} r={98} sectors={KINDS.map((k) => ({
        label: k.label, value: k.pct, color: k.color,
        innerLabel: k.pct >= 20 ? `${k.label}\n${k.pct * 3.6}°` : undefined,
        subLabel: `${k.pct * 3.6}°`,
      }))} />
      <Takeaway y={336}>144° + 72° + 18° + 90° + 36° = 360°</Takeaway>
    </Figure>
  );
}
