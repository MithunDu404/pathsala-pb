import { useId } from 'react';
import { Chip, Cloud, Grass, Lift, Panel, Person, Sky, Wood } from './art';
import { Arrow, C, Figure, Show, StageSteps, useStages } from './kit';

const STAGES = ['গতি শুরু', 'বেগ কমে', 'দিক বদল', 'আকার বদল'];
const CAPTIONS = [
  'স্থির ফুটবলে লাথি বা ধাক্কা দিলে সেটি চলতে শুরু করে।',
  'চলন্ত বলের গতির উলটো দিকে ধাক্কা দিলে বেগ কমে থেমে যায়।',
  'চলন্ত বলকে পাশ থেকে ধাক্কা দিলে তার গতির দিক বদলে যায়।',
  'দুই পাশ থেকে বল দিলে নরম বলের আকার বদলে চ্যাপ্টা হয়।',
];

function Football({ cx, cy, r, ghost = false }: { cx: number; cy: number; r: number; ghost?: boolean }) {
  const id = `fb${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (ghost) {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="#E5DEC9"
        fillOpacity={0.45}
        stroke={C.woodDark}
        strokeWidth={1.8}
        strokeDasharray="5 4"
      />
    );
  }
  return (
    <Lift dy={2} blur={2} opacity={0.2}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.7" stopColor="#EFE9D8" />
          <stop offset="1" stopColor="#C4B99F" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} stroke="#374151" strokeWidth={1.8} />
      <polygon
        points={`${cx},${cy - r * 0.34} ${cx + r * 0.32},${cy - r * 0.1} ${cx + r * 0.2},${cy + r * 0.28} ${cx - r * 0.2},${cy + r * 0.28} ${cx - r * 0.32},${cy - r * 0.1}`}
        fill="#334155"
      />
      <path
        d={`M ${cx} ${cy - r * 0.34} V ${cy - r * 0.92} M ${cx + r * 0.32} ${cy - r * 0.1} L ${cx + r * 0.88} ${cy - r * 0.28} M ${cx - r * 0.32} ${cy - r * 0.1} L ${cx - r * 0.88} ${cy - r * 0.28} M ${cx + r * 0.2} ${cy + r * 0.28} L ${cx + r * 0.56} ${cy + r * 0.78} M ${cx - r * 0.2} ${cy + r * 0.28} L ${cx - r * 0.56} ${cy + r * 0.78}`}
        stroke="#475569"
        strokeWidth={1.3}
        strokeLinecap="round"
      />
    </Lift>
  );
}

function HandPress({ x, y, dir }: { x: number; y: number; dir: 'down' | 'right' | 'left' }) {
  const id = `hp${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const rot = dir === 'down' ? 90 : dir === 'left' ? 180 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0BF93" />
          <stop offset="1" stopColor="#D79660" />
        </linearGradient>
      </defs>
      <path
        d="M -26 -10 H -2 Q 6 -10 8 -4 L 14 -4 Q 18 -4 18 0 Q 18 4 14 4 L 8 4 Q 6 12 -2 12 H -26 Z"
        fill={`url(#${id})`}
        stroke="#8C5B32"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <path d="M -2 -10 Q 2 -16 8 -14 Q 11 -11 7 -6" fill={`url(#${id})`} stroke="#8C5B32" strokeWidth={1.4} />
      <rect x={-32} y={-12} width={10} height={26} rx={3} fill="#3B82F6" stroke="#1E40AF" strokeWidth={1.3} />
    </g>
  );
}

