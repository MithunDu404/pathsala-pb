import { useId } from 'react';
import { Chip, Lift, Panel, Wood } from './art';
import { Arrow, C, Dim, Figure, Show, Spring, StageSteps, T, useStages } from './kit';

const STAGES = ['কিছু নেই', '1 কেজি ঝোলাও', '2 কেজি ঝোলাও'];
const CAPTIONS = [
  'কিছু না ঝোলালে কাঁটা 0 দাগে থাকে।',
  '1 কেজি ঝোলালে স্প্রিং লম্বা হয় — কাঁটা 9.8 নিউটন দাগে নামে।',
  'ভর দ্বিগুণ হলে প্রসারণও দ্বিগুণ — কাঁটা 19.6 নিউটন দাগে নামে।',
];

function MetalWeight({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label: string }) {
  const id = `sbw${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Lift dy={2} blur={2} opacity={0.2}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D1D5DB" />
          <stop offset="0.55" stopColor="#9CA3AF" />
          <stop offset="1" stopColor="#6B7280" />
        </linearGradient>
      </defs>
      <circle cx={x + w / 2} cy={y - 3} r={4} fill="none" stroke="#374151" strokeWidth={2} />
      <polygon
        points={`${x + 4},${y} ${x + w - 4},${y} ${x + w},${y + h} ${x},${y + h}`}
        fill={`url(#${id})`}
        stroke="#374151"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <T x={x + w / 2} y={y + h * 0.66} anchor="middle" size={13} weight={700} color={C.ink} halo="#D1D5DB">
        {label}
      </T>
    </Lift>
  );
}

export default function FigSpringBalance() {
  const { stage, setStage } = useStages(3);
  const bodyId = `sbb${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const zeroY = 88;
  const step = 34;
  const pointerY = zeroY + stage * step;
  const springTop = 42;
  const springLen = pointerY - springTop;
  const hookY = 180 + stage * 10;
  const rodBottom = hookY - 8;
  const weightH = stage === 2 ? 34 : 26;
  const weightTop = hookY + 9;
  const weightLen = stage * 22;

  const results = [
    'ওজন নেই → স্প্রিং তুলায় পাঠ: 0',
    '1 কেজিতে প্রসারণ 1 গুণ (9.8 নিউটন)',
    '2 কেজিতে প্রসারণ দ্বিগুণ (19.6 নিউটন)',
  ];

  return (
    <Figure
      label="স্প্রিং-এ যত ভারী জিনিস ঝোলানো হয়, স্প্রিং তত লম্বা হয়"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 342"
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
        <Wood x={104} y={20} w={132} h={10} />
        <circle cx={169} cy={36} r={5.5} fill="none" stroke="#475569" strokeWidth={2.5} />

        <Lift dy={2.5} blur={2.5} opacity={0.16}>
          <rect x={144} y={40} width={76} height={132} rx={9} fill={`url(#${bodyId})`} stroke="#475569" strokeWidth={2} />
        </Lift>
        <rect x={152} y={50} width={34} height={114} rx={4} fill="#F1F5F9" stroke="#94A3B8" strokeWidth={1.2} />

        <line x1={126} y1={zeroY} x2={220} y2={zeroY} stroke={C.muted} strokeWidth={1.2} strokeDasharray="4 3" opacity={0.65} />

        {[
          { y: zeroY, text: '0' },
          { y: zeroY + step, text: '9.8 নিউটন (1 কেজি)' },
          { y: zeroY + step * 2, text: '19.6 নিউটন (2 কেজি)' },
        ].map((tick) => (
          <g key={tick.text}>
            <line x1={188} y1={tick.y} x2={212} y2={tick.y} stroke={C.ink2} strokeWidth={1.8} />
            <T x={226} y={tick.y + 5} size={13} weight={600} color={C.ink}>{tick.text}</T>
          </g>
        ))}

        <Spring x={169} y={springTop} length={springLen} width={14} coils={7} color="#475569" />
        <line x1={169} y1={pointerY} x2={169} y2={rodBottom} stroke="#475569" strokeWidth={2.5} />
        <path d={`M 169 ${rodBottom} V ${hookY} a 6 6 0 1 1 -6 6`} fill="none" stroke="#475569" strokeWidth={2.5} strokeLinecap="round" />

        <line x1={154} y1={pointerY} x2={198} y2={pointerY} stroke={C.friction} strokeWidth={3.2} strokeLinecap="round" />
        <polygon points={`204,${pointerY} 195,${pointerY - 4} 195,${pointerY + 4}`} fill={C.friction} />

        <Show show={stage > 0}>
          <Dim
            x1={122}
            y1={zeroY}
            x2={122}
            y2={pointerY}
            label={stage === 1 ? '1× প্রসারণ' : '2× প্রসারণ'}
            side="left"
            color={C.highlight}
            size={13}
          />
          <MetalWeight x={144} y={weightTop} w={50} h={weightH} label={stage === 2 ? '2 কেজি' : '1 কেজি'} />
          <Arrow x1={169} y1={weightTop + weightH + 2} x2={169} y2={weightTop + weightH + 2 + weightLen} color={C.weight} />
          <Chip x={214} y={weightTop + weightH + 20} anchor="start" size={13} color={C.weight} border={C.weight} pad={6}>
            {stage === 2 ? 'ওজন 19.6 N' : 'ওজন 9.8 N'}
          </Chip>
        </Show>
      </Panel>

      <Chip x={180} y={322} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        {results[stage]}
      </Chip>
    </Figure>
  );
}
