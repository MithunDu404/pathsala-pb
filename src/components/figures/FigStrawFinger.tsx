import { useId } from 'react';
import { Beaker, Chip, Lift, Liquid, Panel, Wood } from './art';
import { Arrow, C, Figure, Show, StageSteps, T, useStages } from './kit';

const STAGES = ['ডুবিয়ে চাপা', 'উপরে তোলা', 'আঙুল সরানো'];
const CAPTIONS = [
  'নলের উপর মুখ আঙুলে বন্ধ রেখে জলে ডোবালে গামলার জলে বায়ুর চাপে নলের জল ভেতরে আটকে থাকে।',
  'নল উপরে তুললেও নিচের খোলা মুখে বায়ুর চাপ থাকায় জল নলের ভেতরেই আটকে থাকে।',
  'উপর থেকে আঙুল সরিয়ে নিলে দুই দিক থেকেই বায়ু চাপ দেয়, ফলে জল নিচে পড়ে যায়।',
];

function FingerTop({ x, y, lifted = false }: { x: number; y: number; lifted?: boolean }) {
  const id = `sf${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g transform={`translate(${x} ${y})`} opacity={lifted ? 0.55 : 1}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0BF93" />
          <stop offset="1" stopColor="#D79660" />
        </linearGradient>
      </defs>
      <Lift dy={1.5} blur={1.5} opacity={0.18}>
        <path
          d="M -14 -4 Q -14 -14 -4 -14 H 42 V 2 H -4 Q -14 2 -14 -4 Z"
          fill={`url(#${id})`}
          stroke="#8C5B32"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </Lift>
      <rect x={-11} y={-12} width={9} height={6} rx={3} fill="#FCE7D6" stroke="#C58B5B" strokeWidth={0.8} />
      <rect x={36} y={-16} width={12} height={20} rx={3} fill="#3B82F6" stroke="#1E40AF" strokeWidth={1.3} />
    </g>
  );
}

export default function FigStrawFinger() {
  const { stage, setStage } = useStages(3);
  const shineId = `sts${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const vesselBottom = 252;
  const tubeY = stage === 0 ? 114 : 60;
  const tubeH = 114;
  const waterInTube = stage < 2 ? 108 : 34;

  const results = [
    'মুখ বন্ধ থাকায় বায়ুর চাপে জল আটকে আছে',
    'নিচ থেকে বায়ুর চাপ জলকে ধরে রেখেছে',
    'উপর থেকেও বায়ুর চাপ পড়ায় জল পড়ে যাচ্ছে',
  ];

  return (
    <Figure
      label="নলের উপরের মুখ আঙুলে চেপে ধরে জলে ডুবিয়ে উপরে তুললে বায়ুর চাপে জল পড়ে না, কিন্তু আঙুল সরালে জল পড়ে যায়"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 306"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <defs>
        <linearGradient id={shineId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
          <stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0.05} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.25} />
        </linearGradient>
      </defs>

      <Panel x={10} y={14} w={340} h={252} tone="#FAF7F0">
        <Wood x={62} y={vesselBottom + 4} w={236} h={8} />
        <Beaker x={86} bottom={vesselBottom} w={188} h={62} level={42} />
        <T x={180} y={240} anchor="middle" size={13} weight={700} color={C.ink} halo="#7AB4DE">জলভর্তি গামলা</T>

        <g transform={`translate(0 ${tubeY})`}>
          <rect x={168} y={0} width={24} height={tubeH} fill="#EEF6FA" fillOpacity={0.65} />
          {waterInTube > 0 && <Liquid x={168} y={tubeH - waterInTube} w={24} h={waterInTube} />}
          <rect x={168} y={0} width={24} height={tubeH} fill={`url(#${shineId})`} />
          <line x1={168} y1={0} x2={168} y2={tubeH} stroke="#475569" strokeWidth={2.5} strokeLinecap="round" />
          <line x1={192} y1={0} x2={192} y2={tubeH} stroke="#475569" strokeWidth={2.5} strokeLinecap="round" />
        </g>

        <FingerTop x={stage === 2 ? 242 : 180} y={stage === 2 ? 38 : tubeY - 1} lifted={stage === 2} />
        <Chip
          x={stage === 2 ? 270 : 254}
          y={stage === 2 ? 64 : tubeY - 6}
          anchor={stage === 2 ? 'middle' : 'start'}
          size={13}
          color={stage === 2 ? C.muted : C.ink}
          pad={6}
        >
          {stage === 2 ? 'আঙুল সরানো' : 'আঙুল চাপা'}
        </Chip>

        <Show show={stage === 0}>
          <Arrow x1={126} y1={168} x2={126} y2={208} color={C.air} width={4.2} />
          <Chip x={118} y={150} size={13} color={C.air} border={C.air} pad={5}>বায়ুর চাপ</Chip>
          <Arrow x1={234} y1={168} x2={234} y2={208} color={C.air} width={4.2} />
          <Chip x={242} y={150} size={13} color={C.air} border={C.air} pad={5}>বায়ুর চাপ</Chip>
        </Show>

        <Show show={stage === 1}>
          <Arrow x1={180} y1={208} x2={180} y2={178} color={C.air} width={4.2} />
          <Chip x={200} y={194} anchor="start" size={13} color={C.air} border={C.air} pad={5}>নিচ থেকে বায়ুর চাপ</Chip>
          <Chip x={156} y={120} anchor="end" size={13} color={C.push} border={C.push} pad={6}>জল আটকে আছে</Chip>
        </Show>

        <Show show={stage === 2}>
          <Arrow x1={180} y1={22} x2={180} y2={56} color={C.air} width={4.2} />
          <Chip x={164} y={38} anchor="end" size={13} color={C.air} border={C.air} pad={5}>উপর থেকে বায়ুর চাপ</Chip>
          <path d="M 180 178 V 208" fill="none" stroke={C.waterDeep} strokeWidth={4} strokeDasharray="6 5" strokeLinecap="round" />
          <Chip x={200} y={194} anchor="start" size={13} color={C.friction} border={C.friction} pad={5}>জল পড়ে যাচ্ছে</Chip>
        </Show>
      </Panel>

      <Chip x={180} y={286} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        {results[stage]}
      </Chip>
    </Figure>
  );
}
