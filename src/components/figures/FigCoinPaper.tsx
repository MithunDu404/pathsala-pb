import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';
import { LOOKS, Scene, Someone, Takeaway } from './scene';

const STAGES = [
  { tab: 'আলাদা ছাড়লে', take: 'কয়েন আগে, কাগজ পরে', cap: 'লাল তীর = বায়ুর বাধা। ভারী কয়েন বাধা কাটিয়ে নেমে গেল, হালকা কাগজ আটকে দুলতে দুলতে নামছে।' },
  { tab: 'কয়েনের ওপর কাগজ', take: 'দুটো একসঙ্গে মাটি ছোঁয়', cap: 'এবার বায়ুর বাধা লাগছে শুধু নীচের কয়েনে। কাগজ কয়েনের পিঠে চড়ে একসঙ্গেই নামল।' },
  { tab: 'বায়ু না থাকলে', take: 'বাধা নেই → আলাদা ছাড়লেও একসঙ্গে', cap: 'বায়ুর বাধা না থাকলে হালকা-ভারী সবাই একসঙ্গে পড়ত। দেরি করায় ওজন নয়, বায়ু।' },
];

function Coin({ x, y }: { x: number; y: number }) {
  return <g><ellipse cx={x} cy={y + 4} rx={23} ry={8} fill="#8E97A3" /><ellipse cx={x} cy={y} rx={23} ry={8} fill="#D5DBE2" stroke="#8E97A3" /><T x={x} y={y + 5} anchor="middle" size={13} weight={700}>₹1</T></g>;
}

function Paper({ x, y, tilt = 0 }: { x: number; y: number; tilt?: number }) {
  return <path transform={`translate(${x} ${y}) rotate(${tilt})`} d="M -15 -2 Q -6 -8 2 -2 T 16 -2 L 15 3 Q 7 8 -1 3 T -15 4 Z" fill="#fff" stroke="#8A8578" strokeWidth={1.2} />;
}

export default function FigCoinPaper() {
  const { stage, setStage } = useStages(3);
  const s = STAGES[stage];
  return (
    <Figure viewBox="0 0 360 308" label="কয়েন ও কাগজ ফেলার পরীক্ষা" caption={s.cap} controls={<StageSteps labels={STAGES.map((i) => i.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={264} sky={stage === 2 ? 'plain' : 'room'}>
        <rect y={240} width={360} height={26} fill="#D9B17E" />
        <Someone x={62} y={248} s={1.35} mood={stage === 0 ? 'think' : 'wow'} look={LOOKS.girl} front={[48, -118]} back={[44, -108]} />
        <line x1={126} y1={84} x2={340} y2={84} stroke="#8A8578" strokeWidth={1.4} strokeDasharray="5 5" />
        <T x={346} y={74} anchor="end" size={13.5} color={C.ink2}>একই উচ্চতা থেকে</T>
        {stage === 0 && (
          <g>
            <line x1={176} y1={90} x2={176} y2={218} stroke="#8E97A3" strokeWidth={2} strokeDasharray="4 4" />
            <Coin x={176} y={228} />
            <path d="M 282 90 q 20 14 0 24 q -20 10 0 18" fill="none" stroke="#B5AE9E" strokeWidth={2} strokeDasharray="4 4" />
            <Paper x={282} y={142} tilt={-14} />
            {[268, 282, 296].map((x) => <Arrow key={x} x1={x} y1={184} x2={x} y2={156} color={C.friction} width={4} />)}
            <T x={282} y={206} anchor="middle" size={14} weight={700} color={C.friction}>বায়ুর বাধা</T>
            <T x={176} y={258} anchor="middle" size={14} weight={700}>কয়েন পৌঁছে গেছে!</T>
          </g>
        )}
        {stage === 1 && (
          <g>
            <line x1={230} y1={90} x2={230} y2={158} stroke="#8E97A3" strokeWidth={2} strokeDasharray="4 4" />
            <Coin x={230} y={176} />
            <Paper x={230} y={167} />
            {[216, 230, 244].map((x) => <Arrow key={x} x1={x} y1={218} x2={x} y2={192} color={C.friction} width={4} />)}
            <T x={262} y={170} size={14} weight={700}>কাগজ ওপরে</T>
            <T x={262} y={188} size={14} weight={700}>কয়েন নীচে</T>
            <T x={230} y={236} anchor="middle" size={14} weight={700} color={C.friction}>বাধা শুধু কয়েনে</T>
          </g>
        )}
        {stage === 2 && (
          <g>
            <line x1={190} y1={90} x2={190} y2={176} stroke="#8E97A3" strokeWidth={2} strokeDasharray="4 4" />
            <line x1={290} y1={90} x2={290} y2={176} stroke="#B5AE9E" strokeWidth={2} strokeDasharray="4 4" />
            <Coin x={190} y={184} />
            <Paper x={290} y={186} />
            <line x1={160} y1={198} x2={322} y2={198} stroke={C.support} strokeWidth={2.4} />
            <T x={240} y={222} anchor="middle" size={14.5} weight={700} color={C.support}>পাশাপাশি নামছে</T>
          </g>
        )}
      </Scene>
      <Takeaway y={286}>{s.take}</Takeaway>
    </Figure>
  );
}
