import { BarChart, CHART_COLORS } from './charts';
import { Figure, T } from './kit';
import { LOOKS, Scene, Someone, Takeaway } from './scene';

const ORANGE = '#F5B041';

export default function FigDoubleBars() {
  return (
    <Figure viewBox="0 0 360 398" label="প্রীতমবাবু ও আমিনাবিবির চার দিনের পুতুল তৈরির দ্বিস্তম্ভ লেখচিত্র" caption="প্রতি দিনের জোড়াটা দেখো: যার রঙের স্তম্ভ উঁচু, সেদিন সে-ই এগিয়ে। সোমে প্রীতমবাবু, বুধ আর বৃহস্পতিতে আমিনাবিবি।">
      <Scene h={92} sky="dawn">
        <rect y={80} width={360} height={14} fill="#C9A36B" />
        <Someone x={38} y={88} s={0.72} mood="happy" look={{ ...LOOKS.uncle, shirt: CHART_COLORS[1].fill }} front={[22, -60]} />
        <Someone x={322} y={88} s={0.72} facing={-1} mood="happy" look={{ ...LOOKS.mother, shirt: ORANGE }} front={[22, -60]} />
        <rect x={70} y={22} width={100} height={26} rx={8} fill={CHART_COLORS[1].fill} /><T x={120} y={40} anchor="middle" size={14.5} weight={700}>প্রীতমবাবু</T>
        <rect x={190} y={22} width={100} height={26} rx={8} fill={ORANGE} /><T x={240} y={40} anchor="middle" size={14.5} weight={700}>আমিনাবিবি</T>
        <T x={180} y={70} anchor="middle" size={14}>কে কোন দিন এগিয়ে?</T>
      </Scene>
      <BarChart x={54} y={134} w={280} h={188} orientation="vertical" categories={['সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি']} series={[{ color: CHART_COLORS[1].fill, stroke: CHART_COLORS[1].stroke, values: [130, 97, 81, 86] }, { color: ORANGE, stroke: '#B45309', values: [108, 80, 125, 91] }]} max={140} step={10} labelStep={20} scaleLabel="1 ঘর = 10টি পুতুল" />
      <Takeaway y={374}>পাশাপাশি দুটি স্তম্ভ = দু-জনের তুলনা</Takeaway>
    </Figure>
  );
}
