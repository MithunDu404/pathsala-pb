import { Chip, Lift } from './art';
import { C, Figure, StageSteps, T, useStages } from './kit';

const STAGES = ['H সজ্জা', 'K সজ্জা', 'N সজ্জা'];
const CAPTIONS = [
  'H সজ্জায় প্রথমে 5টি কাঠি, পরে প্রতি ধাপে 3টি করে নীল কাঠি বাড়ছে (5, 8, 11) — তাই n-তম সজ্জায় 3n + 2টি কাঠি।',
  'K সজ্জায় প্রতিটি K গড়তে 4টি করে কাঠি লাগে (4, 8, 12) — তাই n-তম সজ্জায় 4nটি কাঠি।',
  'N সজ্জায় প্রথমে 3টি কাঠি, পরে প্রতি ধাপে 2টি করে নীল কাঠি বাড়ছে (3, 5, 7) — তাই n-তম সজ্জায় 2n + 1টি কাঠি।',
];

type Seg = [number, number, number, number, boolean?];

function Matchstick({ x1, y1, x2, y2, added, endPad = 4 }: { x1: number; y1: number; x2: number; y2: number; added?: boolean; endPad?: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const sx = x1 + ux * 4;
  const sy = y1 + uy * 4;
  const ex = x2 - ux * endPad;
  const ey = y2 - uy * endPad;
  const angle = (Math.atan2(uy, ux) * 180) / Math.PI;
  const edge = added ? '#1D4ED8' : '#9C6B3B';
  const body = added ? '#3B82F6' : '#E2B679';
  const shine = added ? '#93C5FD' : '#F6DFBA';

  return (
    <g>
      <line x1={sx} y1={sy + 1} x2={ex} y2={ey + 1} stroke="#1C1B18" strokeOpacity={0.14} strokeWidth={4.8} strokeLinecap="round" />
      <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={edge} strokeWidth={4.8} strokeLinecap="round" />
      <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={body} strokeWidth={3.4} strokeLinecap="round" />
      <line x1={sx} y1={sy - 0.5} x2={ex} y2={ey - 0.5} stroke={shine} strokeWidth={1.1} strokeLinecap="round" />
      <g transform={`translate(${ex} ${ey}) rotate(${angle})`}>
        <ellipse cx={0} cy={0} rx={3.6} ry={2.7} fill="#991B1B" />
        <ellipse cx={-0.3} cy={-0.2} rx={2.9} ry={2.1} fill={C.friction} />
        <circle cx={0.6} cy={-0.8} r={0.8} fill="#FCA5A5" />
      </g>
    </g>
  );
}

function DrawH({ x, y, n }: { x: number; y: number; n: number }) {
  const dx = 24;
  const dy = 26;
  const sticks: (Seg & { endPad?: number })[] = [];
  const vert: Seg[] = [
    [x, y + dy, x, y, false],
    [x, y + dy, x, y + 2 * dy, false],
  ];
  for (let i = 0; i < n; i++) {
    const added = i > 0;
    const vx = x + (i + 1) * dx;
    sticks.push([x + i * dx, y + dy, vx, y + dy, added]);
    vert.push([vx, y + dy, vx, y, added]);
    vert.push([vx, y + dy, vx, y + 2 * dy, added]);
  }
  return (
    <g>
      {sticks.map((s, i) => <Matchstick key={`h${i}`} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} added={s[4]} endPad={6} />)}
      {vert.map((s, i) => <Matchstick key={`v${i}`} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} added={s[4]} />)}
    </g>
  );
}

function DrawK({ x, y, n }: { x: number; y: number; n: number }) {
  const kw = 18;
  const gap = 8;
  const dy = 26;
  const sticks: Seg[] = [];
  for (let i = 0; i < n; i++) {
    const added = i > 0;
    const kx = x + i * (kw + gap);
    sticks.push([kx, y + dy, kx, y, added]);
    sticks.push([kx, y + dy, kx, y + 2 * dy, added]);
    sticks.push([kx, y + dy, kx + kw, y, added]);
    sticks.push([kx, y + dy, kx + kw, y + 2 * dy, added]);
  }
  return <g>{sticks.map((s, i) => <Matchstick key={i} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} added={s[4]} />)}</g>;
}

