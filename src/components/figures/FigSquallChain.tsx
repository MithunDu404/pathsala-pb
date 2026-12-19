import { Badge, Chip, Lift } from './art';
import { Arrow, C, Figure, T } from './kit';

function StepIcon({ idx }: { idx: number }) {
  if (idx === 0) {
    return (
      <g>
        <circle cx={19} cy={17} r={12} fill="#FEF3C7" stroke={C.highlight} strokeWidth={1.2} />
        <line x1={19} y1={5} x2={19} y2={29} stroke={C.highlight} strokeWidth={0.9} opacity={0.5} />
        <line x1={7} y1={17} x2={31} y2={17} stroke={C.highlight} strokeWidth={0.9} opacity={0.5} />
        <circle cx={13} cy={12} r={3} fill="#F59E0B" />
        <path d="M 22 14 Q 27 10 27 15 Q 23 18 22 14 Z" fill="#16A34A" />
        <path d="M 11 22 H 17 M 14 19 V 25" stroke="#0284C7" strokeWidth={1.4} />
        <circle cx={24} cy={22} r={2.2} fill="#EA580C" />
      </g>
    );
  }
  if (idx === 1) {
    return (
      <g>
        <rect x={4} y={20} width={30} height={8} rx={2} fill={C.wood} />
        <rect x={6} y={15} width={7} height={5} rx={1.5} fill="#E0F2FE" stroke={C.ink2} strokeWidth={0.7} />
        <path d="M 13 18 H 31 V 24 H 13 Z" fill="#EF4444" />
        <circle cx={10} cy={14} r={4} fill="#E3A774" />
        <path d="M 6 11 Q 10 5 14 11 Z" fill="#15803D" />
        <path d="M 17 8 A 7 7 0 0 1 28 11" fill="none" stroke={C.push} strokeWidth={1.6} />
        <polygon points="29,13 25,9 30,8" fill={C.push} />
      </g>
    );
  }
  if (idx === 2) {
    return (
      <g>
        <path d="M 10 21 Q 11 10 19 10 Q 27 10 28 21 Z" fill="#15803D" stroke={C.ink} strokeWidth={1.1} />
        <path d="M 15 11 V 21 M 19 10 V 21 M 23 11 V 21" stroke={C.paper} strokeWidth={1.8} />
        <path d="M 9 21 Q 19 19 32 22" fill="none" stroke="#374151" strokeWidth={2.2} />
        <path d="M 8 10 A 12 12 0 0 1 30 10" fill="none" stroke={C.highlight} strokeWidth={1.8} />
        <polygon points="31,12 26,8 32,7" fill={C.highlight} />
      </g>
    );
  }
  if (idx === 3) {
    return (
      <g>
        <rect x={2} y={2} width={34} height={30} rx={4} fill="#DBEAFE" />
        <path d="M 7 11 Q 19 7 25 14 Q 28 18 21 19 Q 16 19 18 15" fill="none" stroke={C.air} strokeWidth={2.2} strokeLinecap="round" />
        <path d="M 14 25 L 26 25 L 24 29 L 16 29 Z" fill="#1F2937" />
        <polygon points="20,17 26,24 20,24" fill="#FACC15" />
      </g>
    );
  }
  if (idx === 4) {
    return (
      <g>
        <line x1={19} y1={4} x2={19} y2={29} stroke="#78350F" strokeWidth={2.2} />
        <line x1={11} y1={13} x2={26} y2={18} stroke="#78350F" strokeWidth={2} />
        <polygon points="19,7 31,18 24,18 28,24 19,21" fill="#FACC15" stroke="#B45309" strokeWidth={1} />
        <path d="M 6 28 Q 13 24 20 28 T 32 28" fill="none" stroke={C.friction} strokeWidth={1.8} />
      </g>
    );
  }
  if (idx === 5) {
    return (
      <g>
        <path d="M 11 22 Q 12 11 19 11 Q 26 11 27 22 Z" fill="#15803D" stroke={C.ink} strokeWidth={1.1} />
        <path d="M 16 12 V 22 M 22 12 V 22" stroke={C.paper} strokeWidth={1.8} />
        <path d="M 3 18 L 10 17 M 35 18 L 28 17" stroke="#E3A774" strokeWidth={3} strokeLinecap="round" />
        <path d="M 12 8 A 9 9 0 0 1 26 8" fill="none" stroke={C.friction} strokeWidth={1.6} />
        <polygon points="27,10 23,7 28,6" fill={C.friction} />
      </g>
    );
  }
  return (
    <g>
      <rect x={2} y={2} width={34} height={30} rx={4} fill="#1E3A8A" />
      <g transform="rotate(-16 19 20)">
        <path d="M 8 20 L 30 20 L 27 25 L 11 25 Z" fill="#111827" />
        <path d="M 9 20 L 29 20 L 28 21.5 L 10 21.5 Z" fill="#DC2626" />
        <line x1={19} y1={7} x2={19} y2={20} stroke="#78350F" strokeWidth={1.8} />
        <polygon points="19,8 29,15 23,16 27,18 19,17" fill="#FACC15" />
      </g>
      <path d="M 3 27 Q 11 21 19 27 T 35 27" fill="none" stroke="#93C5FD" strokeWidth={2.5} />
    </g>
  );
}

