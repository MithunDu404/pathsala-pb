import { Chip } from './art';
import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';
import { Globe, LOOKS, Scene, Someone, Stars, Sun, Takeaway } from './scene';

const STAGES = [
  { tab: 'কেন্দ্র থেকে মাপো', take: 'd মাপা হয় পৃথিবীর কেন্দ্র থেকে', cap: 'মেয়েটি মাটি ছুঁয়ে আছে, তবু দূরত্ব শূন্য নয়! গোলকের সব ভর যেন কেন্দ্রে জমা, তাই d শুরু হয় কেন্দ্র থেকে।' },
  { tab: 'অনেক দূর থেকে', take: 'দূরত্ব অনেক বড়ো → বস্তু যেন একটি বিন্দু', cap: 'মাঝের ফাঁকটা ব্যাসের তুলনায় খুব বড়ো হলে বিশাল গোলককেও বিন্দুর মতো ধরা যায়। (ছবিটি মাপ মেনে আঁকা নয়।)' },
];

export default function FigPointEarth() {
  const { stage, setStage } = useStages(2);
  return (
    <Figure viewBox="0 0 360 288" label="পৃথিবীর কেন্দ্র থেকে দূরত্ব মাপা" caption={STAGES[stage].cap} controls={<StageSteps labels={STAGES.map((s) => s.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={246} sky={stage === 0 ? 'day' : 'space'}>
        {stage === 0 ? (
          <g>
            <Globe x={180} y={236} r={132} />
            <Someone x={180} y={107} s={0.82} mood="wow" look={LOOKS.girl} shadow={false} />
            <line x1={180} y1={104} x2={180} y2={222} stroke="#FFE04A" strokeWidth={3.5} strokeDasharray="7 5" />
            <circle cx={180} cy={224} r={7} fill="#FFE04A" stroke="#fff" strokeWidth={2} />
            <Chip x={198} y={160} anchor="start" size={15} color={C.support}>দূরত্ব d</Chip>
            <Chip x={198} y={224} anchor="start" size={13} color={C.highlight}>কেন্দ্র: সব ভর এখানে</Chip>
            <Arrow x1={160} y1={114} x2={160} y2={170} color="#E3D4FF" width={7} />
            <T x={150} y={146} anchor="end" size={14} weight={700} color="#fff">টান</T>
          </g>
        ) : (
          <g>
            <Stars h={246} n={40} />
            <Sun x={42} y={60} r={14} />
            <Globe x={318} y={60} r={8} />
            <line x1={70} y1={60} x2={304} y2={60} stroke="#7FE0A8" strokeWidth={2} strokeDasharray="6 5" />
            <T x={187} y={48} anchor="middle" size={14} weight={700} color="#7FE0A8">খুব বড়ো দূরত্ব</T>
            <T x={42} y={108} anchor="middle" size={14} color="#fff">সূর্য</T>
            <T x={318} y={92} anchor="middle" size={14} color="#fff">পৃথিবী</T>
            <Arrow x1={180} y1={114} x2={180} y2={154} color="#FFE9A8" width={5} />
            <T x={196} y={138} size={14} color="#FFE9A8">হিসাবে ধরি</T>
            <circle cx={42} cy={186} r={4.5} fill="#FFC53D" />
            <circle cx={318} cy={186} r={4.5} fill="#7CC4F5" />
            <line x1={54} y1={186} x2={306} y2={186} stroke="#7FE0A8" strokeWidth={2} strokeDasharray="6 5" />
            <T x={42} y={214} anchor="middle" size={14} color="#fff">বিন্দু</T>
            <T x={318} y={214} anchor="middle" size={14} color="#fff">বিন্দু</T>
            <T x={180} y={208} anchor="middle" size={16} weight={700} color="#7FE0A8">d</T>
          </g>
        )}
      </Scene>
      <Takeaway y={268} size={stage ? 14 : 14.5}>{STAGES[stage].take}</Takeaway>
    </Figure>
  );
}
