import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';
import { Charge, Scene, Takeaway } from './scene';

const STAGES = [
  { tab: '1. আগে', take: 'দুটোই নিস্তড়িৎ', cap: 'কাচে 4টি (+) ও 4টি (–), সিল্কেও তাই। দু-জনের হিসাব সমান সমান।' },
  { tab: '2. ঘষার সময়', take: 'শুধু ইলেকট্রন (–) সরে, প্রোটন নড়ে না', cap: 'ঘষায় কাচ থেকে দুটি ইলেকট্রন লাফিয়ে সিল্কে চলে যাচ্ছে।' },
  { tab: '3. পরে', take: 'কাচ যত (+), সিল্ক ঠিক তত (–)', cap: 'কাচ 2টি হারিয়ে (+), সিল্ক সেই 2টিই পেয়ে (–)। নতুন কিছু তৈরি হয়নি, শুধু জায়গা বদলেছে।' },
];
const SPOTS = [[0, 0], [48, 0], [0, 44], [48, 44]];

export default function FigRubTransfer() {
  const { stage, setStage } = useStages(3);
  const left = stage === 1 ? 60 : 44;
  const right = stage === 1 ? 212 : 228;
  const moved = stage > 0 ? 2 : 0;
  return (
    <Figure viewBox="0 0 360 316" label="ঘর্ষণে কাচ থেকে সিল্কে ইলেকট্রন যায়" caption={STAGES[stage].cap} controls={<StageSteps labels={STAGES.map((s) => s.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={272} sky="plain">
        <rect x={left - 24} y={50} width={116} height={128} rx={26} fill="#BFE3EF" stroke="#6FA9BD" strokeWidth={2} />
        <path d={`M ${right - 24} 54 q 29 -10 58 0 t 58 0 V 174 q -29 10 -58 0 t -58 0 Z`} fill="#F3BFD4" stroke="#C9739A" strokeWidth={2} />
        <T x={left + 34} y={36} anchor="middle" size={17} weight={700}>কাচ</T>
        <T x={right + 34} y={36} anchor="middle" size={17} weight={700}>সিল্ক</T>
        {SPOTS.map(([dx, dy], i) => (
          <g key={i}>
            <Charge x={left - 2 + dx} y={92 + dy} sign="+" r={10} />
            <Charge x={left + 20 + dx} y={92 + dy} sign="-" r={10} ghost={i % 2 === 1 && i < moved * 2} />
            <Charge x={right - 2 + dx} y={92 + dy} sign="+" r={10} />
            <Charge x={right + 20 + dx} y={92 + dy} sign="-" r={10} />
          </g>
        ))}
        {stage === 1 && (
          <g>
            {[92, 136].map((y) => <g key={y}><Charge x={180} y={y - 16} sign="-" r={10} /><Arrow x1={156} y1={y + 2} x2={204} y2={y + 2} color={C.push} width={5} /></g>)}
          </g>
        )}
        {stage === 2 && [0, 1].map((i) => <Charge key={i} x={right + 10 + i * 48} y={72} sign="-" r={10} />)}
        {stage === 2 && <g><T x={left + 34} y={212} anchor="middle" size={22} weight={700} color={C.friction}>2টি (+) বেশি</T><T x={right + 34} y={212} anchor="middle" size={22} weight={700} color={C.push}>2টি (–) বেশি</T></g>}
        {stage === 0 && <g><T x={left + 34} y={212} anchor="middle" size={18} weight={700}>মোট 0</T><T x={right + 34} y={212} anchor="middle" size={18} weight={700}>মোট 0</T></g>}
        <T x={180} y={250} anchor="middle" size={14} color={C.ink2}>(+) প্রোটন · (–) ইলেকট্রন</T>
      </Scene>
      <Takeaway y={294}>{STAGES[stage].take}</Takeaway>
    </Figure>
  );
}
