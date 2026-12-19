import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';
import { Scene, Takeaway } from './scene';

const STAGES = [
  { tab: '1. সাঁটো, তারপর তোলো', take: 'T ওপরে, B নীচে → এক টানে আলাদা', cap: 'B টেপ টেবিলে, তার পিঠে T টেপ। দ্রুত টেনে আলাদা করার সময়েই দুই টেপে আধান তৈরি হয়।' },
  { tab: '2. কাছে আনো', take: 'একই জাত ঠেলে, ভিন্ন জাত টানে', cap: 'T-T আর B-B দূরে সরে যায়। শুধু T-B কাছে আসে—তার মানে T আর B-তে দুই জাতের আধান।' },
];

function Fingers({ x, y }: { x: number; y: number }) {
  return <g><rect x={x - 9} y={y - 26} width={9} height={28} rx={4.5} fill="#DDA273" /><rect x={x} y={y - 24} width={9} height={26} rx={4.5} fill="#CF9264" /></g>;
}

function Tape({ x, bend, name }: { x: number; bend: number; name: 'T' | 'B' }) {
  const color = name === 'T' ? '#F0A63C' : '#5B9BD8';
  return (
    <g>
      <path d={`M ${x} 52 Q ${x} 110 ${x + bend} 164`} fill="none" stroke={color} strokeWidth={16} opacity={0.85} />
      <T x={x + bend * 0.2} y={92} anchor="middle" size={16} weight={700}>{name}</T>
      <Fingers x={x} y={54} />
    </g>
  );
}

const PAIRS = [
  { a: 'T', b: 'T', push: true },
  { a: 'B', b: 'B', push: true },
  { a: 'T', b: 'B', push: false },
] as const;

export default function FigTapeTest() {
  const { stage, setStage } = useStages(2);
  return (
    <Figure viewBox="0 0 360 286" label="সেলোটেপের পরীক্ষা" caption={STAGES[stage].cap} controls={<StageSteps labels={STAGES.map((s) => s.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={242} sky="room">
        {stage === 0 ? (
          <g>
            <rect y={190} width={360} height={16} fill="#C28F58" /><rect y={206} width={360} height={40} fill="#E6CDA4" />
            <rect x={40} y={183} width={210} height={8} fill="#5B9BD8" />
            <path d="M 40 178 H 150 Q 220 176 254 92" fill="none" stroke="#F0A63C" strokeWidth={9} />
            <Fingers x={256} y={94} />
            <path d="M 276 120 Q 296 84 288 52" stroke={C.push} strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d="M 288 38 l -9 16 l 18 -1 Z" fill={C.push} />
            <T x={304} y={96} size={15} weight={700} color={C.push}>দ্রুত</T><T x={304} y={114} size={15} weight={700} color={C.push}>টান</T>
            <T x={94} y={166} anchor="middle" size={16} weight={700} color={C.highlight}>T (ওপরের টেপ)</T>
            <T x={290} y={184} anchor="middle" size={16} weight={700} color={C.push}>B (নীচের)</T>
            <T x={180} y={228} anchor="middle" size={14}>টেবিল</T>
          </g>
        ) : PAIRS.map((p, i) => {
          const cx = 60 + i * 120;
          const color = p.push ? C.friction : C.support;
          return (
            <g key={i}>
              {i > 0 && <line x1={i * 120} y1={16} x2={i * 120} y2={228} stroke="#E3D3B4" strokeWidth={2} />}
              <Tape x={cx - (p.push ? 19 : 27)} bend={p.push ? -20 : 16} name={p.a} />
              <Tape x={cx + (p.push ? 19 : 27)} bend={p.push ? 20 : -16} name={p.b} />
              {p.push ? (
                <g><Arrow x1={cx - 6} y1={140} x2={cx - 22} y2={140} color={color} width={5} /><Arrow x1={cx + 6} y1={140} x2={cx + 22} y2={140} color={color} width={5} /></g>
              ) : (
                <g><Arrow x1={cx - 54} y1={146} x2={cx - 30} y2={146} color={color} width={5} /><Arrow x1={cx + 54} y1={146} x2={cx + 30} y2={146} color={color} width={5} /></g>
              )}
              <T x={cx} y={198} anchor="middle" size={17} weight={700} color={color}>{p.push ? 'বিকর্ষণ' : 'আকর্ষণ'}</T>
              <T x={cx} y={220} anchor="middle" size={14}>{p.push ? 'একই জাত' : 'ভিন্ন জাত'}</T>
            </g>
          );
        })}
      </Scene>
      <Takeaway y={264}>{STAGES[stage].take}</Takeaway>
    </Figure>
  );
}
