import { useId } from 'react';
import { Callout, Chip, Lift, Panel } from './art';
import { C, Figure, RightAngle, StageSteps, T, useStages } from './kit';

type Pt = [number, number];

const STAGES = ['বর্গক্ষেত্র', 'আয়তক্ষেত্র', 'রম্বস', 'কোণ আঁকা'];
const CAPTIONS = [
  'দুটি সমান 45°–45°–90° সেটস্কোয়ারের বড়ো বাহু মেলালে একটি বর্গক্ষেত্র তৈরি হয়।',
  'দুটি সমান 30°–60°–90° সেটস্কোয়ারের বড়ো বাহু মেলালে একটি আয়তক্ষেত্র তৈরি হয়।',
  'চারটি সমান 30°–60°–90° সেটস্কোয়ারের 90° কোণ মাঝখানে মেলালে চার সমান বাহুর রম্বস হয়।',
  'সেটস্কোয়ার দুটি পাশাপাশি বসিয়ে কোণ যোগ করলে 60° + 45° = 105° ও 90° + 30° = 120° কোণ আঁকা যায়।',
];

function cutoutTriangle(pts: [Pt, Pt, Pt], inset: number): [Pt, Pt, Pt] {
  const [A, B, P] = pts;
  const a = Math.hypot(B[0] - P[0], B[1] - P[1]);
  const b = Math.hypot(A[0] - P[0], A[1] - P[1]);
  const c = Math.hypot(A[0] - B[0], A[1] - B[1]);
  const perim = a + b + c;
  const ix = (a * A[0] + b * B[0] + c * P[0]) / perim;
  const iy = (a * A[1] + b * B[1] + c * P[1]) / perim;
  const area = Math.abs((B[0] - A[0]) * (P[1] - A[1]) - (P[0] - A[0]) * (B[1] - A[1])) / 2;
  const inR = (2 * area) / perim;
  const scale = Math.max(0.28, 1 - inset / Math.max(1, inR));
  return [
    [ix + (A[0] - ix) * scale, iy + (A[1] - iy) * scale],
    [ix + (B[0] - ix) * scale, iy + (B[1] - iy) * scale],
    [ix + (P[0] - ix) * scale, iy + (P[1] - iy) * scale],
  ];
}

function PlasticSetSquare({ pts, tone, inset = 18 }: { pts: [Pt, Pt, Pt]; tone: 'blue' | 'green'; inset?: number }) {
  const id = `ps${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const inner = cutoutTriangle(pts, inset);
  const outerStr = pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
  const innerStr = inner.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
  const stroke = tone === 'blue' ? C.push : C.support;
  const tint = tone === 'blue' ? '#60A5FA' : '#34D399';

  return (
    <Lift dy={2} blur={2} opacity={0.14}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
          <stop offset="0.5" stopColor={tint} stopOpacity={0.38} />
          <stop offset="1" stopColor={tint} stopOpacity={0.52} />
        </linearGradient>
      </defs>
      <path
        d={`M ${outerStr} Z M ${innerStr} Z`}
        fill={`url(#${id})`}
        fillRule="evenodd"
        stroke={stroke}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <polygon points={inner.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')} fill="none" stroke={stroke} strokeOpacity={0.45} strokeWidth={1.1} strokeLinejoin="round" />
    </Lift>
  );
}

function SideTick({ a, b, count = 1, color = C.ink2 }: { a: Pt; b: Pt; count?: 1 | 2; color?: string }) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  const nx = -uy * 4.5;
  const ny = ux * 4.5;
  const offs = count === 1 ? [0] : [-2.8, 2.8];
  return (
    <g>
      {offs.map((off, i) => (
        <line key={i} x1={mx + ux * off - nx} y1={my + uy * off - ny} x2={mx + ux * off + nx} y2={my + uy * off + ny} stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      ))}
    </g>
  );
}

