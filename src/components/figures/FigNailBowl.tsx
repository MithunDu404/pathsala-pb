import { useId } from 'react';
import { Beaker, Chip, Lift, Panel, Wood } from './art';
import { Arrow, C, Figure, T } from './kit';

function IronNail({ x, y }: { x: number; y: number }) {
  const id = `nail${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Lift dy={1.5} blur={1.5} opacity={0.22}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D1D5DB" />
          <stop offset="0.45" stopColor="#6B7280" />
          <stop offset="1" stopColor="#374151" />
        </linearGradient>
      </defs>
      <rect x={x} y={y - 8} width={6} height={16} rx={1.5} fill={`url(#${id})`} stroke="#1F2937" strokeWidth={1.3} />
      <polygon
        points={`${x + 6},${y - 4} ${x + 50},${y - 1.5} ${x + 62},${y} ${x + 50},${y + 1.5} ${x + 6},${y + 4}`}
        fill={`url(#${id})`}
        stroke="#1F2937"
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <line x1={x + 9} y1={y - 2} x2={x + 48} y2={y - 0.8} stroke="#F3F4F6" strokeWidth={1} strokeOpacity={0.75} />
    </Lift>
  );
}

function SteelBowl({ cx, rimY, waterY }: { cx: number; rimY: number; waterY: number }) {
  const id = `bowl${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const innerId = `bowlin${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const clipId = `bowlsub${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const rx = 42;
  const h = 38;
  const outerD = `M ${cx - rx} ${rimY} Q ${cx - rx + 6} ${rimY + h} ${cx} ${rimY + h} Q ${cx + rx - 6} ${rimY + h} ${cx + rx} ${rimY} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#94A3B8" />
          <stop offset="0.3" stopColor="#F1F5F9" />
          <stop offset="0.7" stopColor="#CBD5E1" />
          <stop offset="1" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={innerId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CBD5E1" />
          <stop offset="1" stopColor="#64748B" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x={cx - rx - 4} y={waterY} width={rx * 2 + 8} height={h + 10} />
        </clipPath>
      </defs>
      <Lift dy={2} blur={2} opacity={0.18}>
        <path d={outerD} fill={`url(#${id})`} stroke="#334155" strokeWidth={1.6} strokeLinejoin="round" />
      </Lift>
      <path d={outerD} fill="#5FA4D6" fillOpacity={0.22} clipPath={`url(#${clipId})`} />
      <ellipse cx={cx} cy={rimY} rx={rx} ry={6.5} fill={`url(#${innerId})`} stroke="#334155" strokeWidth={1.6} />
      <ellipse cx={cx} cy={rimY + 0.5} rx={rx - 6} ry={4} fill="#E2E8F0" fillOpacity={0.65} />
      <line x1={cx - rx + 4} y1={waterY} x2={cx + rx - 4} y2={waterY} stroke="#E9F6FF" strokeWidth={1.6} strokeOpacity={0.85} />
    </g>
  );
}

export default function FigNailBowl() {
  const bottom = 212;
  const bowlWaterLevel = 112;
  const bowlWaterY = bottom - bowlWaterLevel;

  return (
    <Figure
      label="ছোটো লোহার পেরেক কম জল সরায় বলে ওজন বেশি হয়ে ডুবে যায়, কিন্তু ফাঁপা স্টিলের বাটি বেশি জল সরিয়ে সমান প্লবতা পাওয়ায় ভাসে"
      caption="পেরেক ছোটো হওয়ায় কম জল সরায় (ওজন > প্লবতা) ও ডুবে যায়, কিন্তু ফাঁপা বাটি বেশি জল সরিয়ে সমান প্লবতা পায় বলে ভাসে।"
      viewBox="0 0 360 296"
    >
      <Panel x={10} y={16} w={166} h={238} tone="#FAF7F0" title="লোহার পেরেক" titleColor={C.ink}>
        <Wood x={20} y={bottom + 4} w={146} h={8} />
        <Beaker x={30} bottom={bottom} w={126} h={134} level={102} />

        <IronNail x={60} y={136} />

        <Arrow x1={104} y1={131} x2={104} y2={114} color={C.support} width={4.2} />
        <T x={112} y={125} size={13} weight={700} color={C.support} halo="#BFE0F5">প্লবতা</T>

        <Arrow x1={84} y1={142} x2={84} y2={182} color={C.weight} width={4.2} />
        <T x={76} y={172} anchor="end" size={13} weight={700} color={C.weight} halo="#8EC3E6">ওজন</T>

        <T x={93} y={200} anchor="middle" size={13} weight={600} color={C.ink} halo="#7FB7DC">কম জল সরায়</T>
        <Chip x={93} y={238} size={13} color={C.friction} border={C.friction} pad={7}>ওজন &gt; প্লবতা → ডোবে</Chip>
      </Panel>

      <Panel x={184} y={16} w={166} h={238} tone="#FAF7F0" title="স্টিলের বাটি" titleColor={C.ink}>
        <Wood x={194} y={bottom + 4} w={146} h={8} />
        <Beaker x={204} bottom={bottom} w={126} h={134} level={bowlWaterLevel} />

        <SteelBowl cx={267} rimY={88} waterY={bowlWaterY} />

        <Arrow x1={276} y1={106} x2={276} y2={60} color={C.support} width={4.2} />
        <T x={284} y={70} size={13} weight={700} color={C.support} halo="#FAF7F0">প্লবতা</T>

        <Arrow x1={258} y1={114} x2={258} y2={160} color={C.weight} width={4.2} />
        <T x={248} y={152} anchor="end" size={13} weight={700} color={C.weight} halo="#9CCAE8">ওজন</T>

        <T x={267} y={200} anchor="middle" size={13} weight={600} color={C.ink} halo="#7FB7DC">বেশি জল সরায়</T>
        <Chip x={267} y={238} size={13} color={C.support} border={C.support} pad={7}>ওজন = প্লবতা → ভাসে</Chip>
      </Panel>

      <Chip x={180} y={276} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        বেশি জল সরালে প্লবতা বাড়ে, তাই বাটি ভাসে
      </Chip>
    </Figure>
  );
}
