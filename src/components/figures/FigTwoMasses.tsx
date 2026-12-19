import { Chip } from './art';
import { Arrow, C, Figure, T } from './kit';
import { Globe, Scene, Stars, Sun, Takeaway } from './scene';
import { Mango } from './things';

function Book({ x, y, color }: { x: number; y: number; color: string }) {
  return <g><rect x={x - 15} y={y - 20} width={30} height={40} rx={3} fill={color} /><rect x={x - 9} y={y - 12} width={18} height={5} rx={1} fill="#fff" opacity={0.8} /></g>;
}

export default function FigTwoMasses() {
  return (
    <Figure viewBox="0 0 360 330" label="সব বস্তু পরস্পরকে সমান বলে টানে; পৃথিবী ও আমের টান অভিকর্ষ" caption="প্রতি জোড়ায় দুটি তীর সমান লম্বা ও মুখোমুখি—দু-জনেই দু-জনকে টানছে। যে জোড়ায় পৃথিবী আছে, তার টানের নাম অভিকর্ষ।">
      <Scene h={288} sky="space">
        <Stars h={288} n={34} />
        <T x={180} y={26} anchor="middle" size={15} weight={700} color="#FFE9A8">মহাকর্ষ: যে-কোনো দুটি বস্তুর টান</T>
        <Sun x={58} y={82} r={24} />
        <Globe x={296} y={82} r={17} />
        <Arrow x1={104} y1={82} x2={170} y2={82} color="#C4A5FF" width={6} />
        <Arrow x1={272} y1={82} x2={206} y2={82} color="#C4A5FF" width={6} />
        <T x={58} y={144} anchor="middle" size={14} color="#fff">সূর্য</T>
        <T x={296} y={118} anchor="middle" size={14} color="#fff">পৃথিবী</T>
        <Book x={58} y={174} color="#E0567A" />
        <Book x={296} y={174} color="#3F9A8A" />
        <Arrow x1={80} y1={174} x2={122} y2={174} color="#C4A5FF" width={3.5} />
        <Arrow x1={274} y1={174} x2={232} y2={174} color="#C4A5FF" width={3.5} />
        <T x={177} y={179} anchor="middle" size={14} color="#fff">দুটি বইও!</T>
        <rect x={14} y={206} width={332} height={72} rx={14} fill="#FEF3C7" stroke="#D97706" strokeWidth={2} />
        <Globe x={58} y={242} r={28} />
        <Mango x={302} y={246} />
        <Arrow x1={92} y1={236} x2={164} y2={236} color={C.weight} width={6} />
        <Arrow x1={284} y1={236} x2={212} y2={236} color={C.weight} width={6} />
        <Chip x={188} y={262} color={C.weight} size={14}>অভিকর্ষ: পৃথিবী ↔ আম</Chip>
      </Scene>
      <Takeaway y={310}>টান সব সময় দু-দিকে, আর সমান</Takeaway>
    </Figure>
  );
}
