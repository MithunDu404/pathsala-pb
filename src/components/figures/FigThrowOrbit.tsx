import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';
import { Ball, Globe, Land, LOOKS, Scene, Someone, Stars, Takeaway } from './scene';

const STAGES = [
  { tab: '1. মাঠে ছুড়লে', take: 'যত জোরে ছুড়বে, তত দূরে পড়বে', cap: 'কোনাকুনি ছোড়া পাথরের পথ পৃথিবীর টানে নীচের দিকে বেঁকে যায়।' },
  { tab: '2. খুব উঁচু থেকে', take: 'আরও জোরে → পৃথিবীর বাঁক পেরিয়ে পড়ে', cap: 'পৃথিবী গোল, তাই মাটিও বেঁকে সরে যায়। জোর বাড়লে পাথর অনেকটা ঘুরে গিয়ে পড়ে।' },
  { tab: '3. ঘুরতে থাকে', take: 'পড়তে পড়তেই ঘোরে: কৃত্রিম উপগ্রহ', cap: 'বেগ (নীল) সামনের দিকে, টান (বেগুনি) কেন্দ্রের দিকে। টান পথটা বাঁকাতে থাকে, তাই উপগ্রহ মাটিতে না পড়ে ঘোরে।' },
];

const CX = 180;
const CY = 158;
const R0 = 100;

/** Thrown level from height R0 at `v` (1 = just fast enough to circle): the real orbit, cut where it meets the ground (84). */
function fall(v: number) {
  const p = v * v;
  const e = 1 - p;
  const end = Math.acos((1 - (p * R0) / 84) / e);
  const pts = Array.from({ length: 41 }, (_, i) => {
    const a = (end * i) / 40;
    const r = (p * R0) / (1 - e * Math.cos(a));
    return [CX + r * Math.sin(a), CY - r * Math.cos(a)] as const;
  });
  return { d: `M ${pts.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join(' L ')}`, end: pts[40] };
}

const NEAR = fall(0.6);
const FAR = fall(0.93);

function Satellite({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M -24 -6 h 14 v 12 h -14 Z M 10 -6 h 14 v 12 h -14 Z" fill="#4C8DF0" stroke="#DCE8FB" />
      <path d="M -10 0 H 10" stroke="#DCE8FB" strokeWidth={2} />
      <rect x={-7} y={-8} width={14} height={16} rx={3} fill="#F5C451" stroke="#B5751C" />
    </g>
  );
}

export default function FigThrowOrbit() {
  const { stage, setStage } = useStages(3);
  return (
    <Figure viewBox="0 0 360 346" label="জোরে ছুড়লে আরও দূরে, যথেষ্ট জোরে ছুড়লে পৃথিবীকে ঘিরে ঘোরে" caption={STAGES[stage].cap} controls={<StageSteps labels={STAGES.map((i) => i.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={304} sky={stage ? 'space' : 'day'}>
        {stage === 0 ? (
          <g>
            <Land y={256} />
            <Someone x={42} y={264} mood="happy" legs="walk" look={LOOKS.girl} front={[24, -90]} back={[-22, -60]} />
            <path d="M 68 172 Q 122 90 176 258" fill="none" stroke="#8A8578" strokeWidth={2.4} strokeDasharray="6 5" />
            <path d="M 68 172 Q 196 -20 322 258" fill="none" stroke="#DC7A1E" strokeWidth={3} strokeDasharray="6 5" />
            <Ball x={176} y={254} r={8} color="#7A7F88" />
            <Ball x={322} y={254} r={8} color="#7A7F88" />
            <T x={158} y={284} anchor="middle" size={14.5} weight={700}>আস্তে</T>
            <T x={316} y={284} anchor="middle" size={14.5} weight={700}>জোরে</T>
            <Ball x={196} y={98} r={8} color="#7A7F88" />
            <Arrow x1={206} y1={98} x2={250} y2={98} color={C.push} width={6} />
            <Arrow x1={196} y1={108} x2={196} y2={155} color={C.weight} width={6} />
            <T x={256} y={90} size={14.5} weight={700} color={C.push}>বেগ</T>
            <T x={206} y={150} size={14.5} weight={700} color={C.weight}>টান</T>
          </g>
        ) : (
          <g>
            <Stars h={304} n={44} />
            <Globe x={CX} y={CY} r={84} glow />
            <path d={`M ${CX - 12} ${CY - 82} L ${CX} ${CY - R0} L ${CX + 12} ${CY - 82} Z`} fill="#9AA3AF" />
            {stage === 1 && (
              <g fill="none" strokeWidth={3} strokeDasharray="6 5">
                <path d={NEAR.d} stroke="#FFE9A8" />
                <path d={FAR.d} stroke="#FF9F45" />
              </g>
            )}
            {stage === 1 && (
              <g>
                <Ball x={NEAR.end[0]} y={NEAR.end[1]} r={7} />
                <Ball x={FAR.end[0]} y={FAR.end[1]} r={7} />
                <T x={236} y={64} size={14.5} weight={700} color="#FFE9A8">জোরে</T>
                <T x={284} y={168} size={14.5} weight={700} color="#FFB870">আরও</T>
                <T x={284} y={186} size={14.5} weight={700} color="#FFB870">জোরে</T>
              </g>
            )}
            {stage === 2 && (
              <g>
                <circle cx={CX} cy={CY} r={118} fill="none" stroke="#FFE04A" strokeWidth={2.6} strokeDasharray="7 6" />
                {[[CX + 118, CY, 0, 1], [CX, CY + 118, -1, 0], [CX - 118, CY, 0, -1]].map(([x, y, vx, vy], i) => (
                  <g key={i}>
                    <Arrow x1={x} y1={y} x2={x + (CX - x) * 0.46} y2={y + (CY - y) * 0.46} color="#B794FF" width={6} />
                    <Arrow x1={x} y1={y} x2={x + vx * 52} y2={y + vy * 52} color="#6FB1FF" width={6} />
                    {i === 0 ? <Satellite x={x} y={y} /> : <circle cx={x} cy={y} r={5} fill="#F5C451" />}
                  </g>
                ))}
                <T x={322} y={206} size={14.5} weight={700} color="#8FC2FF">বেগ</T>
                <T x={254} y={148} anchor="middle" size={14.5} weight={700} color="#fff">টান</T>
              </g>
            )}
          </g>
        )}
      </Scene>
      <Takeaway y={325}>{STAGES[stage].take}</Takeaway>
    </Figure>
  );
}
