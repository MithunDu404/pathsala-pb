import { Chip, Lift, Panel, Person } from './art';
import { C, Figure, T } from './kit';

function CharacterPortrait({ id }: { id: 'jon' | 'mother' | 'fairy' | 'captain' }) {
  if (id === 'jon') {
    return (
      <g>
        <Person x={-2} y={0} h={35} facing={1} pose="stand" shirt="#B99C73" pants="#334155" hair="#5C3A21" />
        <path d="M -6 -32 Q -2 -38 3 -32 Z" fill="#15803D" stroke={C.ink} strokeWidth={0.9} />
        <path d="M -3 -35 V -32 M 0 -35 V -32" stroke={C.paper} strokeWidth={1.2} />
        <path d="M -7 -32 Q 0 -33 6 -31" fill="none" stroke="#374151" strokeWidth={1.6} />
        {/* Tiny green turtle */}
        <ellipse cx={10} cy={-13} rx={4.8} ry={3} fill="#15803D" stroke={C.ink} strokeWidth={0.8} />
        <circle cx={15} cy={-14} r={1.6} fill="#22C55E" />
      </g>
    );
  }
  if (id === 'mother') {
    return (
      <g>
        <Person x={0} y={0} h={35} facing={1} pose="hold" shirt="#475569" pants="#334155" hair="#5C3A21" />
        <path d="M -6 -1 L -3 -14 L 3 -14 L 6 -1 Z" fill="#475569" />
        <path d="M -3 -12 L 3 -12 L 4 -3 L -4 -3 Z" fill="#FFFEFA" />
        <path d="M -4 -32 Q 0 -38 4 -32" fill="none" stroke="#E7DFD1" strokeWidth={2.6} />
      </g>
    );
  }
  if (id === 'fairy') {
    return (
      <g>
        {/* Warm orange palm under tiny green fairy (book p.7) */}
        <path d="M -13 -3 Q 0 2 14 -3 Q 11 -9 0 -8 Q -10 -8 -13 -3 Z" fill="#EA580C" />
        <Person x={0} y={-7} h={29} facing={1} pose="hold" shirt="#16A34A" pants="#A3E635" skin="#BEF264" hair="#15803D" />
      </g>
    );
  }
  return (
    <g>
      <Person x={0} y={0} h={35} facing={-1} pose="stand" shirt="#1E293B" pants="#0F172A" hair="#94A3B8" />
      {/* Grey beard & captain cap */}
      <path d="M -4 -28 Q -1 -24 2 -28" fill="#CBD5E1" />
      <path d="M -5 -33 Q 0 -38 5 -33 Z" fill="#0F172A" />
      <path d="M -9 -33 L 5 -33" stroke="#0F172A" strokeWidth={1.8} />
    </g>
  );
}

const CARDS: {
  id: 'jon' | 'mother' | 'fairy' | 'captain';
  name: string;
  trait: string;
  tone: string;
  stroke: string;
  lines: string[];
}[] = [
  {
    id: 'jon',
    name: 'Jon',
    trait: 'বাধ্য ও দয়ালু',
    tone: '#ECFDF5',
    stroke: C.support,
    lines: ['"had always obeyed', 'his mother"', 'saved the tiny turtle'],
  },
  {
    id: 'mother',
    name: 'Mother',
    trait: 'সতর্ক',
    tone: '#FEF3C7',
    stroke: C.highlight,
    lines: ['"You\'re a farmer\'s son"', '"No good will come', 'of the wind cap"'],
  },
  {
    id: 'fairy',
    name: 'The fairy man',
    trait: 'কৃতজ্ঞ',
    tone: '#EFF6FF',
    stroke: C.push,
    lines: ['"thank you for', 'your kindness"', 'grants heart\'s desire'],
  },
  {
    id: 'captain',
    name: 'The captain',
    trait: 'স্বার্থপর ও রাগী',
    tone: '#FEF2F2',
    stroke: C.friction,
    lines: ['never let Jon ashore', '"flung him out', 'to the sea"'],
  },
];

export default function FigCharacters() {
  const cardW = 166;
  const cardH = 148;
  const gapX = 12;
  const gapY = 12;

  return (
    <Figure
      label="গল্পের চার প্রধান চরিত্র — জন, মা, পরি-মানুষ ও ক্যাপ্টেনের স্বভাব ও গল্পের প্রমাণ"
      caption="গল্পের কথাবার্তা ও কাজ থেকেই Jon, মা, পরি-মানুষ ও ক্যাপ্টেনের চরিত্র চেনা যায়।"
      viewBox="0 0 360 364"
    >
      {CARDS.map((c, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 8 + col * (cardW + gapX);
        const y = 8 + row * (cardH + gapY);

        return (
          <g key={c.name}>
            <Panel x={x} y={y} w={cardW} h={cardH} tone={C.paper} />
            <rect x={x} y={y} width={cardW} height={cardH} rx={12} fill="none" stroke={c.stroke} strokeWidth={1.6} />
            <path d={`M ${x} ${y + 12} Q ${x} ${y} ${x + 12} ${y} H ${x + cardW - 12} Q ${x + cardW} ${y} ${x + cardW} ${y + 12} V ${y + 56} H ${x} Z`} fill={c.tone} />
            <line x1={x} y1={y + 56} x2={x + cardW} y2={y + 56} stroke={c.stroke} strokeWidth={1} opacity={0.45} />

            {/* Portrait medallion */}
            <Lift dy={1} blur={1.2} opacity={0.14}>
              <circle cx={x + 28} cy={y + 28} r={22} fill={C.paper} stroke={c.stroke} strokeWidth={1.3} />
            </Lift>
            <g transform={`translate(${x + 28} ${y + 46})`}>
              <CharacterPortrait id={c.id} />
            </g>

            {/* Name + trait */}
            <T x={x + 109} y={y + 22} anchor="middle" size={14} weight={700} color={C.ink}>
              {c.name}
            </T>
            <Chip x={x + 109} y={y + 41} color={c.stroke} bg={C.paper} border={c.stroke} size={13} weight={700}>
              {c.trait}
            </Chip>

            {/* Exact quotes */}
            {c.lines.map((line, li) => (
              <T key={line} x={x + cardW / 2} y={y + 80 + li * 22} anchor="middle" size={13} color={C.ink2}>
                {line}
              </T>
            ))}
          </g>
        );
      })}

      <Chip x={180} y={342} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700}>
        কথা ও কাজেই 4 চরিত্রের স্বভাব স্পষ্ট
      </Chip>
    </Figure>
  );
}
