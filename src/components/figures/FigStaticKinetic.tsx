import { useId } from 'react';
import { Chip, Lift, Panel, Solid, Wood } from './art';
import { Arrow, C, Figure, Show, StageSteps, T, useStages } from './kit';

const STAGES = ['0 নিউটন', '9.8 নিউটন', '2×9.8 নিউটন', '3×9.8 নিউটন'];
const CAPTIONS = [
  'কোনো টান নেই, তাই স্থির অবস্থার ঘর্ষণ বলও শূন্য।',
  'টান 9.8 নিউটন হলে উলটো দিকে সমান 9.8 নিউটন ঘর্ষণ কাজ করে, বাক্স স্থির থাকে।',
  'টান বেড়ে 2×9.8 নিউটন হলেও ঘর্ষণও সমান বাড়ে, তাই বাক্স এখনো স্থির।',
  'টান 3×9.8 নিউটনে পৌঁছাতেই ঘর্ষণের সীমা ছাড়িয়ে বাক্স চলতে শুরু করে।',
];

const PULL_LABELS = ['0', '9.8 N', '2×9.8 N', '3×9.8 N'];
const RESULTS = [
  'টান নেই → স্থির ঘর্ষণ = 0 (বাক্স স্থির)',
  'সমান ও বিপরীত বল (9.8 N) → বাক্স স্থির',
  'টান বাড়ায় ঘর্ষণও সমান বাড়ল → এখনো স্থির',
  'সীমা ছাড়িয়েছে → বাক্স চলতে শুরু করল',
];

function PullHand({ x, y }: { x: number; y: number }) {
  const id = `skh${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0BF93" />
          <stop offset="1" stopColor="#D79660" />
        </linearGradient>
      </defs>
      <path
        d="M 0 -9 Q -5 -9 -5 -3 V 3 Q -5 9 0 9 H 16 Q 22 9 24 12 H 34 V -12 H 22 Q 19 -9 14 -9 Z"
        fill={`url(#${id})`}
        stroke="#8C5B32"
        strokeWidth={1.4}
      />
      <rect x={30} y={-13} width={8} height={26} rx={2.5} fill="#3B82F6" stroke="#1E40AF" strokeWidth={1.2} />
    </g>
  );
}

export default function FigStaticKinetic() {
  const { stage, setStage } = useStages(4);
  const sbId = `sksb${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const dx = stage === 3 ? 20 : 0;
  const pullLen = stage * 24;
  const fricLen = stage === 3 ? 42 : pullLen;
  const needleRatio = stage / 3;

  const boxX = 78 + dx;
  const boxY = 114;
  const boxW = 62;
  const boxH = 44;
  const tableY = 158;

  const sbX = boxX + boxW + 10;
  const sbY = 122;
  const sbW = 60;
  const sbH = 26;
  const ringX = sbX + sbW + 6;
  const handX = ringX + Math.max(8, pullLen + 4);

  return (
    <Figure
      label="টান বাড়ালে স্থির অবস্থার ঘর্ষণ সমানভাবে বাড়ে, শেষে বাক্স চলতে শুরু করে"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 250"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <defs>
        <linearGradient id={sbId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F8FAFC" />
          <stop offset="1" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>

      <Panel x={10} y={8} w={340} h={204} tone="#FAF7F0">
        <rect x={34} y={tableY + 12} width={10} height={32} rx={2} fill={C.woodDark} />
        <rect x={316} y={tableY + 12} width={10} height={32} rx={2} fill={C.woodDark} />
        <Wood x={20} y={tableY} w={320} h={13} />
        <T x={180} y={tableY + 32} anchor="middle" size={13} weight={600} color={C.muted}>কাঠের টেবিল</T>

        <Show show={stage === 3}>
          <rect x={78} y={boxY} width={boxW} height={boxH} rx={4} fill="none" stroke={C.woodDark} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.5} />
          <Arrow x1={122} y1={52} x2={178} y2={52} color={C.highlight} dashed />
          <Chip x={150} y={26} size={13} color={C.highlight} border={C.highlight} pad={6}>চলতে শুরু</Chip>
        </Show>

        <Show show={stage === 0}>
          <Chip x={180} y={48} size={13.5} color={C.ink2} pad={8}>টান = 0, ঘর্ষণ = 0 (বাক্স স্থির)</Chip>
        </Show>

        <Solid x={boxX} y={boxY} w={boxW} h={boxH} label="বাক্স" size={14} />

        <line x1={boxX + boxW} y1={135} x2={sbX} y2={135} stroke={C.metal} strokeWidth={2.5} />
        <Lift dy={1.5} blur={1.5} opacity={0.15}>
          <rect x={sbX} y={sbY} width={sbW} height={sbH} rx={6} fill={`url(#${sbId})`} stroke="#475569" strokeWidth={1.7} />
        </Lift>
        <rect x={sbX + 7} y={sbY + 6} width={sbW - 14} height={14} rx={3} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1} />
        {[0, 0.33, 0.66, 1].map((t) => (
          <line key={t} x1={sbX + 10 + t * (sbW - 20)} y1={sbY + 7} x2={sbX + 10 + t * (sbW - 20)} y2={sbY + 13} stroke={C.ink2} strokeWidth={1.2} />
        ))}
        <line
          x1={sbX + 10 + needleRatio * (sbW - 20)}
          y1={sbY + 6}
          x2={sbX + 10 + needleRatio * (sbW - 20)}
          y2={sbY + 20}
          stroke={C.friction}
          strokeWidth={2.8}
        />
        <circle cx={ringX - 2} cy={135} r={4} fill="none" stroke="#475569" strokeWidth={2} />

        {stage > 0 && <line x1={ringX + 2} y1={135} x2={handX} y2={135} stroke="#475569" strokeWidth={2} />}
        <PullHand x={handX} y={135} />

        {pullLen > 0 && (
          <g>
            <Arrow x1={ringX + 2} y1={116} x2={ringX + 2 + pullLen} y2={116} color={C.push} />
            <Chip x={Math.min(286, ringX + 2 + pullLen / 2)} y={84} size={13} color={C.push} border={C.push} pad={6}>
              {`টান: ${PULL_LABELS[stage]}`}
            </Chip>
          </g>
        )}

        {fricLen > 0 && (
          <g>
            <Arrow x1={boxX} y1={tableY - 3} x2={boxX - fricLen} y2={tableY - 3} color={C.friction} />
            <Chip x={Math.max(66, boxX - fricLen / 2)} y={84} size={13} color={C.friction} border={C.friction} pad={6}>
              {stage === 3 ? 'গতিশীল ঘর্ষণ' : `ঘর্ষণ: ${PULL_LABELS[stage]}`}
            </Chip>
          </g>
        )}
      </Panel>

      <Chip x={180} y={230} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        {RESULTS[stage]}
      </Chip>
    </Figure>
  );
}
