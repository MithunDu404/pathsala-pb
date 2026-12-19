import { Arrow, C, Dim, Figure, StageSteps, T, useStages } from './kit';
import { Ball, Scene, Stars, Takeaway } from './scene';

const STAGES = [
  { tab: 'শুরুতে', m1: 'm₁', r1: 19, gap: 110, arrow: 40, force: 'F', take: 'দুটি ভর, মাঝে দূরত্ব: টান = F', cap: 'নীল = দুটি ভর, সবুজ = দূরত্ব, বেগুনি = টান। সূত্রের রং আর ছবির রং মিলিয়ে দেখো।' },
  { tab: 'একটি ভর 2 গুণ', m1: '2m₁', r1: 26, gap: 110, arrow: 80, force: '2F', take: 'ভর 2 গুণ → টানও 2 গুণ', cap: 'ভর থাকে ভগ্নাংশের ওপরে (লবে)। তাই ভর বাড়লে টান বাড়ে।' },
  { tab: 'দূরত্ব 2 গুণ', m1: 'm₁', r1: 19, gap: 220, arrow: 10, force: 'F/4', take: 'দূরত্ব 2 গুণ → টান 4 ভাগের 1 ভাগ', cap: 'দূরত্ব থাকে ভগ্নাংশের নীচে, তাও বর্গ হয়ে: 2 × 2 = 4। তাই টান চার ভাগ হয়ে যায়।' },
];

export default function FigNewtonFormula() {
  const { stage, setStage } = useStages(3);
  const s = STAGES[stage];
  const a = 180 - s.gap / 2;
  const b = 180 + s.gap / 2;
  return (
    <Figure viewBox="0 0 360 292" label="নিউটনের সূত্রের প্রতিটি অক্ষর ছবির সঙ্গে মেলানো" caption={s.cap} controls={<StageSteps labels={STAGES.map((i) => i.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={142} sky="space">
        <Stars h={142} n={22} />
        <Ball x={a} y={58} r={s.r1} color="#4C8DF0" />
        <Ball x={b} y={58} r={19} color="#4C8DF0" />
        <T x={a} y={63} anchor="middle" size={14} weight={700} color="#fff">{s.m1}</T>
        <T x={b} y={63} anchor="middle" size={14} weight={700} color="#fff">m₂</T>
        <Dim x1={a} y1={100} x2={b} y2={100} side="below" label={stage === 2 ? '2d' : 'd'} color="#7FE0A8" size={16} />
        <Arrow x1={a + s.r1 + 2} y1={58} x2={a + s.r1 + 2 + Math.min(s.arrow, 34)} y2={58} color="#C4A5FF" width={stage === 1 ? 9 : 5} />
        <Arrow x1={b - 21} y1={58} x2={b - 21 - Math.min(s.arrow, 30)} y2={58} color="#C4A5FF" width={stage === 1 ? 9 : 5} />
      </Scene>
      <g>
        <T x={60} y={196} anchor="middle" size={30} weight={700} color={C.weight}>F</T>
        <T x={92} y={195} anchor="middle" size={24}>=</T>
        <T x={124} y={196} anchor="middle" size={26} weight={700} color={C.ink2}>G ×</T>
        <T x={212} y={182} anchor="middle" size={23} weight={700} color={C.push}>m₁ × m₂</T>
        <line x1={160} y1={191} x2={264} y2={191} stroke={C.ink} strokeWidth={2.4} />
        <T x={212} y={217} anchor="middle" size={23} weight={700} color={C.support}>d²</T>
      </g>
      <rect x={286} y={222 - Math.max(8, s.arrow)} width={30} height={Math.max(4, s.arrow * 0.95)} rx={4} fill={C.weight} />
      <line x1={278} y1={222} x2={324} y2={222} stroke={C.ink2} strokeWidth={2} />
      <T x={301} y={242} anchor="middle" size={15} weight={700} color={C.weight}>{s.force}</T>
      <T x={60} y={240} size={13.5} color={C.muted}>G = সব জায়গায় একই সংখ্যা</T>
      <Takeaway y={270}>{s.take}</Takeaway>
    </Figure>
  );
}
