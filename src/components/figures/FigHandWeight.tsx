import { useId } from 'react';
import { Chip, Lift, Panel } from './art';
import { Arrow, C, Figure, T } from './kit';

function MetalWeight({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label: string }) {
  const id = `wt${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Lift dy={2} blur={2} opacity={0.2}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D1D5DB" />
          <stop offset="0.55" stopColor="#9CA3AF" />
          <stop offset="1" stopColor="#6B7280" />
        </linearGradient>
      </defs>
      <rect x={x + w * 0.25} y={y - 7} width={w * 0.5} height={8} rx={3} fill="#6B7280" stroke="#374151" strokeWidth={1.4} />
      <polygon
        points={`${x + 4},${y} ${x + w - 4},${y} ${x + w},${y + h} ${x},${y + h}`}
        fill={`url(#${id})`}
        stroke="#374151"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <T x={x + w / 2} y={y + h * 0.65} anchor="middle" size={13} weight={700} color={C.ink} halo="#D1D5DB">
        {label}
      </T>
    </Lift>
  );
}

function OpenPalm({ x, y, ghost = false }: { x: number; y: number; ghost?: boolean }) {
  const id = `palm${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g opacity={ghost ? 0.3 : 1}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F0BF93" />
          <stop offset="1" stopColor="#D79660" />
        </linearGradient>
      </defs>
      <path
        d={`M ${x - 68} ${y + 6} H ${x - 28} L ${x - 20} ${y} H ${x + 32} Q ${x + 42} ${y} ${x + 42} ${y + 7} Q ${x + 42} ${y + 14} ${x + 30} ${y + 14} H ${x - 22} L ${x - 32} ${y + 20} H ${x - 68} Z`}
        fill={ghost ? '#E8D5C0' : `url(#${id})`}
        stroke={ghost ? C.muted : '#8C5B32'}
        strokeWidth={ghost ? 1.4 : 1.7}
        strokeDasharray={ghost ? '4 3' : undefined}
        strokeLinejoin="round"
      />
      <path
        d={`M ${x - 22} ${y + 2} Q ${x - 16} ${y - 7} ${x - 7} ${y - 4}`}
        fill="none"
        stroke={ghost ? C.muted : '#8C5B32'}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      {!ghost && <rect x={x - 70} y={y + 3} width={14} height={20} rx={3} fill="#3B82F6" stroke="#1E40AF" strokeWidth={1.3} />}
    </g>
  );
}

export default function FigHandWeight() {
  return (
    <Figure
      label="হাতে ধরে রাখা বাটখারার ওপর ওজন ও হাতের বল সমান এবং বিপরীত; হাত সরে গেলে কেবল ওজন কাজ করে"
      caption="হাতে ধরে থাকলে ওজন ও হাতের বল সমান বলে মোট বল 0 (স্থির); হাত সরে গেলে কেবল ওজন কাজ করায় বাটখারা নীচে পড়ে যায়।"
      viewBox="0 0 360 288"
    >
      <Panel x={10} y={16} w={166} h={224} tone="#FAF7F0" title="হাতে ধরা (স্থির)" titleColor={C.ink}>
        <OpenPalm x={88} y={142} />
        <MetalWeight x={64} y={104} w={54} h={38} label="1 কেজি" />

        <Arrow x1={91} y1={97} x2={91} y2={51} color={C.support} />
        <Chip x={91} y={38} size={13} color={C.support} border={C.support} pad={6}>হাতের বল 9.8 N</Chip>

        <Arrow x1={91} y1={142} x2={91} y2={188} color={C.weight} />
        <Chip x={91} y={206} size={13} color={C.weight} border={C.weight} pad={6}>ওজন 9.8 N</Chip>
      </Panel>

      <Panel x={184} y={16} w={166} h={224} tone="#FAF7F0" title="হাত সরলে" titleColor={C.ink}>
        <OpenPalm x={262} y={76} ghost />
        <T x={267} y={58} anchor="middle" size={13} weight={600} color={C.muted}>হাত সরল</T>
        <line x1={267} y1={98} x2={267} y2={122} stroke={C.muted} strokeWidth={2} strokeDasharray="4 4" />

        <MetalWeight x={240} y={124} w={54} h={38} label="1 কেজি" />

        <Arrow x1={267} y1={162} x2={267} y2={208} color={C.weight} />
        <Chip x={267} y={222} size={13} color={C.weight} border={C.weight} pad={6}>ওজন 9.8 N</Chip>
        <T x={267} y={38} anchor="middle" size={13} weight={700} color={C.weight}>নীচে পড়ে যায়</T>
      </Panel>

      <Chip x={180} y={264} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        সমান ও বিপরীত বল হলে মোট বল 0 (স্থির)
      </Chip>
    </Figure>
  );
}
