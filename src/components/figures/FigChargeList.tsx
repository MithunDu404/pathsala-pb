import { C, Figure, StageSteps, T, useStages } from './kit';
import { Charge, LOOKS, Someone, Takeaway } from './scene';

const ITEMS = ['পশম বা উল', 'কাচ', 'কাগজ', 'রেশম বা সিল্ক', 'কাঠ', 'মানুষের দেহ', 'ধাতু', 'এবোনাইট', 'গালা', 'অ্যাম্বার', 'রজন', 'সেলুলয়েড'];
const PAIRS = [
  { tab: 'কাচ–সিল্ক', up: 1, down: 3, take: 'কাচ (+) · সিল্ক (–)' },
  { tab: 'উল–কাচ', up: 0, down: 1, take: 'উল (+) · কাচ (–)' },
  { tab: 'সিল্ক–এবোনাইট', up: 3, down: 7, take: 'সিল্ক (+) · এবোনাইট (–)' },
];
const ROW = 24;

export default function FigChargeList() {
  const { stage, setStage } = useStages(3);
  const p = PAIRS[stage];
  return (
    <Figure viewBox="0 0 360 358" label="ঘর্ষণে কোন বস্তুতে কোন আধান: 12 ধাপের মই" caption="মইয়ের যে-কোনো দুটি ধাপ বেছে ঘষো: ওপরেরটি (+), নীচেরটি (–)। দেখো, কাচ সিল্কের সঙ্গে (+) কিন্তু উলের সঙ্গে (–)!" controls={<StageSteps labels={PAIRS.map((i) => i.tab)} stage={stage} onPick={setStage} />}>
      <rect x={10} y={6} width={9} height={306} rx={4} fill="#A97A47" />
      <rect x={205} y={6} width={9} height={306} rx={4} fill="#A97A47" />
      {ITEMS.map((name, i) => {
        const on = i === p.up ? '+' : i === p.down ? '-' : null;
        const y = 14 + i * ROW;
        return (
          <g key={name}>
            <rect x={14} y={y} width={196} height={ROW - 3} rx={5} fill={on === '+' ? '#FCD9D6' : on === '-' ? '#D7E5FD' : '#F4E6CC'} stroke={on === '+' ? C.friction : on === '-' ? C.push : '#D9BE90'} strokeWidth={on ? 2.2 : 1} />
            <T x={28} y={y + 16} size={14.5} weight={on ? 700 : 400}>{`${i + 1}. ${name}`}</T>
            {on && <Charge x={194} y={y + 10.5} sign={on} r={8} />}
          </g>
        );
      })}
      <path d={`M 222 ${24 + p.up * ROW} Q 252 ${24 + ((p.up + p.down) / 2) * ROW} 222 ${24 + p.down * ROW}`} fill="none" stroke={C.highlight} strokeWidth={3} />
      <T x={246} y={28 + ((p.up + p.down) / 2) * ROW} size={14.5} weight={700} color={C.highlight}>ঘষলে</T>
      <Someone x={296} y={300} s={1.05} facing={-1} mood="happy" look={LOOKS.girl} front={[34, -92]} />
      <T x={290} y={318} anchor="middle" size={14} weight={700}>ওপরে +, নীচে –</T>
      <Takeaway y={338} size={16}>{p.take}</Takeaway>
    </Figure>
  );
}