export default function FigSetSquares() {
  const { stage, setStage } = useStages(4);

  const p105V: Pt = [58, 142];
  const p105B: Pt = [110, 142];
  const p105C: Pt = [110, 52];
  const p105D: Pt = [58 + 58 * 0.5, 142 - 58 * 0.866];
  const p105E: Pt = [58 + 82 * Math.cos((105 * Math.PI) / 180), 142 - 82 * Math.sin((105 * Math.PI) / 180)];

  const p120V: Pt = [260, 142];
  const p120B: Pt = [322, 142];
  const p120C: Pt = [260, 80];
  const p120Up: Pt = [260, 56];
  const p120E: Pt = [260 - 86 / Math.sqrt(3), 56];

  return (
    <Figure
      label="সেটস্কোয়ার জুড়ে বর্গক্ষেত্র, আয়তক্ষেত্র, রম্বস ও 105° এবং 120° কোণ তৈরি"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 232"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      {stage === 0 && (
        <g>
          <PlasticSetSquare pts={[[114, 26], [114, 158], [246, 26]]} tone="blue" inset={20} />
          <PlasticSetSquare pts={[[246, 158], [114, 158], [246, 26]]} tone="green" inset={20} />
          <RightAngle cx={114} cy={26} ax={114} ay={80} bx={170} by={26} size={11} color={C.push} />
          <RightAngle cx={246} cy={158} ax={246} ay={100} bx={190} by={158} size={11} color={C.support} />

          <SideTick a={[114, 26]} b={[246, 26]} color={C.ink2} />
          <SideTick a={[246, 26]} b={[246, 158]} color={C.ink2} />
          <SideTick a={[246, 158]} b={[114, 158]} color={C.ink2} />
          <SideTick a={[114, 158]} b={[114, 26]} color={C.ink2} />

          <T x={136} y={45} anchor="middle" size={13} weight={700} color={C.push} halo>90°</T>
          <T x={130} y={120} anchor="middle" size={13} weight={700} color={C.push} halo>45°</T>
          <T x={210} y={44} anchor="middle" size={13} weight={700} color={C.push} halo>45°</T>

          <T x={224} y={145} anchor="middle" size={13} weight={700} color={C.support} halo>90°</T>
          <T x={154} y={149} anchor="middle" size={13} weight={700} color={C.support} halo>45°</T>
          <T x={230} y={76} anchor="middle" size={13} weight={700} color={C.support} halo>45°</T>

          <Chip x={180} y={204} size={14} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={274}>
            দুটি 45°–45°–90° সেটস্কোয়ার → বর্গক্ষেত্র
          </Chip>
        </g>
      )}

      {stage === 1 && (
        <g>
          <PlasticSetSquare pts={[[92, 40], [92, 142], [268, 40]]} tone="blue" inset={16} />
          <PlasticSetSquare pts={[[268, 142], [92, 142], [268, 40]]} tone="green" inset={16} />
          <RightAngle cx={92} cy={40} ax={92} ay={90} bx={150} by={40} size={11} color={C.push} />
          <RightAngle cx={268} cy={142} ax={268} ay={90} bx={210} by={142} size={11} color={C.support} />

          <SideTick a={[92, 40]} b={[268, 40]} count={1} color={C.ink2} />
          <SideTick a={[92, 142]} b={[268, 142]} count={1} color={C.ink2} />
          <SideTick a={[92, 40]} b={[92, 142]} count={2} color={C.ink2} />
          <SideTick a={[268, 40]} b={[268, 142]} count={2} color={C.ink2} />

          <T x={116} y={59} anchor="middle" size={13} weight={700} color={C.push} halo>90°</T>
          <T x={109} y={114} anchor="middle" size={13} weight={700} color={C.push} halo>60°</T>
          <T x={218} y={56} anchor="middle" size={13} weight={700} color={C.push} halo>30°</T>

          <T x={245} y={133} anchor="middle" size={13} weight={700} color={C.support} halo>90°</T>
          <T x={144} y={135} anchor="middle" size={13} weight={700} color={C.support} halo>30°</T>
          <T x={251} y={84} anchor="middle" size={13} weight={700} color={C.support} halo>60°</T>

          <Chip x={180} y={204} size={14} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={280}>
            দুটি 30°–60°–90° সেটস্কোয়ার → আয়তক্ষেত্র
          </Chip>
        </g>
      )}

      {stage === 2 && (
        <g>
          <PlasticSetSquare pts={[[180, 94], [298, 94], [180, 26]]} tone="blue" inset={12} />
          <PlasticSetSquare pts={[[180, 94], [180, 26], [62, 94]]} tone="green" inset={12} />
          <PlasticSetSquare pts={[[180, 94], [62, 94], [180, 162]]} tone="blue" inset={12} />
          <PlasticSetSquare pts={[[180, 94], [180, 162], [298, 94]]} tone="green" inset={12} />

          <SideTick a={[180, 26]} b={[298, 94]} count={1} color={C.ink2} />
          <SideTick a={[180, 26]} b={[62, 94]} count={1} color={C.ink2} />
          <SideTick a={[62, 94]} b={[180, 162]} count={1} color={C.ink2} />
          <SideTick a={[180, 162]} b={[298, 94]} count={1} color={C.ink2} />

          <RightAngle cx={180} cy={94} ax={210} ay={94} bx={180} by={64} size={8} color={C.friction} width={1.5} />
          <RightAngle cx={180} cy={94} ax={150} ay={94} bx={180} by={64} size={8} color={C.friction} width={1.5} />
          <RightAngle cx={180} cy={94} ax={150} ay={94} bx={180} by={124} size={8} color={C.friction} width={1.5} />
          <RightAngle cx={180} cy={94} ax={210} ay={94} bx={180} by={124} size={8} color={C.friction} width={1.5} />

          <T x={196} y={54} anchor="middle" size={13} weight={700} color={C.push} halo>60°</T>
          <T x={258} y={88} anchor="middle" size={13} weight={700} color={C.push} halo>30°</T>
          <T x={164} y={54} anchor="middle" size={13} weight={700} color={C.support} halo>60°</T>
          <T x={102} y={88} anchor="middle" size={13} weight={700} color={C.support} halo>30°</T>
          <T x={164} y={142} anchor="middle" size={13} weight={700} color={C.push} halo>60°</T>
          <T x={102} y={108} anchor="middle" size={13} weight={700} color={C.push} halo>30°</T>
          <T x={196} y={142} anchor="middle" size={13} weight={700} color={C.support} halo>60°</T>
          <T x={258} y={108} anchor="middle" size={13} weight={700} color={C.support} halo>30°</T>

          <Callout from={[186, 88]} to={[282, 34]} color={C.friction} size={13}>90°</Callout>

          <Chip x={180} y={204} size={14} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={250}>
            4টি 30°–60°–90° সেটস্কোয়ার → রম্বস
          </Chip>
        </g>
      )}

      {stage === 3 && (
        <g>
          <Panel x={10} y={20} w={165} h={158}>
            <Chip x={92.5} y={20} size={12.5} weight={700} color={C.friction} bg={C.paper} border="#D9D2C3" width={126}>
              60° + 45° = 105°
            </Chip>
            <PlasticSetSquare pts={[p105V, p105B, p105C]} tone="blue" inset={11} />
            <PlasticSetSquare pts={[p105V, p105D, p105E]} tone="green" inset={11} />
            <line x1={p105V[0]} y1={p105V[1]} x2={150} y2={142} stroke={C.ink} strokeWidth={2} />
            <line x1={p105V[0]} y1={p105V[1]} x2={p105E[0] - 5} y2={p105E[1] - 18} stroke={C.ink} strokeWidth={2} />
            <path d="M 118 142 A 60 60 0 0 0 42.5 84" fill="none" stroke={C.friction} strokeWidth={2.2} strokeDasharray="5 3" />
            <T x={85} y={134} anchor="middle" size={13} weight={700} color={C.push} halo>60°</T>
            <T x={62} y={110} anchor="middle" size={13} weight={700} color={C.support} halo>45°</T>
            <Chip x={92} y={163} size={13} weight={700} color={C.friction} bg={C.paper} border={C.friction} width={44}>105°</Chip>
          </Panel>

          <Panel x={185} y={20} w={165} h={158}>
            <Chip x={267.5} y={20} size={12.5} weight={700} color={C.friction} bg={C.paper} border="#D9D2C3" width={126}>
              90° + 30° = 120°
            </Chip>
            <PlasticSetSquare pts={[p120V, p120B, p120C]} tone="green" inset={11} />
            <PlasticSetSquare pts={[p120V, p120Up, p120E]} tone="blue" inset={11} />
            <line x1={p120V[0]} y1={p120V[1]} x2={340} y2={142} stroke={C.ink} strokeWidth={2} />
            <line x1={p120V[0]} y1={p120V[1]} x2={p120E[0] - 8} y2={p120E[1] - 14} stroke={C.ink} strokeWidth={2} />
            <path d="M 316 142 A 56 56 0 0 0 232 93.5" fill="none" stroke={C.friction} strokeWidth={2.2} strokeDasharray="5 3" />
            <RightAngle cx={260} cy={142} ax={260} ay={100} bx={300} by={142} size={10} color={C.support} />
            <T x={286} y={128} anchor="middle" size={13} weight={700} color={C.support} halo>90°</T>
            <T x={242} y={88} anchor="middle" size={13} weight={700} color={C.push} halo>30°</T>
            <Chip x={268} y={163} size={13} weight={700} color={C.friction} bg={C.paper} border={C.friction} width={44}>120°</Chip>
          </Panel>

          <Chip x={180} y={204} size={14} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={286}>
            দুটি সেটস্কোয়ার জুড়ে 105° ও 120° কোণ
          </Chip>
        </g>
      )}
    </Figure>
  );
}
