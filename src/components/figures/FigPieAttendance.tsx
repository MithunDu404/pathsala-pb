import { CHART_COLORS, PieChart } from './charts';
import { C, Figure, T } from './kit';
import { LOOKS, Puff, Rain, Scene, Someone, Takeaway } from './scene';

export default function FigPieAttendance() {
  return (
    <Figure viewBox="0 0 360 372" label="বৃষ্টির দিনে 60% উপস্থিত, 40% অনুপস্থিত" caption="কমলা দাগটা বৃত্তের ঠিক অর্ধেক (50%)। উপস্থিতের নীল ফালি সেই দাগ পেরিয়ে গেছে, তাই অর্ধেকের বেশি বন্ধু এসেছে।">
      <Scene h={132} sky="room">
        <rect x={12} y={10} width={84} height={58} fill="#8FB6CC" stroke="#8A6240" strokeWidth={5} />
        <Puff x={54} y={26} s={0.55} tone="grey" />
        <Rain x={18} y={36} w={72} h={28} n={10} color="#fff" />
        <T x={228} y={26} anchor="middle" size={14.5} weight={700}>প্রতি 10 জনে 6 জন এসেছে</T>
        <rect y={116} width={360} height={20} fill="#D9B17E" />
        {Array.from({ length: 10 }, (_, i) => {
          const x = 24 + i * 34.5;
          return (
            <g key={i}>
              {i < 6 ? <Someone x={x} y={136} s={0.5} mood="happy" look={i % 2 ? LOOKS.girl : LOOKS.boy} shadow={false} /> : <rect x={x - 10} y={86} width={20} height={22} rx={4} fill="none" stroke={C.friction} strokeWidth={1.8} strokeDasharray="4 3" />}
              <rect x={x - 14} y={108} width={28} height={8} rx={2} fill="#A97A47" />
            </g>
          );
        })}
      </Scene>
      <PieChart cx={180} cy={240} r={88} sectors={[
        { label: 'অনুপস্থিত', value: 40, innerLabel: 'আসেনি\n40%', color: CHART_COLORS[3].fill },
        { label: 'উপস্থিত', value: 60, innerLabel: 'উপস্থিত\n60%', color: CHART_COLORS[0].fill },
      ]} />
      <line x1={180} y1={142} x2={180} y2={336} stroke={C.highlight} strokeWidth={3} strokeDasharray="7 5" />
      <T x={276} y={164} size={14} weight={700} color={C.highlight}>অর্ধেক</T>
      <T x={276} y={182} size={14} weight={700} color={C.highlight}>= 50%</T>
      <line x1={272} y1={166} x2={186} y2={148} stroke={C.highlight} strokeWidth={1.5} />
      <Takeaway y={354}>{'60% > 50%, তাই অর্ধেকের বেশি এসেছে'}</Takeaway>
    </Figure>
  );
}
