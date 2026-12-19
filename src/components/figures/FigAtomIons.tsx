import { Atom, ChargeScale } from './electric';
import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';
import { Charge, Scene, Takeaway } from './scene';

const STAGES = [
  { tab: 'নিস্তড়িৎ', outer: 1, take: '3টি (+) ও 3টি (–): মোট আধান 0', cap: 'দাঁড়িপাল্লা সোজা: দু-দিকে সমান আধান।' },
  { tab: 'ইলেকট্রন এল', outer: 2, take: '(–) বেশি → অ্যানায়ন', cap: 'বাইরে থেকে একটি ইলেকট্রন এল। এবার পাল্লা (–) দিকে ঝুঁকেছে।' },
  { tab: 'ইলেকট্রন গেল', outer: 0, take: '(+) বেশি → ক্যাটায়ন', cap: 'একটি ইলেকট্রন চলে গেল। প্রোটন কিন্তু বাড়েনি, তবু পাল্লা (+) দিকে ঝুঁকেছে।' },
];

export default function FigAtomIons() {
  const { stage, setStage } = useStages(3);
  const s = STAGES[stage];
  return (
    <Figure viewBox="0 0 360 322" label="ইলেকট্রন নিলে অ্যানায়ন, হারালে ক্যাটায়ন" caption={s.cap} controls={<StageSteps labels={STAGES.map((i) => i.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={278} sky="plain">
        <Atom x={130} y={100} outer={s.outer} s={1.32} />
        {stage === 1 && (
          <g>
            <Arrow x1={12} y1={60} x2={38} y2={86} color={C.push} width={6} />
            <T x={12} y={42} size={15} weight={700} color={C.push}>এল!</T>
          </g>
        )}
        {stage === 2 && (
          <g>
            <Charge x={212} y={100} sign="-" r={10} ghost />
            <Arrow x1={224} y1={92} x2={274} y2={60} color={C.push} width={6} />
            <Charge x={290} y={50} sign="-" r={11} />
            <T x={290} y={30} anchor="middle" size={15} weight={700} color={C.push}>চলে গেল!</T>
          </g>
        )}
        {[['প্রোটন', 3, C.friction], ['ইলেকট্রন', 2 + s.outer, C.push]].map(([name, n, color], i) => (
          <g key={name}>
            <T x={236} y={132 + i * 34} size={15}>{name as string}</T>
            <T x={334} y={134 + i * 34} anchor="middle" size={24} weight={700} color={color as string}>{String(n)}</T>
          </g>
        ))}
        <ChargeScale x={180} y={238} plus={3} minus={2 + s.outer} />
      </Scene>
      <Takeaway y={300}>{s.take}</Takeaway>
    </Figure>
  );
}
