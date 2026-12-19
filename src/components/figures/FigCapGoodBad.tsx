import { Chip, Lift, Panel, Person } from './art';
import { Arrow, C, Figure, T } from './kit';

function StripedCapIcon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -28 10 Q -26 -18 0 -18 Q 26 -18 28 10 Z" fill="#15803D" stroke={C.ink} strokeWidth={1.8} />
      <path d="M -15 -14 Q -12 -2 -14 10" fill="none" stroke={C.paper} strokeWidth={3.6} />
      <path d="M 0 -18 V 10" fill="none" stroke={C.paper} strokeWidth={3.6} />
      <path d="M 15 -14 Q 12 -2 14 10" fill="none" stroke={C.paper} strokeWidth={3.6} />
      <path d="M -30 10 Q 0 5 38 12 Q 20 18 -30 13 Z" fill="#374151" stroke={C.ink} strokeWidth={1.5} />
      <path d="M -27 6 Q -39 8 -41 16" fill="none" stroke="#15803D" strokeWidth={3.4} strokeLinecap="round" />
    </g>
  );
}

export default function FigCapGoodBad() {
  return (
    <Figure
      label="হাওয়া-টুপি না খোলার শর্তের ভালো ও খারাপ দুই দিক"
      caption="মানুষের হাতে টুপি না খোলার শর্তটা একদিকে খারাপ, আবার অন্যদিকে ভালোও ছিল।"
      viewBox="0 0 360 302"
    >
      {/* Top cap + warning condition */}
      <Lift dy={2} blur={2} opacity={0.18}>
        <circle cx={180} cy={34} r={28} fill="#ECFDF5" stroke={C.support} strokeWidth={1.5} />
        <StripedCapIcon x={180} y={32} s={0.76} />
      </Lift>
      <Chip x={180} y={74} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13} weight={700}>
        no human hand can take it off
      </Chip>

      <Arrow x1={134} y1={86} x2={96} y2={106} color={C.friction} width={3} />
      <Arrow x1={226} y1={86} x2={264} y2={106} color={C.support} width={3} />

      {/* Left: Bad */}
      <Panel x={8} y={118} w={166} h={134} tone="#FEF2F2" />
      <rect x={8} y={118} width={166} height={134} rx={12} fill="none" stroke={C.friction} strokeWidth={1.6} />
      <Chip x={91} y={118} color={C.friction} bg="#FEF2F2" border={C.friction} size={13} weight={700}>
        Bad · মন্দ দিক
      </Chip>

      {/* Row 1: Jon wearing cap before his captain */}
      <Lift dy={1.5} blur={1.5} opacity={0.12}>
        <rect x={14} y={136} width={154} height={50} rx={8} fill={C.paper} stroke="#FCA5A5" strokeWidth={1.2} />
      </Lift>
      <g>
        <Person x={27} y={180} h={32} facing={1} pose="stand" shirt="#1E293B" pants="#0F172A" hair="#94A3B8" />
        <path d="M 22 150 Q 27 146 32 150 Z" fill="#0F172A" />
        <line x1={22} y1={150} x2={34} y2={150} stroke="#0F172A" strokeWidth={1.6} />
        <Person x={42} y={180} h={28} facing={-1} pose="stand" shirt="#B99C73" pants="#334155" hair="#5C3A21" />
        <StripedCapIcon x={42} y={152} s={0.16} />
      </g>
      <T x={56} y={156} size={13} weight={700} color={C.ink}>
        ক্যাপ্টেনের সামনে
      </T>
      <T x={56} y={175} size={13} color={C.ink2}>
        before captain
      </T>

      {/* Row 2: At bedtime */}
      <Lift dy={1.5} blur={1.5} opacity={0.12}>
        <rect x={14} y={194} width={154} height={50} rx={8} fill={C.paper} stroke="#FCA5A5" strokeWidth={1.2} />
      </Lift>
      <g>
        <rect x={18} y={222} width={32} height={11} rx={2} fill={C.wood} stroke={C.woodDark} strokeWidth={1} />
        <rect x={20} y={216} width={9} height={6} rx={2} fill="#E0F2FE" stroke={C.ink2} strokeWidth={0.8} />
        <path d="M 29 218 H 48 V 225 H 29 Z" fill="#EF4444" />
        <circle cx={26} cy={216} r={4.5} fill="#E3A774" />
        <StripedCapIcon x={26} y={211} s={0.18} />
      </g>
      <T x={56} y={214} size={13} weight={700} color={C.ink}>
        ঘুমের সময়ও না
      </T>
      <T x={56} y={233} size={13} color={C.ink2}>
        at bedtime
      </T>

      {/* Right: Good */}
      <Panel x={186} y={118} w={166} h={134} tone="#ECFDF5" />
      <rect x={186} y={118} width={166} height={134} rx={12} fill="none" stroke={C.support} strokeWidth={1.6} />
      <Chip x={269} y={118} color={C.support} bg="#ECFDF5" border={C.support} size={13} weight={700}>
        Good · ভালো দিক
      </Chip>

      {/* Row 1: Cannot lose (safe against gusts) */}
      <Lift dy={1.5} blur={1.5} opacity={0.12}>
        <rect x={192} y={136} width={154} height={50} rx={8} fill={C.paper} stroke="#6EE7B7" strokeWidth={1.2} />
      </Lift>
      <g>
        <circle cx={212} cy={161} r={14} fill="#EFF6FF" stroke={C.support} strokeWidth={1.6} />
        <StripedCapIcon x={212} y={160} s={0.34} />
        <path d="M 197 151 Q 204 147 210 151" fill="none" stroke={C.air} strokeWidth={1.6} strokeLinecap="round" />
      </g>
      <T x={232} y={156} size={13} weight={700} color={C.ink}>
        হারাবে না কখনো
      </T>
      <T x={232} y={175} size={13} color={C.ink2}>
        cannot lose it
      </T>

      {/* Row 2: Cannot be stolen (thief hand blocked) */}
      <Lift dy={1.5} blur={1.5} opacity={0.12}>
        <rect x={192} y={194} width={154} height={50} rx={8} fill={C.paper} stroke="#6EE7B7" strokeWidth={1.2} />
      </Lift>
      <g>
        <circle cx={212} cy={219} r={14} fill="#ECFDF5" stroke={C.support} strokeWidth={1.6} />
        <StripedCapIcon x={210} y={217} s={0.28} />
        <path d="M 218 225 L 224 221" stroke="#E3A774" strokeWidth={2.5} strokeLinecap="round" />
        <path d="M 219 218 L 225 224 M 225 218 L 219 224" stroke={C.friction} strokeWidth={1.8} strokeLinecap="round" />
      </g>
      <T x={232} y={214} size={13} weight={700} color={C.ink}>
        চুরিও হবে না
      </T>
      <T x={232} y={233} size={13} color={C.ink2}>
        not stolen
      </T>

      {/* Key idea chip */}
      <Chip x={180} y={278} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700}>
        একই শর্ত: অসুবিধা ও সুরক্ষা দুটোই
      </Chip>
    </Figure>
  );
}
