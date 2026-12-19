import { Figure, StageSteps, T, useStages, Arrow, C } from './kit';
import { Comb, PaperBit } from './electric';
import { LOOKS, Say, Scene, Someone, Takeaway } from './scene';

const STAGES = [
  { tab: '1. ঘষার আগে', take: 'কোনো টান নেই', cap: 'সাধারণ চিরুনি কাগজের টুকরোর কাছে ধরলে কিছুই হয় না।' },
  { tab: '2. চুলে ঘষা', take: 'ঘষায় চিরুনিতে কিছু একটা তৈরি হলো', cap: 'শীতের দিনে শুকনো চুল আঁচড়ানোর সময় চিরুনি আর চুলে ঘর্ষণ হয়।' },
  { tab: '3. ঘষার পরে', take: 'এখন টানে! চিরুনি তড়িতাহিত', cap: 'একই চিরুনি, একই কাগজ—কিন্তু এবার টুকরোগুলো লাফিয়ে উঠে লেগে যাচ্ছে।' },
];

export default function FigRubAttract() {
  const { stage, setStage } = useStages(3);
  return (
    <Figure viewBox="0 0 360 294" label="চুলে ঘষা চিরুনি কাগজের টুকরো টানে" caption={STAGES[stage].cap} controls={<StageSteps labels={STAGES.map((s) => s.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={250} sky="room">
        {stage === 1 ? (
          <g>
            <Someone x={170} y={322} s={2.1} mood="happy" look={LOOKS.girl} front={[14, -128]} back={[-15, -60]} />
            <Comb x={196} y={60} rotate={-12} s={1.1} />
            <path d="M 132 34 q 8 -16 24 -18 M 262 40 q -6 -18 -22 -22" stroke={C.push} strokeWidth={4} fill="none" strokeLinecap="round" />
            <T x={40} y={60} size={15} weight={700} color={C.push}>ঘষ ঘষ…</T>
          </g>
        ) : (
          <g>
            <Someone x={58} y={256} s={1.35} mood={stage ? 'wow' : 'think'} look={LOOKS.girl} front={[58, -94]} />
            {stage > 0 && <ellipse cx={184} cy={126} rx={74} ry={34} fill="#FFD84D" opacity={0.45} />}
            <Comb x={184} y={120} rotate={-4} s={1.2} />
            <rect x={122} y={218} width={226} height={14} rx={4} fill="#C28F58" />
            {(stage ? [[150, 156, -20], [176, 152, 15], [204, 156, -8], [228, 150, 24], [190, 190, 30], [222, 196, -24]] : [[150, 213, 0], [176, 213, 6], [204, 213, -4], [232, 213, 0], [258, 213, 5], [282, 213, 0]]).map(([x, y, r]) => <PaperBit key={x} x={x} y={y} tilt={r} />)}
            {stage > 0 && [168, 246].map((x) => <Arrow key={x} x1={x} y1={208} x2={x} y2={174} color={C.support} width={5} />)}
            <T x={296} y={200} anchor="middle" size={14} weight={700}>কাগজের টুকরো</T>
            {stage === 0 ? <Say x={120} y={38} lines={['টানছে না তো!']} tail={[80, 92]} /> : <Say x={128} y={38} lines={['ওমা! উঠে আসছে!']} tail={[80, 92]} />}
          </g>
        )}
      </Scene>
      <Takeaway y={272}>{STAGES[stage].take}</Takeaway>
    </Figure>
  );
}
