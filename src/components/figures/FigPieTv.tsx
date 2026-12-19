import { CHART_COLORS, PieChart } from './charts';
import { C, Figure, T } from './kit';
import { Takeaway } from './scene';

export default function FigPieTv() {
  return (
    <Figure viewBox="0 0 360 372" label="টিভির অনুষ্ঠানের পাই চিত্র: কোণ থেকে অংশ বার করা" caption="এবার উলটো পথে হাঁটা: কোণ জানা, অংশ বার করতে হবে। কোণকে 360° দিয়ে ভাগ করলেই অংশ।">
      <path d="M 180 26 L 140 2 M 180 26 L 220 2" stroke={C.ink2} strokeWidth={4} strokeLinecap="round" />
      <rect x={22} y={24} width={316} height={226} rx={20} fill="#4A4F5C" />
      <rect x={34} y={36} width={292} height={202} rx={12} fill="#F7FAFE" />
      <path d="M 110 250 l -12 14 M 250 250 l 12 14" stroke="#4A4F5C" strokeWidth={8} strokeLinecap="round" />
      <PieChart cx={192} cy={137} r={92} sectors={[
        { label: 'খেলাধুলা', value: 90, innerLabel: 'খেলা\n90°', rightAngle: true, color: CHART_COLORS[1].fill },
        { label: 'প্রমোদমূলক', value: 240, innerLabel: 'প্রমোদমূলক\n240°', color: CHART_COLORS[0].fill },
        { label: 'তথ্যমূলক', value: 10, color: CHART_COLORS[2].fill, innerLabel: '' },
        { label: 'খবর', value: 20, color: CHART_COLORS[3].fill, innerLabel: '' },
      ]} />
      <T x={42} y={58} size={14} weight={700}>খবর 20°</T>
      <line x1={102} y1={54} x2={172} y2={56} stroke={C.ink2} strokeWidth={1.5} />
      <T x={42} y={86} size={14} weight={700}>তথ্য</T><T x={42} y={103} size={14} weight={700}>10°</T>
      <line x1={70} y1={84} x2={150} y2={70} stroke={C.ink2} strokeWidth={1.5} />
      <rect x={4} y={276} width={172} height={50} rx={10} fill={CHART_COLORS[1].fill} opacity={0.55} />
      <T x={90} y={296} anchor="middle" size={14}>খেলা: 90° ÷ 360°</T><T x={90} y={318} anchor="middle" size={18} weight={700}>= 1/4 অংশ</T>
      <rect x={184} y={276} width={172} height={50} rx={10} fill={CHART_COLORS[0].fill} opacity={0.55} />
      <T x={270} y={296} anchor="middle" size={14}>প্রমোদ: 240° ÷ 360°</T><T x={270} y={318} anchor="middle" size={18} weight={700}>= 2/3 অংশ</T>
      <Takeaway y={350}>কোণ ÷ 360° = অংশ</Takeaway>
    </Figure>
  );
}
