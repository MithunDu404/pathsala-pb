import { CHART_COLORS, PieChart } from './charts';
import { C, Figure, T } from './kit';
import { Takeaway } from './scene';

const PARTS = [50, 30, 20];
const CARDS = [
  { title: 'ভগ্নাংশ', labels: ['1/2', '3/10', '1/5'], sum: 'যোগফল = 1' },
  { title: 'শতকরা', labels: ['50%', '30%', '20%'], sum: 'যোগফল = 100%' },
  { title: 'কোণ', labels: ['180°', '108°', '72°'], sum: 'যোগফল = 360°' },
  { title: 'বড়ো-ছোটো', labels: ['সবচেয়ে বড়ো', '', ''], sum: 'বড়ো অংশ, বড়ো কোণ' },
];

export default function FigPieChecks() {
  return (
    <Figure viewBox="0 0 360 410" label="একই পাই চিত্রের চারটি যাচাই" caption="একই পাই চিত্রকে চার চোখে দেখা। চারটিতেই টিক পড়লে তবেই অঙ্ক ঠিক।">
      {CARDS.map((card, i) => {
        const x = 2 + (i % 2) * 180;
        const y = 2 + Math.floor(i / 2) * 182;
        return (
          <g key={card.title}>
            <rect x={x} y={y} width={174} height={174} rx={14} fill="#FFFEFA" stroke="#CFC7B6" strokeWidth={1.4} />
            <T x={x + 12} y={y + 23} size={15} weight={700}>{`${i + 1}. ${card.title}`}</T>
            <circle cx={x + 154} cy={y + 18} r={11} fill={C.support} /><path d={`M ${x + 148} ${y + 18} l 4 5 l 8 -9`} fill="none" stroke="#fff" strokeWidth={2.8} />
            <PieChart cx={x + 87} cy={y + 88} r={54} sectors={PARTS.map((value, k) => ({ label: `${k}`, value, color: i === 3 && k > 0 ? '#E5E0D4' : CHART_COLORS[k].fill, innerLabel: i === 3 ? '' : card.labels[k] }))} />
            {i === 3 && <g><T x={x + 114} y={y + 84} anchor="middle" size={14} weight={700}>50%</T><T x={x + 114} y={y + 102} anchor="middle" size={14} weight={700}>180°</T></g>}
            <T x={x + 87} y={y + 163} anchor="middle" size={14.5} weight={700} color={C.highlight}>{card.sum}</T>
          </g>
        );
      })}
      <Takeaway y={388}>চারটি টিক = নির্ভুল পাই চিত্র</Takeaway>
    </Figure>
  );
}