const STEPS = [
  { bn: 'স্বপ্নে ঋতু দ্রুত ঘোরে', en: 'seasons turned rapidly', fill: C.stage, stroke: C.ink2 },
  { bn: 'বিছানায় জন এপাশ-ওপাশ ঘোরে', en: 'so did Jon in his bed', fill: C.stage, stroke: C.ink2 },
  { bn: 'মাথার টুপি মোচড় খায়', en: 'cap twisted round and about', fill: '#FEF3C7', stroke: C.highlight },
  { bn: 'পরিষ্কার আকাশে হঠাৎ ঝড়', en: 'squall from the clear sky', fill: '#EFF6FF', stroke: C.air },
  { bn: 'জাহাজের পাল ছেঁড়ে, দণ্ড ভাঙে', en: 'tearing sails, snapping spars', fill: '#FEF2F2', stroke: C.friction },
  { bn: 'নাবিকরা টুপি টানে ও মোচড়ায়', en: 'pulled it and twisted it', fill: '#FEF3C7', stroke: C.highlight },
  { bn: 'সবচেয়ে প্রবল মহাঝড়!', en: 'storm, the mightiest', fill: '#FEE2E2', stroke: C.friction },
];

export default function FigSquallChain() {
  const boxH = 46;
  const gap = 12;
  const y0 = 8;

  return (
    <Figure
      label="স্বপ্নে টুপি মোচড়ানো থেকে শুরু করে সবচেয়ে বড়ো ঝড় তৈরি হওয়ার কারণ-ফলের ধারা"
      caption="স্বপ্নে জন এপাশ-ওপাশ ঘোরায় টুপি মোচড় খায়, আর নাবিকদের টানাটানিতে ছোটো ঝড় বিশাল ঝড়ে বদলে যায়।"
      viewBox="0 0 360 442"
    >
      {STEPS.map((s, i) => {
        const y = y0 + i * (boxH + gap);
        const isLast = i === STEPS.length - 1;
        return (
          <g key={s.en}>
            {i > 0 && <Arrow x1={180} y1={y - gap} x2={180} y2={y - 1} color={i >= 4 ? C.friction : C.push} width={3} />}
            <Lift dy={1.5} blur={1.5} opacity={0.12}>
              <rect x={10} y={y} width={340} height={boxH} rx={9} fill={s.fill} stroke={s.stroke} strokeWidth={isLast ? 2 : 1.5} />
            </Lift>
            <Badge x={26} y={y + boxH / 2} n={i + 1} color={s.stroke} r={12} />
            <rect x={44} y={y + 6} width={38} height={34} rx={6} fill={C.paper} stroke="#D9D2C3" strokeWidth={1} />
            <g transform={`translate(44 ${y + 6})`}>
              <StepIcon idx={i} />
            </g>
            <T x={92} y={y + 19} size={13} weight={700} color={C.ink}>
              {s.bn}
            </T>
            <T x={92} y={y + 37} size={13} color={C.ink2}>
              {s.en}
            </T>
          </g>
        );
      })}

      <Chip x={180} y={422} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700}>
        স্বপ্ন + টানাটানি → mightiest storm
      </Chip>
    </Figure>
  );
}
