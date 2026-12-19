import { useId } from 'react';
import { Beaker, Chip, Lift, Panel, Solid, Wood } from './art';
import { Arrow, C, Figure, Show, Spring, StageSteps, T, useStages } from './kit';

const STAGES = ['বাতাসে', 'আংশিক ডোবা', 'পুরো ডোবা'];
const CAPTIONS = [
  'বাতাসে ঝোলানো ভারী বস্তুর পুরো ওজন স্প্রিং তুলায় ধরা পড়ছে (পাঠ সবচেয়ে বেশি)।',
  'বস্তুটিকে কিছুটা জলে ডোবালে ওপরের দিকে প্লবতা কাজ করে, তাই স্প্রিং তুলার পাঠ কমে যায়।',
  'পুরোপুরি জলে ডোবালে আরও বেশি প্লবতা কাজ করে এবং স্প্রিং তুলার পাঠ আরও কমে যায়।',
];

function HoldHand({ x, y }: { x: number; y: number }) {
  const id = `pdh${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0BF93" />
          <stop offset="1" stopColor="#D79660" />
        </linearGradient>
      </defs>
      <path
        d="M -26 -8 H -2 Q 6 -8 8 -3 Q 11 1 7 5 Q 1 7 -4 6 H -26 Z"
        fill={`url(#${id})`}
        stroke="#8C5B32"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <rect x={-32} y={-10} width={10} height={18} rx={3} fill="#3B82F6" stroke="#1E40AF" strokeWidth={1.3} />
    </g>
  );
}

export default function FigPushDown() {
  const { stage, setStage } = useStages(3);
  const bodyId = `pdb${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const vesselBottom = 290;
  const level = stage === 0 ? 60 : stage === 1 ? 68 : 78;
  const surfaceY = vesselBottom - level;

  const handY = stage === 0 ? 28 : stage === 1 ? 82 : 108;
  const bodyTop = handY + 12;
  const springTop = bodyTop + 6;
  const springLen = stage === 0 ? 50 : stage === 1 ? 38 : 26;
  const pointerY = springTop + springLen;
  const rodLen = 68;
  const weightY = pointerY + rodLen;
  const weightH = 32;
  const weightBottom = weightY + weightH;

  const readingLabels = ['পাঠ সবচেয়ে বেশি', 'পাঠ কমেছে', 'পাঠ আরও কমেছে'];
  const readingColors = [C.weight, C.support, C.support];
  const results = [
    'বাতাসে প্লবতা 0 → পাঠ সবচেয়ে বেশি',
    'আংশিক ডোবালে প্লবতা কাজ করে → পাঠ কমে',
    'পুরো ডোবালে প্লবতা আরও বাড়ে → পাঠ আরও কমে',
  ];

  return (
    <Figure
      label="স্প্রিং তুলায় ঝোলানো ভারী বস্তুকে বাতাস থেকে আংশিক ও পুরোপুরি জলে ডোবালে তুলার পাঠ কমে যায়"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 338"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <defs>
        <linearGradient id={bodyId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E5E7EB" />
          <stop offset="0.3" stopColor="#F9FAFB" />
          <stop offset="1" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>

      <Panel x={10} y={14} w={340} h={288} tone="#FAF7F0">
        <Wood x={80} y={vesselBottom + 4} w={204} h={8} />
        <Beaker x={94} bottom={vesselBottom} w={178} h={94} level={level} />

        <line x1={68} y1={vesselBottom - 60} x2={90} y2={vesselBottom - 60} stroke={C.muted} strokeWidth={1.5} strokeDasharray="4 3" />
        <T x={64} y={vesselBottom - 56} anchor="end" size={13} color={C.muted}>আগের তল</T>

        <line x1={272} y1={surfaceY} x2={284} y2={surfaceY} stroke={C.air} strokeWidth={2} />
        <T x={288} y={surfaceY + 4} size={13} weight={600} color={C.air}>জলের তল</T>

        <HoldHand x={176} y={handY} />
        <circle cx={184} cy={handY + 7} r={5} fill="none" stroke="#475569" strokeWidth={2.2} />

        <Lift dy={2} blur={2} opacity={0.16}>
          <rect x={165} y={bodyTop} width={52} height={72} rx={7} fill={`url(#${bodyId})`} stroke="#475569" strokeWidth={1.8} />
        </Lift>
        <rect x={172} y={bodyTop + 5} width={22} height={62} rx={3} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1} />
        {[0, 1, 2].map((i) => {
          const ty = springTop + 26 + i * 12;
          return <line key={i} x1={194} y1={ty} x2={208} y2={ty} stroke={C.ink2} strokeWidth={1.5} />;
        })}

        <Spring x={183} y={springTop} length={springLen} width={12} coils={4} color="#475569" />
        <line x1={183} y1={pointerY} x2={183} y2={weightY} stroke="#475569" strokeWidth={2} />

        <line x1={172} y1={pointerY} x2={206} y2={pointerY} stroke={C.friction} strokeWidth={2.8} strokeLinecap="round" />
        <circle cx={206} cy={pointerY} r={3} fill={C.friction} />

        <Chip x={222} y={pointerY} anchor="start" size={13} color={readingColors[stage]} border={readingColors[stage]} pad={6}>
          {readingLabels[stage]}
        </Chip>

        <Solid x={159} y={weightY} w={48} h={weightH} label="বস্তু" fill="#9CA3AF" edge="#374151" size={13} />

        <Arrow x1={183} y1={weightBottom + 1} x2={183} y2={weightBottom + 25} color={C.weight} width={4.2} />
        <T x={192} y={weightBottom + 19} size={13} weight={700} color={C.weight} halo={stage === 0 ? '#FAF7F0' : '#7EB5DC'}>ওজন</T>

        <Show show={stage === 1}>
          <Arrow x1={152} y1={weightBottom - 2} x2={152} y2={weightBottom - 20} color={C.support} width={4.2} />
          <T x={144} y={weightBottom - 6} anchor="end" size={13} weight={700} color={C.support} halo="#7EB5DC">প্লবতা</T>
        </Show>

        <Show show={stage === 2}>
          <Arrow x1={152} y1={weightBottom - 2} x2={152} y2={weightBottom - 38} color={C.support} width={4.2} />
          <T x={144} y={weightBottom - 23} anchor="end" size={13} weight={700} color={C.support} halo="#7EB5DC">বেশি</T>
          <T x={144} y={weightBottom - 8} anchor="end" size={13} weight={700} color={C.support} halo="#7EB5DC">প্লবতা</T>
        </Show>
      </Panel>

      <Chip x={180} y={320} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        {results[stage]}
      </Chip>
    </Figure>
  );
}
