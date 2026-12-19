import { Figure, StageSteps, T, useStages } from './kit';
import { Ball, Land, Puff, Say, Scene, Someone, Takeaway } from './scene';

const STAGES = [
  { tab: 'অ্যারিস্টটলের ধারণা', heavy: 232, light: 150, take: 'ধারণা: ভারী বস্তু আগে পড়ে ✗', cap: 'অ্যারিস্টটল ভাবতেন, লোহার গোলক ভারী বলে সেটিই আগে মাটিতে পড়বে।' },
  { tab: 'গ্যালিলিওর পরীক্ষা', heavy: 226, light: 226, take: 'পরীক্ষা: দুটো প্রায় একসঙ্গে পড়ে ✓', cap: 'একই আয়তনের লোহা ও কাঠের গোলক একসঙ্গে ছাড়া হলো। শোনা যায়, দুটো প্রায় একসঙ্গেই মাটি ছুঁয়েছিল।' },
];

function Tower() {
  return (
    <g transform="rotate(6 84 252)">
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={50} y={212 - i * 38} width={68} height={38} fill={i % 2 ? '#F2E6CC' : '#EADBBB'} stroke="#B9A377" />
          {[56, 72, 88, 104].map((x) => <path key={x} d={`M ${x} ${246 - i * 38} v -16 a 4.5 5 0 0 1 9 0 v 16 Z`} fill="#A98F60" />)}
        </g>
      ))}
      <rect x={44} y={54} width={80} height={8} fill="#CDB683" />
    </g>
  );
}

export default function FigGalileoTower() {
  const { stage, setStage } = useStages(2);
  const s = STAGES[stage];
  return (
    <Figure viewBox="0 0 360 318" label="পিসার হেলানো মিনার থেকে লোহা ও কাঠের গোলক ছাড়া" caption={s.cap} controls={<StageSteps labels={STAGES.map((i) => i.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={276} sky="dawn">
        <Puff x={306} y={34} s={0.8} />
        <Land y={252} />
        <Tower />
        <line x1={150} y1={72} x2={150} y2={s.heavy} stroke="#6B7280" strokeWidth={2} strokeDasharray="5 5" />
        <line x1={196} y1={72} x2={196} y2={s.light} stroke="#A97A47" strokeWidth={2} strokeDasharray="5 5" />
        <path d="M 112 62 H 208" stroke="#8A6240" strokeWidth={4} strokeLinecap="round" />
        <Ball x={150} y={s.heavy} r={14} color="#59616E" />
        <Ball x={196} y={s.light} r={14} color="#C98F52" />
        <T x={150} y={54} anchor="middle" size={14} weight={700}>লোহা</T>
        <T x={198} y={54} anchor="middle" size={14} weight={700}>কাঠ</T>
        <Someone x={296} y={262} s={0.95} facing={-1} mood={stage ? 'happy' : 'think'} look={{ shirt: '#6B4E9B', bottom: 'trousers', bottomColor: '#4A3B5E', hair: 'short', hairColor: '#6B4A2E', beard: true }} front={stage ? [30, -66] : [12, -80]} />
        {stage === 0
          ? <Say x={284} y={104} lines={['লোহা ভারী,', 'আগে পড়বে?']} tail={[290, 148]} />
          : <Say x={284} y={104} lines={['দুটো প্রায়', 'একসঙ্গে!']} tail={[290, 148]} />}
      </Scene>
      <Takeaway y={297}>{s.take}</Takeaway>
    </Figure>
  );
}
