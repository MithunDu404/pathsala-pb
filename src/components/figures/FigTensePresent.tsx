import { Chip, Lift, Panel } from './art';
import { Arrow, C, Figure, T } from './kit';

export default function FigTensePresent() {
  const startX = 64;
  const nowX = 216;
  const axisY = 104;

  return (
    <Figure
      label="Present Perfect Continuous Tense — অতীতে কাজ শুরু হয়ে এখনও চলছে"
      caption="যে কাজ অতীতে শুরু হয়ে এখনও (NOW) চলছে, তার জন্য Present Perfect Continuous Tense হয়।"
      viewBox="0 0 360 272"
    >
      {/* Colour-coded formula bar */}
      <Chip x={78} y={24} color={C.weight} bg="#F3E8FF" border={C.weight} size={13.5} weight={700}>
        has / have
      </Chip>
      <T x={135} y={29} anchor="middle" size={14} weight={700} color={C.ink2}>+</T>
      <Chip x={169} y={24} color={C.support} bg="#ECFDF5" border={C.support} size={13.5} weight={700}>
        been
      </Chip>
      <T x={204} y={29} anchor="middle" size={14} weight={700} color={C.ink2}>+</T>
      <Chip x={261} y={24} color={C.push} bg="#DBEAFE" border={C.push} size={13.5} weight={700}>
        verb-ing
      </Chip>

      {/* Action bar from past through NOW and continuing */}
      <T x={140} y={60} anchor="middle" size={13} weight={700} color={C.push}>
        অতীতে শুরু → এখনও চলছে
      </T>
      <rect x={startX} y={68} width={nowX - startX} height={22} rx={5} fill="#DBEAFE" stroke={C.push} strokeWidth={2} />
      <Arrow x1={nowX} y1={79} x2={278} y2={79} color={C.push} width={5} />

      {/* NOW marker */}
      <line x1={nowX} y1={60} x2={nowX} y2={112} stroke={C.highlight} strokeWidth={2.2} strokeDasharray="4 3" />

      {/* Timeline axis */}
      <Arrow x1={16} y1={axisY} x2={346} y2={axisY} color={C.ink2} width={2.5} />
      <circle cx={startX} cy={axisY} r={4} fill={C.push} />
      <circle cx={nowX} cy={axisY} r={4.5} fill={C.highlight} />

      <T x={18} y={128} anchor="start" size={13} color={C.ink2}>
        Past (অতীত)
      </T>
      <T x={nowX} y={128} anchor="middle" size={13} weight={700} color={C.highlight}>
        NOW (এখন)
      </T>
      <T x={344} y={128} anchor="end" size={13} color={C.ink2}>
        Future (ভবিষ্যৎ)
      </T>

      {/* Page example card with mini boat + wind */}
      <Lift dy={2} blur={2} opacity={0.14}>
        <Panel x={10} y={144} w={340} h={76} tone={C.paper} />
      </Lift>
      <rect x={16} y={152} width={54} height={60} rx={8} fill="#EFF6FF" stroke="#BFDBFE" strokeWidth={1.2} />
      <g transform="translate(18 156)">
        <path d="M 8 40 L 42 40 L 38 47 L 12 47 Z" fill="#1F2937" />
        <path d="M 9 40 L 41 40 L 40 42.5 L 10 42.5 Z" fill="#DC2626" />
        <line x1={25} y1={16} x2={25} y2={40} stroke="#78350F" strokeWidth={2} />
        <polygon points="25,18 41,35 25,35" fill="#FACC15" stroke="#B45309" strokeWidth={1} />
        <path d="M 6 49 Q 15 44 25 49 T 44 49" fill="none" stroke={C.air} strokeWidth={2} />
        <path d="M 6 14 Q 18 6 33 13 Q 40 18 33 23 Q 27 25 29 20" fill="none" stroke={C.push} strokeWidth={2} strokeLinecap="round" />
      </g>

      <T x={78} y={168} size={13} weight={600} color={C.ink}>
        The wind <tspan fill={C.weight} fontWeight={700}>has</tspan>{' '}
        <tspan fill={C.support} fontWeight={700}>been</tspan>{' '}
        <tspan fill={C.push} fontWeight={700}>whirling</tspan>
      </T>
      <T x={78} y={188} size={13} weight={600} color={C.ink}>
        about the boat, tearing the sails
      </T>
      <T x={78} y={208} size={13} weight={600} color={C.ink}>
        and snapping the spars.
      </T>

      <Chip x={180} y={248} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700}>
        অতীতে শুরু হয়ে এখনও চলতে থাকলে হয়
      </Chip>
    </Figure>
  );
}
