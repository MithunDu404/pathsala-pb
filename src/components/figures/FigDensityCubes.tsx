import { useId } from 'react';
import { Chip, Lift, Panel, T } from './art';
import { C, Figure } from './kit';

function CubeOnScale({
  x,
  title,
  topColor,
  frontTop,
  frontBot,
  sideColor,
  edgeColor,
  mass,
  density,
  accent,
  shine,
}: {
  x: number;
  title: string;
  topColor: string;
  frontTop: string;
  frontBot: string;
  sideColor: string;
  edgeColor: string;
  mass: string;
  density: string;
  accent: string;
  shine?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const cx = x + 54;
  const s = 44;
  const bx = cx - s / 2 - 4;
  const by = 54;
  const dx = 10;
  const dy = -8;

  return (
    <g>
      <defs>
        <linearGradient id={`cube-${uid}`} x1="0" y1="0" x2={shine ? '1' : '0'} y2="1">
          <stop offset="0" stopColor={frontTop} />
          {shine && <stop offset="0.45" stopColor="#F1F5F9" />}
          <stop offset="1" stopColor={frontBot} />
        </linearGradient>
      </defs>

      <Panel x={x} y={18} w={108} h={184} />
      <Chip x={cx} y={18} color={C.ink} bg={C.paper} border="#D9D2C3" size={13} pad={8}>
        {title}
      </Chip>

      <Lift dy={2} blur={2} opacity={0.18}>
        <polygon
          points={`${bx},${by} ${bx + dx},${by + dy} ${bx + s + dx},${by + dy} ${bx + s},${by}`}
          fill={topColor}
          stroke={edgeColor}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <polygon
          points={`${bx + s},${by} ${bx + s + dx},${by + dy} ${bx + s + dx},${by + s + dy} ${bx + s},${by + s}`}
          fill={sideColor}
          stroke={edgeColor}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <rect x={bx} y={by} width={s} height={s} fill={`url(#cube-${uid})`} stroke={edgeColor} strokeWidth={1.6} />
      </Lift>
      <T x={bx + s / 2} y={by + s / 2 + 4} anchor="middle" size={13} weight={700} color={C.ink} halo={frontTop}>
        1 সেমি
      </T>

      <rect x={cx - 34} y={102} width={68} height={6} rx={2} fill="#94A3B8" stroke={C.ink2} strokeWidth={1} />
      <rect x={cx - 42} y={108} width={84} height={42} rx={7} fill="#475569" stroke={C.ink2} strokeWidth={1.4} />
      <rect x={cx - 35} y={115} width={70} height={27} rx={4} fill={C.paper} stroke="#CBD5E1" strokeWidth={1} />
      <T x={cx} y={133} anchor="middle" size={14} weight={700} color={C.ink}>
        {mass}
      </T>

      <Chip x={cx} y={176} color={accent} bg={C.paper} border={accent} size={13} pad={7}>
        {density}
      </Chip>
    </g>
  );
}

export default function FigDensityCubes() {
  return (
    <Figure
      label="1 ঘন সেমি আয়তনের সরষের তেল, জল ও পারদের ভরের তুলনা"
      caption="একই 1 ঘন সেমি আয়তনে পারদের ভর সবচেয়ে বেশি (13.6 গ্রাম), তাই পারদের ঘনত্ব সবচেয়ে বেশি।"
      viewBox="0 0 360 258"
    >
      <CubeOnScale
        x={8}
        title="সরষের তেল"
        topColor="#FCE79C"
        frontTop="#F4D36A"
        frontBot="#D9AA32"
        sideColor="#C59624"
        edgeColor="#8A6A1B"
        mass="< 1 গ্রাম"
        density="ঘনত্ব < 1"
        accent={C.highlight}
      />
      <CubeOnScale
        x={126}
        title="জল"
        topColor="#DDF0FC"
        frontTop="#BFE0F5"
        frontBot="#6FAED8"
        sideColor="#5897C3"
        edgeColor="#336C96"
        mass="1 গ্রাম"
        density="ঘনত্ব = 1"
        accent={C.push}
      />
      <CubeOnScale
        x={244}
        title="পারদ"
        topColor="#E2E8F0"
        frontTop="#CBD5E1"
        frontBot="#7D8796"
        sideColor="#64748B"
        edgeColor="#475569"
        mass="13.6 গ্রাম"
        density="ঘনত্ব = 13.6"
        accent={C.ink2}
        shine
      />

      <T x={180} y={219} anchor="middle" size={13} color={C.ink2}>
        প্রতিটি নমুনা = 1 ঘন সেমি | ঘনত্বের একক = গ্রাম/ঘন সেমি
      </T>
      <Chip x={180} y={241} size={14} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight} pad={12}>
        একক আয়তনের ভর = ঘনত্ব
      </Chip>
    </Figure>
  );
}
