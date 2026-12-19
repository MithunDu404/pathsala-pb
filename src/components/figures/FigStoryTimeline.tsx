import type { ReactNode } from 'react';
import { Chip, Lift, Panel } from './art';
import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';

const STAGES = ['Part 1', 'Part 2', 'Part 3'];
const CAPTIONS = [
  'Part 1: মায়ের বারণ, লাঙলের সামনে ছোট্ট কচ্ছপ বাঁচানো এবং পরি-মানুষের জনের মনের ইচ্ছা বোঝা।',
  'Part 2: শর্তসমেত হাওয়া-টুপি পাওয়া, প্রথম সমুদ্রযাত্রা, চার দিকের হাওয়া ডাকা ও ডাঙার জন্য মন কেমন।',
  'Part 3: স্বপ্নে টুপি মোচড়ে প্রবল ঝড়, টুপি খুলে ফেরা, পাথরের নিচে টুপি রাখা ও Captain Turtle নাম।',
];

function EventIcon({ id }: { id: string }) {
  switch (id) {
    case 'p1-1':
      return (
        <g>
          <rect x={8} y={14} width={18} height={14} fill="#D6C7B2" stroke={C.ink2} strokeWidth={1} />
          <polygon points="5,15 17,5 29,15" fill="#DC2626" stroke={C.ink} strokeWidth={1} />
          <rect x={15} y={20} width={5} height={8} fill={C.woodDark} />
        </g>
      );
    case 'p1-2':
      return (
        <g>
          <ellipse cx={17} cy={25} rx={12} ry={5} fill="#9C7A4F" />
          <path d="M 5 12 L 13 22 L 25 22" fill="none" stroke="#6B4423" strokeWidth={2} strokeLinecap="round" />
          <ellipse cx={21} cy={19} rx={6} ry={4} fill="#15803D" stroke={C.ink} strokeWidth={0.9} />
          <circle cx={28} cy={18} r={2} fill="#22C55E" />
        </g>
      );
    case 'p1-3':
      return (
        <g>
          <path d="M 5 26 Q 17 31 29 26 Q 27 20 17 21 Q 7 21 5 26 Z" fill="#EA580C" />
          <circle cx={17} cy={9} r={3.5} fill="#BEF264" stroke="#15803D" strokeWidth={0.9} />
          <path d="M 13 13 L 21 13 L 20 21 L 14 21 Z" fill="#16A34A" />
        </g>
      );
    case 'p1-4':
      return (
        <g>
          <circle cx={11} cy={21} r={6} fill="#E3A774" stroke={C.ink} strokeWidth={1} />
          <path d="M 9 23 Q 11 25 13 23" fill="none" stroke={C.ink} strokeWidth={1} />
          <path d="M 17 14 L 29 14 L 27 18 L 19 18 Z" fill="#1F2937" />
          <polygon points="23,5 29,13 23,13" fill="#FACC15" stroke="#B45309" strokeWidth={0.8} />
        </g>
      );
    case 'p2-1':
      return (
        <g>
          <path d="M 6 22 Q 7 10 17 10 Q 27 10 28 22 Z" fill="#15803D" stroke={C.ink} strokeWidth={1.1} />
          <path d="M 12 11 V 22 M 17 10 V 22 M 22 11 V 22" stroke={C.paper} strokeWidth={2} />
          <path d="M 5 22 Q 17 20 31 23" fill="none" stroke="#374151" strokeWidth={2.4} />
        </g>
      );
    case 'p2-2':
      return (
        <g>
          <path d="M 5 21 L 29 21 L 26 26 L 8 26 Z" fill="#1F2937" />
          <line x1={17} y1={6} x2={17} y2={21} stroke="#78350F" strokeWidth={1.8} />
          <polygon points="17,7 28,18 17,18" fill="#FACC15" stroke="#B45309" strokeWidth={0.9} />
          <path d="M 3 27 Q 10 23 17 27 T 31 27" fill="none" stroke={C.air} strokeWidth={2} />
        </g>
      );
    case 'p2-3':
      return (
        <g>
          <circle cx={17} cy={17} r={10} fill="#EFF6FF" stroke={C.push} strokeWidth={1.3} />
          <path d="M 17 4 V 11 M 17 23 V 30 M 4 17 H 11 M 23 17 H 30" stroke={C.push} strokeWidth={2} strokeLinecap="round" />
          <circle cx={17} cy={17} r={3.5} fill="#15803D" />
        </g>
      );
    case 'p2-4':
      return (
        <g>
          <path d="M 3 22 Q 10 16 17 22 T 31 22 L 31 30 L 3 30 Z" fill={C.air} />
          <path d="M 5 18 Q 11 13 17 18 T 29 18" fill="none" stroke={C.push} strokeWidth={1.8} />
          <circle cx={26} cy={10} r={4} fill="#F59E0B" />
        </g>
      );
    case 'p3-1':
      return (
        <g>
          <g transform="rotate(-15 17 19)">
            <path d="M 7 19 L 27 19 L 24 24 L 10 24 Z" fill="#1F2937" />
            <line x1={17} y1={7} x2={17} y2={19} stroke="#78350F" strokeWidth={1.6} />
            <polygon points="17,8 27,15 21,16 25,18 17,17" fill="#FACC15" />
          </g>
          <path d="M 4 27 Q 11 22 17 27 T 30 27" fill="none" stroke={C.push} strokeWidth={2} />
        </g>
      );
    case 'p3-2':
      return (
        <g>
          <path d="M 3 21 Q 10 16 17 21 T 31 21 L 31 30 L 3 30 Z" fill={C.waterDeep} />
          <path d="M 10 14 Q 11 7 17 7 Q 23 7 24 14 Z" fill="#15803D" stroke={C.ink} strokeWidth={1} />
          <path d="M 14 8 V 14 M 20 8 V 14" stroke={C.paper} strokeWidth={1.6} />
        </g>
      );
    case 'p3-3':
      return (
        <g>
          <rect x={3} y={22} width={28} height={8} rx={2} fill="#E0F2FE" stroke="#93C5FD" strokeWidth={1} />
          <ellipse cx={17} cy={18} rx={9} ry={6} fill="#64748B" stroke={C.ink2} strokeWidth={1} />
          <path d="M 11 23 H 23" stroke="#15803D" strokeWidth={3} strokeLinecap="round" />
          <circle cx={9} cy={9} r={1.5} fill="#93C5FD" />
          <circle cx={24} cy={11} r={1.5} fill="#93C5FD" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M 2 22 L 17 22 L 15 26 L 4 26 Z" fill="#8A6A33" />
          <polygon points="10,9 17,20 10,20" fill="#FACC15" stroke="#B45309" strokeWidth={0.9} />
          <path d="M 1 28 Q 6 25 11 28 T 19 28" fill="none" stroke={C.air} strokeWidth={1.6} />
          <path d="M 20 27 H 32" stroke="#6FAF5A" strokeWidth={2.5} strokeLinecap="round" />
          <ellipse cx={26} cy={22} rx={5.5} ry={3.8} fill="#15803D" stroke={C.ink} strokeWidth={0.9} />
          <circle cx={31.5} cy={21} r={1.8} fill="#22C55E" />
        </g>
      );
  }
}

