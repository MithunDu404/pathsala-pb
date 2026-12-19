import { useId } from 'react';
import { Chip, Lift, Panel, Person, Solid, Wood, handAt } from './art';
import { Arrow, C, Figure, Show, StageSteps, T, useStages } from './kit';

const STAGES = ['1ম সূত্র', '2য় সূত্র', '3য় সূত্র'];
const CAPTIONS = [
  'মোট বল শূন্য হলে স্থির গাড়ি স্থির থাকে, আর চলন্ত গাড়ি একই বেগে চলতে থাকে।',
  'সমান বল দিলে হালকা গাড়ির বেগ ভারী গাড়ির চেয়ে দ্রুত বাড়ে।',
  'একজন অন্যজনকে ঠেললে দুজনেই সমান ও উলটো বলে পরস্পর থেকে দূরে সরে যায়।',
];

function Cart({ x, y, w, h, label, heavy = false }: { x: number; y: number; w: number; h: number; label: string; heavy?: boolean }) {
  return (
    <g>
      <Solid x={x} y={y - h - 11} w={w} h={h} label={label} size={13.5} fill={heavy ? '#D6B172' : C.box} />
      {heavy && (
        <rect x={x + 12} y={y - h - 22} width={w - 24} height={11} rx={2} fill="#9CA3AF" stroke="#4B5563" strokeWidth={1.4} />
      )}
      <circle cx={x + 13} cy={y - 6} r={6.5} fill="#334155" stroke={C.ink} strokeWidth={1.4} />
      <circle cx={x + 13} cy={y - 6} r={2.2} fill="#CBD5E1" />
      <circle cx={x + w - 13} cy={y - 6} r={6.5} fill="#334155" stroke={C.ink} strokeWidth={1.4} />
      <circle cx={x + w - 13} cy={y - 6} r={2.2} fill="#CBD5E1" />
    </g>
  );
}

function Skates({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 16} y={y - 8} width={32} height={4.5} rx={2} fill="#475569" />
      <circle cx={x - 10} cy={y - 1.5} r={3.2} fill={C.ink} />
      <circle cx={x + 10} cy={y - 1.5} r={3.2} fill={C.ink} />
    </g>
  );
}

