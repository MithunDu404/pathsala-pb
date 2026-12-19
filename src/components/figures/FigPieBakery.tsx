import { CHART_COLORS, PieChart } from './charts';
import { C, Figure, T } from './kit';
import { LOOKS, Scene, Someone, Takeaway } from './scene';
import { Goods, type GoodsKind } from './things';

const ITEMS: { label: string; rs: number; deg: number; kind: GoodsKind; color: string }[] = [
  { label: 'সাধারণ', rs: 320, deg: 160, kind: 'loaf', color: CHART_COLORS[0].fill },
  { label: 'স্লাইস', rs: 100, deg: 50, kind: 'slice', color: CHART_COLORS[2].fill },
  { label: 'কেক', rs: 160, deg: 80, kind: 'cake', color: CHART_COLORS[3].fill },
  { label: 'বিস্কুট', rs: 140, deg: 70, kind: 'biscuit', color: CHART_COLORS[1].fill },
];

export default function FigPieBakery() {
  return (
    <Figure viewBox="0 0 360 392" label="মধুবাবুর দোকানের 720 টাকার বিক্রির পাই চিত্র" caption="যে জিনিসের বিক্রি বেশি, তার কোণও বড়ো। সাধারণ পাঁউরুটির 320 টাকা, তাই তার ফালি সবচেয়ে বড়ো: 160°।">
      <Scene h={130} sky="room">
        <path d="M 0 0 H 360 V 14 q -18 14 -36 0 t -36 0 t -36 0 t -36 0 t -36 0 t -36 0 t -36 0 t -36 0 t -36 0 t -36 0 Z" fill="#E5675C" />
        <Someone x={36} y={148} s={0.95} mood="happy" look={LOOKS.uncle} />
        <rect x={72} y={74} width={290} height={8} fill="#A97A47" />
        {ITEMS.map((it, i) => (
          <g key={it.kind}>
            <Goods x={108 + i * 70} y={62} kind={it.kind} />
            <rect x={78 + i * 70} y={86} width={62} height={38} rx={6} fill={it.color} stroke={C.ink2} />
            <T x={109 + i * 70} y={102} anchor="middle" size={14} weight={700}>{it.label}</T>
            <T x={109 + i * 70} y={119} anchor="middle" size={14.5} weight={700}>{`₹${it.rs}`}</T>
          </g>
        ))}
      </Scene>
      <PieChart cx={180} cy={246} r={104} sectors={ITEMS.map((it) => ({ label: it.label, value: it.rs, color: it.color, innerLabel: `${it.label}\n${it.deg}°` }))} />
      <T x={12} y={162} size={14} weight={700}>মোট বিক্রি</T>
      <T x={12} y={182} size={17} weight={700} color={C.highlight}>₹720</T>
      <Takeaway y={371}>160° + 50° + 80° + 70° = 360°</Takeaway>
    </Figure>
  );
}
