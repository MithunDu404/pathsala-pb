import { Arrow, C, Figure, T } from './kit';
import { Scene, SpringScale, Takeaway } from './scene';

const BAGS = [
  { x: 64, kg: 1, w: '9.8 N' },
  { x: 180, kg: 2, w: '19.6 N' },
  { x: 296, kg: 3, w: '29.4 N' },
];

export default function FigWeightPerKilo() {
  return (
    <Figure viewBox="0 0 360 334" label="1, 2 ও 3 কেজির ওজন; প্রতি কেজিতে টান একই" caption="ভর বাড়লে মোট টান (ওজন) বাড়ে, কিন্তু প্রতি 1 কেজির ভাগে টান একই—9.8 নিউটন। এই সংখ্যাটিই g।">
      <Scene h={292} sky="plain">
        <rect x={20} y={14} width={320} height={9} rx={4} fill="#A97A47" />
        {BAGS.map((b) => {
          const hook = 18 + 78 + (b.kg / 3) * 22;
          return (
            <g key={b.kg}>
              <SpringScale x={b.x} y={18} load={b.kg / 3} reading={b.w} />
              {Array.from({ length: b.kg }, (_, i) => (
                <g key={i}>
                  <rect x={b.x - 20} y={hook + 2 + i * 24} width={40} height={22} rx={4} fill="#6B7280" stroke="#4B5563" />
                  <T x={b.x} y={hook + 18 + i * 24} anchor="middle" size={13.5} weight={700} color="#fff">1 kg</T>
                  <Arrow x1={b.x + 29} y1={hook + 5 + i * 24} x2={b.x + 29} y2={hook + 23 + i * 24} color={C.weight} width={4} />
                </g>
              ))}
              <T x={b.x} y={230} anchor="middle" size={15} weight={700}>{`${b.kg} × 9.8`}</T>
              <T x={b.x} y={250} anchor="middle" size={15} weight={700} color={C.weight}>{`= ${b.w}`}</T>
            </g>
          );
        })}
        <T x={180} y={280} anchor="middle" size={14} color={C.ink2}>প্রতিটি ছোটো তীর = 1 কেজিতে 9.8 N টান</T>
      </Scene>
      <Takeaway y={314}>ওজন W = ভর m × g</Takeaway>
    </Figure>
  );
}