export default function FigNewtonLaws() {
  const { stage, setStage } = useStages(3);
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const h1 = handAt({ x: 40, y: 102, h: 66, facing: 1, pose: 'push' });
  const h2 = handAt({ x: 40, y: 222, h: 66, facing: 1, pose: 'push' });

  const results = [
    'মোট বল 0 হলে গতির পরিবর্তন হয় না',
    'সমান বলে হালকা গাড়ির ত্বরণ বেশি',
    'ক্রিয়া ও প্রতিক্রিয়া: সমান ও বিপরীত বল',
  ];

  return (
    <Figure
      label="নিউটনের গতির তিনটি সূত্র"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 288"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <Show show={stage === 0}>
        <Panel x={10} y={16} w={340} h={104} tone="#FAF7F0" title="থেমে থাকা গাড়ি" titleColor={C.ink2}>
          <Wood x={22} y={100} w={316} h={10} />
          <Cart x={48} y={100} w={68} h={30} label="স্থির" />
          <Chip x={236} y={52} size={13.5} weight={700} color={C.ink} pad={8}>মোট বল = 0</Chip>
          <T x={236} y={82} anchor="middle" size={13.5} weight={600} color={C.ink2}>স্থির বস্তু স্থিরই থাকে</T>
        </Panel>

        <Panel x={10} y={136} w={340} h={106} tone="#FAF7F0" title="বাধাহীন চলন্ত গাড়ি" titleColor={C.ink2}>
          <Wood x={22} y={222} w={316} h={10} />
          <g opacity={0.35}>
            <rect x={44} y={188} width={38} height={20} rx={3} fill="none" stroke={C.woodDark} strokeWidth={1.5} strokeDasharray="4 3" />
            <rect x={104} y={188} width={38} height={20} rx={3} fill="none" stroke={C.woodDark} strokeWidth={1.5} strokeDasharray="4 3" />
          </g>
          <Arrow x1={88} y1={198} x2={198} y2={198} color={C.ink2} dashed />
          <Cart x={208} y={222} w={68} h={30} label="চলন্ত" />
          <Chip x={118} y={162} size={13.5} weight={700} color={C.ink} pad={8}>মোট বল = 0</Chip>
          <T x={118} y={185} anchor="middle" size={13} weight={600} color={C.ink2} halo="#FAF7F0">সমান বেগে চলতে থাকে</T>
        </Panel>
      </Show>

      <Show show={stage === 1}>
        <Panel x={10} y={16} w={340} h={104} tone="#FAF7F0" title="হালকা গাড়ি (কম ভর)" titleColor={C.ink2}>
          <Wood x={22} y={100} w={316} h={10} />
          <Person x={40} y={100} h={66} facing={1} pose="push" shirt="#2563EB" />
          <Arrow x1={h1.x + 2} y1={72} x2={h1.x + 48} y2={72} color={C.push} />
          <Chip x={82} y={44} size={13} color={C.push} border={C.push} pad={6}>সমান বল</Chip>
          <Cart x={114} y={100} w={54} h={26} label="হালকা" />
          <Arrow x1={178} y1={76} x2={324} y2={76} color={C.highlight} dashed />
          <Chip x={254} y={46} size={13} color={C.highlight} border={C.highlight} pad={7}>বেগ দ্রুত বাড়ে</Chip>
        </Panel>

        <Panel x={10} y={136} w={340} h={106} tone="#FAF7F0" title="ভারী গাড়ি (বেশি ভর)" titleColor={C.ink2}>
          <Wood x={22} y={222} w={316} h={10} />
          <Person x={40} y={222} h={66} facing={1} pose="push" shirt="#2563EB" />
          <Arrow x1={h2.x + 2} y1={192} x2={h2.x + 48} y2={192} color={C.push} />
          <Chip x={82} y={162} size={13} color={C.push} border={C.push} pad={6}>সমান বল</Chip>
          <Cart x={114} y={222} w={74} h={32} label="ভারী" heavy />
          <Arrow x1={198} y1={196} x2={264} y2={196} color={C.highlight} dashed />
          <Chip x={268} y={162} size={13} color={C.highlight} border={C.highlight} pad={7}>বেগ ধীরে বাড়ে</Chip>
        </Panel>
      </Show>

      <Show show={stage === 2}>
        <Panel x={10} y={16} w={340} h={226} tone="#FAF7F0" title="সমান ও বিপরীত বল" titleColor={C.ink2}>
          <Wood x={22} y={214} w={316} h={12} />

          <Skates x={140} y={214} />
          <Person x={140} y={204} h={108} facing={1} pose="push" shirt="#2563EB" />

          <Skates x={220} y={214} />
          <Person x={220} y={204} h={108} facing={-1} pose="push" shirt="#059669" />

          <Lift dy={1} blur={1.5} opacity={0.2}>
            <circle key={id} cx={180} cy={146} r={5.5} fill={C.highlight} stroke="#FFF" strokeWidth={1.5} />
          </Lift>

          <Arrow x1={130} y1={144} x2={52} y2={144} color={C.support} />
          <Chip x={74} y={108} size={13.5} color={C.support} border={C.support} pad={7}>প্রতিক্রিয়া</Chip>

          <Arrow x1={230} y1={144} x2={308} y2={144} color={C.push} />
          <Chip x={286} y={108} size={13.5} color={C.push} border={C.push} pad={7}>ক্রিয়া</Chip>

          <line x1={84} y1={209} x2={118} y2={209} stroke={C.ink2} strokeWidth={2} strokeDasharray="5 4" />
          <line x1={242} y1={209} x2={276} y2={209} stroke={C.ink2} strokeWidth={2} strokeDasharray="5 4" />
        </Panel>
      </Show>

      <Chip x={180} y={266} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        {results[stage]}
      </Chip>
    </Figure>
  );
}
