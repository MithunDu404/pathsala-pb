import { CHART_COLORS, PieChart, polar } from './charts';
import { Figure, T } from './kit';
import { Scene, Takeaway } from './scene';
import { Vehicle, type VehicleKind } from './things';

const PARTS: { label: string; value: number; kind: VehicleKind; color: string }[] = [
  { label: 'বাস', value: 40, kind: 'bus', color: CHART_COLORS[3].fill },
  { label: 'বাইক', value: 22, kind: 'bike', color: CHART_COLORS[1].fill },
  { label: 'ট্যাক্সি', value: 14, kind: 'taxi', color: CHART_COLORS[2].fill },
  { label: 'লরি', value: 14, kind: 'lorry', color: CHART_COLORS[4].fill },
  { label: 'সাইকেল', value: 10, kind: 'cycle', color: CHART_COLORS[0].fill },
];

export default function FigPieVehicles() {
  let turn = -90;
  return (
    <Figure viewBox="0 0 360 398" label="সকাল 11টা থেকে 12টায় রাস্তার যানবাহনের শতকরা পাই চিত্র" caption="সবচেয়ে বড়ো ফালি বাসের, সবচেয়ে ছোটো সাইকেলের। ট্যাক্সি আর লরির ফালি ঠিক সমান, তাই তারা সমান সংখ্যায় গেছে।">
      <Scene h={80} sky="day">
        <rect y={38} width={360} height={44} fill="#6B7280" />
        <path d="M 0 74 H 360" stroke="#fff" strokeWidth={2.5} strokeDasharray="18 12" />
        {PARTS.map((p, i) => <Vehicle key={p.kind} x={38 + i * 70} y={54} kind={p.kind} />)}
        <T x={180} y={24} anchor="middle" size={14.5} weight={700}>সকাল 11টা–12টা, মোট 100%</T>
      </Scene>
      <PieChart cx={180} cy={216} r={94} sectors={PARTS.map((p) => ({ label: p.label, value: p.value, color: p.color, innerLabel: p.value > 30 ? `${p.label}\n${p.value}%` : `${p.value}%` }))} />
      {PARTS.map((p) => {
        const [x, y] = polar(180, 216, 122, turn + p.value * 1.8);
        turn += p.value * 3.6;
        return <Vehicle key={p.kind} x={x} y={y} kind={p.kind} s={0.86} />;
      })}
      <T x={160} y={160} anchor="middle" size={14} weight={700}>10%</T>
      <Takeaway y={376}>বড়ো ফালি = বেশি গাড়ি</Takeaway>
    </Figure>
  );
}