interface CardSpec {
  id: string;
  bn: string;
  en: string;
  highlight?: boolean;
}

interface PartSpec {
  part: 0 | 1 | 2;
  label: string;
  title: string;
  tone: string;
  color: string;
  cards: CardSpec[];
}

const PARTS: PartSpec[] = [
  {
    part: 0,
    label: 'Part 1',
    title: 'Part 1 · খামার ও পরি',
    tone: '#FAF6EE',
    color: C.woodDark,
    cards: [
      { id: 'p1-1', bn: 'মায়ের বারণ', en: "farmer's son" },
      { id: 'p1-2', bn: 'কচ্ছপ বাঁচায়', en: 'plough · turtle' },
      { id: 'p1-3', bn: 'সবুজ পরি', en: 'fairy man' },
      { id: 'p1-4', bn: 'ইচ্ছা বোঝে', en: 'wish to sail', highlight: true },
    ],
  },
  {
    part: 1,
    label: 'Part 2',
    title: 'Part 2 · হাওয়া-টুপি ও সমুদ্র',
    tone: '#EFF6FF',
    color: C.push,
    cards: [
      { id: 'p2-1', bn: 'হাওয়া-টুপি', en: 'wind cap · warning', highlight: true },
      { id: 'p2-2', bn: 'প্রথম যাত্রা', en: 'sea voyage' },
      { id: 'p2-3', bn: '4 দিকের হাওয়া', en: 'summon winds' },
      { id: 'p2-4', bn: 'ডাঙার টান', en: 'year and a day' },
    ],
  },
  {
    part: 2,
    label: 'Part 3',
    title: 'Part 3 · ঝড় ও Captain Turtle',
    tone: '#ECFDF5',
    color: C.support,
    cards: [
      { id: 'p3-1', bn: 'স্বপ্নে ঝড়', en: 'squall · storm' },
      { id: 'p3-2', bn: 'জলে খোলে টুপি', en: 'under the waves' },
      { id: 'p3-3', bn: 'পাথরের নিচে', en: 'under a stone' },
      { id: 'p3-4', bn: 'জলে-ডাঙায়', en: 'Captain Turtle', highlight: true },
    ],
  },
];

const KEY_CHIPS = [
  'দয়া থেকেই পরির সাথে দেখা',
  'হাওয়া-টুপি দিলেও শর্তে আটকা',
  'টুপি ফিরিয়ে জলে-ডাঙায় সফল',
];

export default function FigStoryTimeline() {
  const { stage, setStage } = useStages(3);
  return <StoryTimeline stage={stage} controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />} />;
}