export default function FigForceEffects() {
  const { stage, setStage } = useStages(4);
  const clayId = `clay${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const results = [
    'স্থির বস্তু বলের প্রভাবে চলতে শুরু করল',
    'উলটো ধাক্কায় বলের বেগ কমে থেমে গেল',
    'পাশের ধাক্কায় বলের গতির দিক বদলে গেল',
    'দুই পাশের বলে নরম বল চ্যাপ্টা হলো',
  ];

  return (
    <Figure
      label="বলের প্রভাবে বস্তুর গতি ও আকার বদলে যায়"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 236"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <Show show={stage === 0 || stage === 1}>
        <Sky x={8} y={10} w={344} h={154} />
        <Cloud x={72} y={36} s={0.75} />
        <Cloud x={262} y={32} s={0.65} />
        <Grass x={8} y={162} w={344} h={18} />
      </Show>

      <Show show={stage === 0}>
        <Person x={42} y={162} h={90} facing={1} pose="walk" shirt="#2563EB" />
        <Arrow x1={62} y1={144} x2={106} y2={144} color={C.push} />
        <Chip x={84} y={112} size={13} color={C.push} border={C.push} pad={7}>লাথি</Chip>
        <Football cx={130} cy={143} r={19} />
        <Arrow x1={154} y1={143} x2={256} y2={143} color={C.highlight} dashed />
        <Chip x={205} y={112} size={13} color={C.highlight} border={C.highlight} pad={7}>চলতে শুরু</Chip>
        <Football cx={280} cy={143} r={19} ghost />
      </Show>

      <Show show={stage === 1}>
        <Football cx={66} cy={143} r={19} ghost />
        <Arrow x1={90} y1={143} x2={148} y2={143} color={C.ink2} dashed />
        <Chip x={118} y={110} size={13} color={C.ink2} pad={6}>আগের গতি</Chip>
        <Football cx={172} cy={143} r={19} />
        <Arrow x1={264} y1={143} x2={196} y2={143} color={C.push} />
        <Chip x={232} y={110} size={13} color={C.push} border={C.push} pad={6}>উলটো ধাক্কা</Chip>
        <Person x={304} y={162} h={90} facing={-1} pose="walk" shirt="#059669" />
      </Show>

      <Show show={stage === 2}>
        <Panel x={12} y={14} w={336} h={168} tone="#E5F4EA">
          <line x1={180} y1={18} x2={180} y2={178} stroke="#FFFFFF" strokeWidth={2} strokeOpacity={0.7} />
          <circle cx={180} cy={112} r={26} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeOpacity={0.7} />

          <Arrow x1={28} y1={115} x2={134} y2={115} color={C.ink2} dashed />
          <Chip x={80} y={85} size={13} color={C.ink2} pad={6}>আগের পথ</Chip>
          <Football cx={158} cy={115} r={17} />

          <HandPress x={158} y={52} dir="down" />
          <Arrow x1={158} y1={70} x2={158} y2={96} color={C.push} />
          <Chip x={248} y={66} size={13} color={C.push} border={C.push} pad={7}>পাশ থেকে ধাক্কা</Chip>

          <Arrow x1={177} y1={122} x2={268} y2={153} color={C.highlight} dashed />
          <Chip x={248} y={114} size={13} color={C.highlight} border={C.highlight} pad={6}>নতুন দিক</Chip>
          <Football cx={290} cy={159} r={14} ghost />
        </Panel>
      </Show>

      <Show show={stage === 3}>
        <Panel x={12} y={14} w={336} h={168} tone="#FAF7F0">
          <defs>
            <radialGradient id={clayId} cx="35%" cy="30%" r="70%">
              <stop offset="0" stopColor="#FBBF24" />
              <stop offset="0.7" stopColor="#D97706" />
              <stop offset="1" stopColor="#92400E" />
            </radialGradient>
          </defs>
          <Wood x={24} y={154} w={312} h={14} />
          <circle cx={180} cy={128} r={26} fill="none" stroke={C.woodDark} strokeWidth={1.6} strokeDasharray="5 4" opacity={0.55} />
          <Lift dy={2} blur={2} opacity={0.18}>
            <ellipse cx={180} cy={137} rx={36} ry={17} fill={`url(#${clayId})`} stroke="#78350F" strokeWidth={1.8} />
          </Lift>

          <HandPress x={64} y={137} dir="right" />
          <Arrow x1={88} y1={137} x2={140} y2={137} color={C.push} />
          <Chip x={106} y={104} size={13} color={C.push} border={C.push} pad={7}>বল</Chip>

          <HandPress x={296} y={137} dir="left" />
          <Arrow x1={272} y1={137} x2={220} y2={137} color={C.push} />
          <Chip x={254} y={104} size={13} color={C.push} border={C.push} pad={7}>বল</Chip>
        </Panel>
      </Show>

      <Chip x={180} y={210} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        {results[stage]}
      </Chip>
    </Figure>
  );
}
