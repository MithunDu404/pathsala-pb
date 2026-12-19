import { useId } from 'react';
import { Chip, Lift, Panel } from './art';
import { Arrow, C, Figure, Show, StageSteps, T, useStages } from './kit';

const STAGES = ['শুধু বাক্স', '1টি 10 কেজি', '2টি 10 কেজি'];
const CAPTIONS = [
  'দুটি তলের খাঁজ হালকাভাবে আটকে থাকায় নড়তে কম ঘর্ষণ হয়।',
  'ওপরে 10 কেজি বাটখারা রাখলে নীচের বল ও ওপরের প্রতিক্রিয়া বাড়ে, খাঁজ গভীরে আটকে ঘর্ষণও বাড়ে।',
  '2টি 10 কেজি বাটখারা রাখলে লম্ব ক্রিয়া-প্রতিক্রিয়া আরও বাড়ে, ফলে সর্বোচ্চ ঘর্ষণও আরও বাড়ে।',
];

function buildTeeth(xStart: number, count: number, step: number, yPeak: number, yValley: number, isTop: boolean) {
  let pts = '';
  for (let i = 0; i <= count; i++) {
    const x = xStart + i * step;
    const y = i % 2 === 0 ? (isTop ? yValley : yPeak) : (isTop ? yPeak : yValley);
    pts += `${x},${y} `;
  }
  return pts;
}

function WeightBlock({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label: string }) {
  const id = `rsw${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Lift dy={1.5} blur={1.5} opacity={0.18}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D1D5DB" />
          <stop offset="1" stopColor="#6B7280" />
        </linearGradient>
      </defs>
      <rect x={x + w * 0.25} y={y - 5} width={w * 0.5} height={6} rx={2} fill="#6B7280" stroke="#374151" strokeWidth={1.2} />
      <polygon points={`${x + 3},${y} ${x + w - 3},${y} ${x + w},${y + h} ${x},${y + h}`} fill={`url(#${id})`} stroke="#374151" strokeWidth={1.6} />
      <T x={x + w / 2} y={y + h * 0.68} anchor="middle" size={13} weight={700} color={C.ink} halo="#D1D5DB">{label}</T>
    </Lift>
  );
}

export default function FigRoughSurfaces() {
  const { stage, setStage } = useStages(3);
  const topGrad = `rst${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const botGrad = `rsb${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const topDrop = stage === 0 ? 0 : stage === 1 ? 6 : 11;
  const boxTopY = 58 + topDrop;
  const topPts = `24,${boxTopY} 336,${boxTopY} ${buildTeeth(336, 14, -22.28, 148 + topDrop, 130 + topDrop, true)}`;
  const botPts = `${buildTeeth(24, 14, 22.28, 144, 162, false)} 336,208 24,208`;

  const vertLen = stage === 0 ? 28 : stage === 1 ? 42 : 54;
  const fricLen = stage === 0 ? 36 : stage === 1 ? 60 : 84;
  const fricStart = 176;
  const fricY = 128 + topDrop;

  const weightLabels = ['কম নিম্নমুখী বল', 'বেশি নিম্নমুখী বল', 'আরও বেশি নিম্নমুখী বল'];
  const frictionLabels = ['কম ঘর্ষণ', 'বেশি ঘর্ষণ', 'আরও বেশি ঘর্ষণ'];
  const supportLabels = ['কম প্রতিক্রিয়া', 'বেশি প্রতিক্রিয়া', 'আরও বেশি প্রতিক্রিয়া'];

  return (
    <Figure
      label="দুটি তলের খাঁজ আটকে ঘর্ষণ হয়, ওপরে বাটখারার ওজন রাখলে খাঁজ আরও গভীরে আটকে ঘর্ষণ বাড়ে"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 288"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <defs>
        <linearGradient id={topGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F1D69F" />
          <stop offset="1" stopColor="#D6AE66" />
        </linearGradient>
        <linearGradient id={botGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B7895A" />
          <stop offset="1" stopColor="#8F673B" />
        </linearGradient>
      </defs>

      <Panel x={10} y={14} w={340} h={234} tone="#FAF7F0">
        <Show show={stage === 1}>
          <WeightBlock x={144} y={boxTopY - 26} w={72} h={26} label="10 কেজি" />
        </Show>

        <Show show={stage === 2}>
          <WeightBlock x={104} y={boxTopY - 26} w={68} h={26} label="10 কেজি" />
          <WeightBlock x={188} y={boxTopY - 26} w={68} h={26} label="10 কেজি" />
        </Show>

        <polygon points={botPts} fill={`url(#${botGrad})`} stroke={C.woodDark} strokeWidth={1.8} strokeLinejoin="round" />
        <T x={268} y={192} anchor="middle" size={13} weight={600} color={C.paper}>টেবিলের খাঁজযুক্ত তল</T>

        <polygon points={topPts} fill={`url(#${topGrad})`} stroke={C.woodDark} strokeWidth={1.8} strokeLinejoin="round" />
        <T x={34} y={boxTopY + 19} anchor="start" size={13} weight={700} color={C.ink} halo="#E8CA8C">বাক্সের তল</T>

        <Arrow x1={180} y1={boxTopY + 2} x2={180} y2={boxTopY + 2 + vertLen} color={C.weight} />
        <Chip x={190} y={boxTopY + 18} anchor="start" size={13} color={C.weight} border={C.weight} pad={5}>
          {weightLabels[stage]}
        </Chip>

        <Arrow x1={fricStart} y1={fricY} x2={fricStart - fricLen} y2={fricY} color={C.friction} />
        <Chip x={106} y={fricY - 22} size={13} color={C.friction} border={C.friction} pad={5}>
          {frictionLabels[stage]}
        </Chip>

        <Arrow x1={180} y1={208} x2={180} y2={208 - vertLen} color={C.support} />
        <Chip x={180} y={230} size={13} color={C.support} border={C.support} pad={6}>
          {supportLabels[stage]}
        </Chip>
      </Panel>

      <Chip x={180} y={268} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        লম্ব ক্রিয়া-প্রতিক্রিয়া বাড়লে সর্বোচ্চ ঘর্ষণ বাড়ে
      </Chip>
    </Figure>
  );
}