/** The story up to one part: earlier parts faded, active part bright, later parts locked with only their Part label. */
export function StoryTimeline({ stage, controls }: { stage: number; controls?: ReactNode }) {
  const panelH = 128;
  const lockedH = 34;
  const gapY = 16;

  let cursorY = 16;
  const slots = PARTS.map((p) => {
    const h = p.part <= stage ? panelH : lockedH;
    const y = cursorY;
    cursorY += h + gapY;
    return { ...p, y, h };
  });

  const chipY = cursorY + 12;
  const viewBox = `0 0 360 ${chipY + 22}`;

  return (
    <Figure
      label="The Wind Cap গল্পের ঘটনাক্রম — Part 1, Part 2 ও Part 3"
      caption={CAPTIONS[stage]}
      viewBox={viewBox}
      controls={controls}
    >
      {slots.map((slot, sIdx) => {
        const isCurrent = slot.part === stage;
        const isPast = slot.part < stage;
        const isFuture = slot.part > stage;

        if (isFuture) {
          return (
            <g key={slot.label}>
              <rect x={10} y={slot.y} width={340} height={slot.h} rx={10} fill="#EAE5D9" stroke="#C8C1B2" strokeWidth={1.3} strokeDasharray="5 4" />
              <T x={180} y={slot.y + 22} anchor="middle" size={13.5} weight={600} color={C.muted}>
                {slot.label}
              </T>
            </g>
          );
        }

        const cardW = 154;
        const cardH = 44;
        const colGap = 18;
        const rowGap = 12;
        const x0 = 17;
        const y0 = slot.y + 18;

        return (
          <g key={slot.label}>
            {sIdx > 0 && <Arrow x1={298} y1={slot.y - gapY} x2={298} y2={slot.y - 1} color={isCurrent ? C.push : C.muted} width={2.8} />}
            <g opacity={isPast ? 0.45 : 1}>
              <Panel x={8} y={slot.y} w={344} h={slot.h} tone={slot.tone} />
              <rect x={8} y={slot.y} width={344} height={slot.h} rx={12} fill="none" stroke={isCurrent ? slot.color : '#C8C1B2'} strokeWidth={isCurrent ? 1.6 : 1.1} />
              <Chip x={20} y={slot.y} anchor="start" color={isCurrent ? slot.color : C.muted} bg={slot.tone} border={isCurrent ? slot.color : '#C8C1B2'} size={13} weight={700}>
                {slot.title}
              </Chip>

              {/* Row arrows: 1->2 and 3->4, plus wrap 2->3 */}
              <Arrow x1={x0 + cardW} y1={y0 + cardH / 2} x2={x0 + cardW + colGap - 1} y2={y0 + cardH / 2} color={isCurrent ? C.push : C.muted} width={2.5} />
              <Arrow x1={x0 + cardW} y1={y0 + cardH + rowGap + cardH / 2} x2={x0 + cardW + colGap - 1} y2={y0 + cardH + rowGap + cardH / 2} color={isCurrent ? C.push : C.muted} width={2.5} />
              <path
                d={`M ${x0 + cardW + colGap + cardW / 2} ${y0 + cardH} V ${y0 + cardH + rowGap / 2} H ${x0 + cardW / 2} V ${y0 + cardH + rowGap - 3}`}
                fill="none"
                stroke={isCurrent ? C.push : C.muted}
                strokeWidth={1.6}
                strokeDasharray="3 2"
              />
              <polygon
                points={`${x0 + cardW / 2},${y0 + cardH + rowGap} ${x0 + cardW / 2 - 3.5},${y0 + cardH + rowGap - 5} ${x0 + cardW / 2 + 3.5},${y0 + cardH + rowGap - 5}`}
                fill={isCurrent ? C.push : C.muted}
              />

              {slot.cards.map((c, idx) => {
                const col = idx % 2;
                const row = Math.floor(idx / 2);
                const cx = x0 + col * (cardW + colGap);
                const cy = y0 + row * (cardH + rowGap);
                const hi = isCurrent && c.highlight;

                return (
                  <g key={c.id}>
                    <Lift dy={1.2} blur={1.2} opacity={isCurrent ? 0.12 : 0.05}>
                      <rect
                        x={cx}
                        y={cy}
                        width={cardW}
                        height={cardH}
                        rx={8}
                        fill={hi ? '#FEF3C7' : C.paper}
                        stroke={hi ? C.highlight : isCurrent ? slot.color : '#C8C1B2'}
                        strokeWidth={hi ? 1.6 : 1.1}
                      />
                    </Lift>
                    <rect x={cx + 5} y={cy + 5} width={34} height={34} rx={6} fill={slot.tone} />
                    <g transform={`translate(${cx + 5} ${cy + 5})`}>
                      <EventIcon id={c.id} />
                    </g>
                    <T x={cx + 44} y={cy + 18} size={13} weight={700} color={C.ink}>
                      {c.bn}
                    </T>
                    <T x={cx + 44} y={cy + 36} size={13} color={C.ink2}>
                      {c.en}
                    </T>
                  </g>
                );
              })}
            </g>
          </g>
        );
      })}

      <Chip x={180} y={chipY} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700}>
        {KEY_CHIPS[stage]}
      </Chip>
    </Figure>
  );
}
