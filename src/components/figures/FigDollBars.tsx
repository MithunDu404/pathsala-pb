import { BarChart, CHART_COLORS } from './charts';
import { Arrow, C, Figure, T } from './kit';
import { LOOKS, Say, Scene, Someone, Takeaway } from './scene';

const X = 72;
const Y = 112;
const W = 226;
const H = 160;
const row = (i: number) => Y + H - (i + 0.5) * (H / 4);

export default function FigDollBars() {
  return (
    <Figure viewBox="0 0 360 360" label="অমিয়র আঁকা চার দিনের মাটির পুতুলের স্তম্ভচিত্র" caption="গুনতে হচ্ছে না, চোখেই ধরা পড়ে! বৃহস্পতির স্তম্ভ সোমের চেয়ে ঠিক যতটা ছোটো, সেটাই তফাত: 80 – 60 = 20।">
      <Scene h={78} sky="room">
        <Someone x={44} y={108} s={0.9} mood="happy" look={LOOKS.boy} front={[30, -74]} />
        <Say x={208} y={38} lines={['স্তম্ভ যত লম্বা, পুতুল তত বেশি']} tail={[68, 28]} />
      </Scene>
      <BarChart x={X} y={Y} w={W} h={H} orientation="horizontal" categories={['সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি']} series={[{ color: CHART_COLORS[1].fill, stroke: CHART_COLORS[1].stroke, values: [80, 90, 100, 60] }]} max={100} step={5} labelStep={20} scaleLabel="1 ঘর = 5টি পুতুল" xLabel="পুতুলের সংখ্যা" showValues />
      <T x={X + 10} y={row(2) + 5} size={14} weight={700}>সবচেয়ে বেশি</T>
      <T x={X + 10} y={row(3) + 5} size={14} weight={700}>সবচেয়ে কম</T>
      <line x1={X + 0.8 * W} y1={row(0) - 12} x2={X + 0.8 * W} y2={row(3) - 12} stroke={C.highlight} strokeWidth={2} strokeDasharray="5 4" />
      <Arrow x1={X + 0.6 * W + 26} y1={row(3)} x2={X + 0.8 * W} y2={row(3)} color={C.highlight} width={3} />
      <T x={X + 0.8 * W + 6} y={row(3) + 5} size={14} weight={700} color={C.highlight}>20 কম</T>
      <Takeaway y={338}>একই স্কেল, তাই দৈর্ঘ্য দেখেই তুলনা</Takeaway>
    </Figure>
  );
}
