import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';
import { Charge, Scene, Takeaway } from './scene';

const STAGES = [
  { tab: '1. দণ্ড দূরে', rod: -70, body: 214, take: 'কাগজে (+) ও (–) মিলেমিশে আছে', cap: 'কাগজটা নিস্তড়িৎ: ভেতরে সমান (+) ও (–), সব ছড়ানো।' },
  { tab: '2. দণ্ড কাছে', rod: 6, body: 198, take: '(–) কাছে, (+) দূরে → কাগজ টানা পড়ে', cap: 'দণ্ডের (+) কাগজের (–)-কে কাছে টানে, (+)-কে দূরে ঠেলে। কাছের বিপরীত আধানের টানেই কাগজ এগোয়।' },
  { tab: '3. দণ্ড সরালে', rod: -70, body: 214, take: 'আবার আগের মতো', cap: 'দণ্ড সরাতেই আধান আবার মিলেমিশে গেল। আবেশ ক্ষণিকের।' },
];
const MIXED = [['+', 22, 24], ['-', 48, 30], ['+', 76, 22], ['-', 104, 30], ['-', 24, 66], ['+', 50, 74], ['-', 78, 66], ['+', 104, 74]] as const;
const SPLIT = [['-', 18, 22], ['-', 18, 50], ['-', 18, 78], ['-', 42, 36], ['+', 108, 22], ['+', 108, 50], ['+', 108, 78], ['+', 84, 64]] as const;

export default function FigInduction() {
  const { stage, setStage } = useStages(3);
  const s = STAGES[stage];
  const near = stage === 1;
  return (
    <Figure viewBox="0 0 360 276" label="তড়িৎ আবেশ: ধনাত্মক দণ্ড কাছে আনলে কাগজের আধান আলাদা হয়" caption={s.cap} controls={<StageSteps labels={STAGES.map((i) => i.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={232} sky="room">
        <rect x={s.rod - 40} y={88} width={188} height={46} rx={23} fill="#BFE3EF" stroke="#6FA9BD" strokeWidth={2} />
        {[52, 80, 108, 132].map((x) => <Charge key={x} x={s.rod + x - 4} y={111} sign="+" r={11} />)}
        <T x={Math.max(54, s.rod + 66)} y={74} anchor="middle" size={15} weight={700}>কাচের দণ্ড</T>
        <path d={`M ${s.body} 62 l 126 -6 l 6 100 l -128 6 Z`} fill="#fff" stroke="#8A8578" strokeWidth={2} />
        <T x={s.body + 64} y={44} anchor="middle" size={15} weight={700}>কাগজ (বড়ো করে)</T>
        {(near ? SPLIT : MIXED).map(([sign, dx, dy]) => <Charge key={`${dx}-${dy}`} x={s.body + dx} y={60 + dy} sign={sign} r={10} />)}
        {near && (
          <g>
            <Arrow x1={196} y1={180} x2={146} y2={180} color={C.support} width={8} />
            <T x={172} y={206} anchor="middle" size={15} weight={700} color={C.support}>টান</T>
            <T x={s.body + 28} y={186} anchor="middle" size={15} weight={700} color={C.push}>কাছে –</T>
            <T x={s.body + 106} y={186} anchor="middle" size={15} weight={700} color={C.friction}>দূরে +</T>
          </g>
        )}
        {!near && <T x={s.body + 64} y={190} anchor="middle" size={15} weight={700}>4টি (+), 4টি (–)</T>}
      </Scene>
      <Takeaway y={254}>{s.take}</Takeaway>
    </Figure>
  );
}
