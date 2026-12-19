import { Chip, Lift, Panel, Person } from './art';
import { Arrow, C, Figure, T } from './kit';

export default function FigTensePast() {
  const startX = 44;
  const pastPtX = 186;
  const nowX = 286;
  const axisY = 104;

  return (
    <Figure
      label="Past Perfect Continuous Tense — অতীতের একটি সময়ের আগে শুরু হয়ে সেই পর্যন্ত চলছিল"
      caption="অতীতের একটি মুহূর্তের আগে কাজ শুরু হয়ে সেই সময় পর্যন্ত চলছিল বোঝাতে Past Perfect Continuous Tense হয়।"
      viewBox="0 0 360 282"
    >
      {/* Colour-coded formula bar */}
      <Chip x={94} y={24} color={C.weight} bg="#F3E8FF" border={C.weight} size={13.5} weight={700}>
        had
      </Chip>
      <T x={130} y={29} anchor="middle" size={14} weight={700} color={C.ink2}>+</T>
      <Chip x={164} y={24} color={C.support} bg="#ECFDF5" border={C.support} size={13.5} weight={700}>
        been
      </Chip>
      <T x={199} y={29} anchor="middle" size={14} weight={700} color={C.ink2}>+</T>
      <Chip x={256} y={24} color={C.push} bg="#DBEAFE" border={C.push} size={13.5} weight={700}>
        verb-ing
      </Chip>

      {/* Action bar stopping at a past moment before NOW */}
      <T x={(startX + pastPtX) / 2} y={60} anchor="middle" size={13} weight={700} color={C.push}>
        সেই মুহূর্ত পর্যন্ত চলছিল
      </T>
      <rect x={startX} y={68} width={pastPtX - startX} height={22} rx={5} fill="#DBEAFE" stroke={C.push} strokeWidth={2} />
      <circle cx={pastPtX} cy={79} r={4.5} fill={C.highlight} />

      {/* Past point guide */}
      <line x1={pastPtX} y1={60} x2={pastPtX} y2={112} stroke={C.highlight} strokeWidth={2.2} strokeDasharray="4 3" />

      {/* Real timeline: Past — NOW — Future */}
      <Arrow x1={16} y1={axisY} x2={346} y2={axisY} color={C.ink2} width={2.5} />
      <circle cx={startX} cy={axisY} r={4} fill={C.push} />
      <circle cx={pastPtX} cy={axisY} r={4.5} fill={C.highlight} />
      <line x1={nowX} y1={axisY - 6} x2={nowX} y2={axisY + 6} stroke={C.ink} strokeWidth={2} />

      <T x={18} y={128} anchor="start" size={13} color={C.ink2}>
        Past (অতীত)
      </T>
      <T x={pastPtX} y={128} anchor="middle" size={13} weight={700} color={C.highlight}>
        অতীতের বিন্দু
      </T>
      <T x={pastPtX} y={145} anchor="middle" size={13} color={C.ink2}>
        (কচ্ছপ দেখা)
      </T>
      <T x={nowX} y={128} anchor="middle" size={13} weight={700} color={C.ink}>
        NOW
      </T>
      <T x={nowX} y={145} anchor="middle" size={13} color={C.ink2}>
        (এখন)
      </T>
      <T x={346} y={128} anchor="end" size={13} color={C.ink2}>
        Future
      </T>

      {/* Page example card with mini plough + turtle */}
      <Lift dy={2} blur={2} opacity={0.14}>
        <Panel x={10} y={158} w={340} h={72} tone={C.paper} />
      </Lift>
      <rect x={16} y={165} width={54} height={58} rx={8} fill="#FAF4E8" stroke="#D9D2C3" strokeWidth={1.2} />
      <g transform="translate(18 170)">
        <ellipse cx={25} cy={43} rx={20} ry={6} fill="#9C7A4F" />
        <Person x={9} y={40} h={28} facing={1} pose="walk" shirt="#B99C73" pants="#334155" hair="#5C3A21" />
        <path d="M 14 21 L 20 36 L 34 36 M 20 36 L 17 42 L 29 40" fill="none" stroke="#6B4423" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={39} cy={38} rx={5.5} ry={3.5} fill="#15803D" stroke={C.ink} strokeWidth={0.9} />
        <circle cx={45} cy={37} r={1.8} fill="#22C55E" />
      </g>

      <T x={78} y={182} size={13} weight={600} color={C.ink}>
        One day he <tspan fill={C.weight} fontWeight={700}>had</tspan>{' '}
        <tspan fill={C.support} fontWeight={700}>been</tspan>{' '}
        <tspan fill={C.push} fontWeight={700}>walking</tspan>
      </T>
      <T x={78} y={202} size={13} weight={600} color={C.ink}>
        behind the plough.
      </T>
      <T x={78} y={221} size={13} color={C.ink2}>
        কচ্ছপ দেখার আগে থেকেই হাঁটছিল
      </T>

      <Chip x={180} y={256} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700}>
        অতীতে শুরু → অতীতের এক বিন্দু পর্যন্ত
      </Chip>
    </Figure>
  );
}
