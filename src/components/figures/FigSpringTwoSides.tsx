import { useId } from 'react';
import { Chip, Lift, Panel } from './art';
import { Arrow, C, Figure, T } from './kit';

function BrickWall({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill="#B85D43" stroke="#7C3420" strokeWidth={1.6} />
      {[18, 36, 54, 72].map((dy, i) => (
        <g key={dy}>
          <line x1={x} y1={y + dy} x2={x + w} y2={y + dy} stroke="#E7D8C9" strokeWidth={1.4} />
          <line x1={x + (i % 2 === 0 ? w * 0.5 : w * 0.35)} y1={y + dy - 18} x2={x + (i % 2 === 0 ? w * 0.5 : w * 0.35)} y2={y + dy} stroke="#E7D8C9" strokeWidth={1.2} />
        </g>
      ))}
      <circle cx={x + w + 4} cy={y + h / 2} r={4.5} fill="none" stroke="#475569" strokeWidth={2.2} />
    </g>
  );
}

function GripHand({ x, y, dir }: { x: number; y: number; dir: 'left' | 'right' }) {
  const id = `gh${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const sx = dir === 'left' ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0BF93" />
          <stop offset="1" stopColor="#D79660" />
        </linearGradient>
      </defs>
      <path
        d="M 0 -10 Q -6 -10 -6 -3 V 3 Q -6 10 0 10 H 18 Q 25 10 28 14 H 42 V -14 H 26 Q 22 -10 16 -10 Z"
        fill={`url(#${id})`}
        stroke="#8C5B32"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <line x1={6} y1={-4} x2={6} y2={4} stroke="#8C5B32" strokeWidth={1.2} />
      <line x1={12} y1={-4} x2={12} y2={4} stroke="#8C5B32" strokeWidth={1.2} />
      <rect x={36} y={-15} width={10} height={30} rx={3} fill="#3B82F6" stroke="#1E40AF" strokeWidth={1.3} />
    </g>
  );
}

function HorizontalSpring({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const coils = 7;
  const step = (x2 - x1) / (coils * 2);
  let d = `M ${x1} ${y}`;
  for (let i = 0; i < coils * 2; i++) d += ` L ${x1 + step * (i + 0.5)} ${y + (i % 2 === 0 ? -4.5 : 4.5)}`;
  d += ` L ${x2} ${y}`;
  return <path d={d} fill="none" stroke="#475569" strokeWidth={1.6} strokeLinejoin="round" />;
}

function HorizontalBalance({ x, y }: { x: number; y: number }) {
  const id = `hb${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const w = 114;
  const h = 34;
  const slotX = x + 16;
  const slotW = w - 32;
  const nx = slotX + slotW;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F8FAFC" />
          <stop offset="0.5" stopColor="#E2E8F0" />
          <stop offset="1" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>
      <circle cx={x - 4} cy={y + h / 2} r={4.5} fill="none" stroke="#475569" strokeWidth={2.2} />
      <circle cx={x + w + 4} cy={y + h / 2} r={4.5} fill="none" stroke="#475569" strokeWidth={2.2} />
      <Lift dy={2} blur={2} opacity={0.16}>
        <rect x={x} y={y} width={w} height={h} rx={7} fill={`url(#${id})`} stroke="#475569" strokeWidth={1.8} />
      </Lift>
      <rect x={slotX - 4} y={y + 7} width={slotW + 8} height={20} rx={4} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1.2} />
      {[0, 0.33, 0.66, 1].map((t) => (
        <line
          key={t}
          x1={slotX + t * slotW}
          y1={y + 9}
          x2={slotX + t * slotW}
          y2={y + 16}
          stroke={C.ink2}
          strokeWidth={1.4}
        />
      ))}
      <HorizontalSpring x1={slotX} x2={nx - 4} y={y + 21} />
      <line x1={nx} y1={y + 8} x2={nx} y2={y + 26} stroke={C.friction} strokeWidth={3} strokeLinecap="round" />
      <circle cx={nx} cy={y + 17} r={3} fill={C.friction} />
      <T x={slotX} y={y + h + 14} anchor="middle" size={13} color={C.muted}>0</T>
      <T x={nx} y={y + h + 14} anchor="middle" size={13} weight={700} color={C.ink}>3 কেজি</T>
    </g>
  );
}

export default function FigSpringTwoSides() {
  return (
    <Figure
      label="দেয়ালে বেঁধে টানা ও দুই হাতে দু-দিকে টানা উভয় ক্ষেত্রেই স্প্রিং তুলার পাঠ সমান"
      caption="দু-দিক থেকে 29.4 নিউটন (3 কেজি) বলে টানলেও এবং দেয়ালে বেঁধে এক দিকে 29.4 নিউটন বলে টানলেও পাঠ একই থাকে।"
      viewBox="0 0 360 304"
    >
      <Panel x={10} y={16} w={340} h={116} tone="#FAF7F0" title="দেয়ালে বাঁধা → পাঠ: 3 কেজি" titleColor={C.ink}>
        <BrickWall x={18} y={36} w={22} h={84} />
        <Arrow x1={118} y1={78} x2={64} y2={78} color={C.support} />
        <Chip x={86} y={48} size={13} color={C.support} border={C.support} pad={6}>29.4 N</Chip>
        <HorizontalBalance x={126} y={61} />
        <Arrow x1={242} y1={78} x2={296} y2={78} color={C.push} />
        <Chip x={274} y={48} size={13} color={C.push} border={C.push} pad={6}>29.4 N</Chip>
        <GripHand x={302} y={78} dir="right" />
      </Panel>

      <Panel x={10} y={146} w={340} h={116} tone="#FAF7F0" title="দুই হাতে দু-দিকে টান → পাঠ: 3 কেজি" titleColor={C.ink}>
        <GripHand x={58} y={208} dir="left" />
        <Arrow x1={118} y1={208} x2={64} y2={208} color={C.push} />
        <Chip x={86} y={178} size={13} color={C.push} border={C.push} pad={6}>29.4 N</Chip>
        <HorizontalBalance x={126} y={191} />
        <Arrow x1={242} y1={208} x2={296} y2={208} color={C.push} />
        <Chip x={274} y={178} size={13} color={C.push} border={C.push} pad={6}>29.4 N</Chip>
        <GripHand x={302} y={208} dir="right" />
      </Panel>

      <Chip x={180} y={284} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        দু-ক্ষেত্রেই পাঠ সমান: 3 কেজি = 29.4 নিউটন
      </Chip>
    </Figure>
  );
}
