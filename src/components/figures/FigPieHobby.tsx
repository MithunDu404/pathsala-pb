import { CHART_COLORS, PieChart, polar } from './charts';
import { C, Figure, T } from './kit';
import { Takeaway } from './scene';

const HOBBIES = [
  { label: 'ছবি আঁকা', value: 7, color: CHART_COLORS[3].fill },
  { label: 'নাটক', value: 5, color: CHART_COLORS[1].fill },
  { label: 'গল্পের বই', value: 5, color: CHART_COLORS[2].fill },
  { label: 'নাচ', value: 6, color: CHART_COLORS[4].fill },
  { label: 'গান', value: 7, color: CHART_COLORS[0].fill },
];
const KIDS = HOBBIES.flatMap((h) => Array.from({ length: h.value }, () => h.color));

export default function FigPieHobby() {
  return (
    <Figure viewBox="0 0 360 336" label="30 জন ছাত্রছাত্রী গোল হয়ে দাঁড়িয়ে শখের পাই চিত্র বানিয়েছে" caption="একই শখের বন্ধুরা পাশাপাশি দাঁড়িয়েছে। যে দলে বেশি বন্ধু, সেই দলের ফালিও বড়ো। ফালিগুলোই পাই চিত্র।">
      <PieChart cx={180} cy={146} r={106} sectors={HOBBIES.map((h) => ({ ...h, innerLabel: `${h.label}\n${h.value} জন` }))} />
      {KIDS.map((color, i) => {
        const [x, y] = polar(180, 146, 126, -90 + (i + 0.5) * 12);
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <circle r={11.5} fill={color} stroke={C.ink2} />
            <circle cy={1.5} r={7.5} fill="#DDA273" />
            <path d="M -7.5 0 Q -7 -8 0 -8 Q 7 -8 7.5 0 Q 0 -5 -7.5 0 Z" fill="#2E2018" />
            <circle cx={-2.6} cy={2} r={1} fill={C.ink} /><circle cx={2.6} cy={2} r={1} fill={C.ink} />
            <path d="M -2.5 4.8 Q 0 7 2.5 4.8" fill="none" stroke="#7C2D12" />
          </g>
        );
      })}
      <circle cx={180} cy={146} r={27} fill={C.paper} stroke={C.ink2} />
      <T x={180} y={151} anchor="middle" size={14.5} weight={700}>30 জন</T>
      <Takeaway y={312}>প্রতি জন = পুরো বৃত্তের 1/30 অংশ</Takeaway>
    </Figure>
  );
}