function DrawN({ x, y, n }: { x: number; y: number; n: number }) {
  const dx = 22;
  const h = 48;
  const sticks: Seg[] = [[x, y + h, x, y, false]];
  for (let i = 0; i < n; i++) {
    const added = i > 0;
    const vx = x + i * dx;
    sticks.push([vx, y, vx + dx, y + h, added]);
    sticks.push([vx + dx, y + h, vx + dx, y, added]);
  }
  return <g>{sticks.map((s, i) => <Matchstick key={i} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} added={s[4]} endPad={4.8} />)}</g>;
}

const COUNTS = [
  ['5টি', '5 + 3 = 8টি', '5 + 3 + 3 = 11টি'],
  ['4টি', '4 + 4 = 8টি', '4 + 4 + 4 = 12টি'],
  ['3টি', '3 + 2 = 5টি', '3 + 2 + 2 = 7টি'],
];
const RULES = [
  'H-এর n-তম সজ্জায় কাঠি = 3n + 2',
  'K-এর n-তম সজ্জায় কাঠি = 4n',
  'N-এর n-তম সজ্জায় কাঠি = 2n + 1',
];

const COLS = [
  { cx: 58, label: 'প্রথম (n=1)' },
  { cx: 162, label: 'দ্বিতীয় (n=2)' },
  { cx: 284, label: 'তৃতীয় (n=3)' },
];

export default function FigStickPatterns() {
  const { stage, setStage } = useStages(3);
  const counts = COUNTS[stage];

  return (
    <Figure
      label="সাদা কাগজের ওপর দেশলাই কাঠি দিয়ে H, K ও N সজ্জার প্যাটার্ন"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 222"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <Lift dy={3} blur={3} opacity={0.16}>
        <rect x={10} y={10} width={340} height={138} rx={8} fill={C.paper} stroke="#D9D2C3" strokeWidth={1.2} />
      </Lift>
      <circle cx={19} cy={19} r={2.3} fill="#CBD5E1" stroke="#94A3B8" strokeWidth={0.8} />
      <circle cx={341} cy={19} r={2.3} fill="#CBD5E1" stroke="#94A3B8" strokeWidth={0.8} />
      <line x1={104} y1={18} x2={104} y2={140} stroke="#E5E0D5" strokeWidth={1.2} strokeDasharray="4 3" />
      <line x1={220} y1={18} x2={220} y2={140} stroke="#E5E0D5" strokeWidth={1.2} strokeDasharray="4 3" />

      {COLS.map((col) => (
        <T key={col.label} x={col.cx} y={32} anchor="middle" size={13} weight={600} color={C.ink2}>
          {col.label}
        </T>
      ))}

      {stage === 0 && (
        <g>
          <DrawH x={COLS[0].cx - 12} y={44} n={1} />
          <DrawH x={COLS[1].cx - 24} y={44} n={2} />
          <DrawH x={COLS[2].cx - 36} y={44} n={3} />
        </g>
      )}
      {stage === 1 && (
        <g>
          <DrawK x={COLS[0].cx - 9} y={44} n={1} />
          <DrawK x={COLS[1].cx - 22} y={44} n={2} />
          <DrawK x={COLS[2].cx - 35} y={44} n={3} />
        </g>
      )}
      {stage === 2 && (
        <g>
          <DrawN x={COLS[0].cx - 11} y={46} n={1} />
          <DrawN x={COLS[1].cx - 22} y={46} n={2} />
          <DrawN x={COLS[2].cx - 33} y={46} n={3} />
        </g>
      )}

      {COLS.map((col, i) => (
        <T key={`c${i}`} x={col.cx} y={134} anchor="middle" size={13} weight={700} color={i === 0 ? C.ink : C.push}>
          {counts[i]}
        </T>
      ))}

      <Matchstick x1={48} y1={168} x2={72} y2={168} added />
      <T x={80} y={172} size={13} color={C.muted}>
        নীল কাঠি = পরের ধাপে নতুন যোগ হওয়া কাঠি
      </T>

      <Chip x={180} y={200} size={14.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={13}>
        {RULES[stage]}
      </Chip>
    </Figure>
  );
}
