import { C, Figure, T } from './kit';
import { Bolt, Puff, Scene, Takeaway } from './scene';
import { Bed } from './story';

export default function FigFutureRuined() {
  return (
    <Figure viewBox="0 0 360 300" label="রাতে ঘুম, সকালের আগেই ঘুম নষ্ট হয়ে যাবে" caption="ছেলেটির ধারণা: বৃষ্টি এসে ঘুমটা নষ্ট করে দেবে। সেই সময়ের আগেই কাজটা শেষ।">
      <Scene w={176} h={178} sky="night">
        <T x={88} y={26} anchor="middle" size={15} weight={700} color="#fff">NOW</T>
        <Puff x={120} y={58} s={0.8} tone="dark" /><Bolt x={122} y={66} s={0.6} />
        <rect y={158} width={176} height={24} fill="#54463A" />
        <Bed x={88} y={166} s={0.98} />
      </Scene>
      <Scene x={184} w={176} h={178} sky="storm">
        <Puff x={226} y={56} s={0.8} tone="dark" /><Puff x={318} y={54} s={0.8} tone="dark" />
        <g stroke="#BFE0F5" strokeWidth={2.2} strokeLinecap="round">{Array.from({ length: 22 }, (_, i) => <line key={i} x1={194 + ((i * 47) % 160)} y1={70 + ((i * 29) % 60)} x2={191 + ((i * 47) % 160)} y2={80 + ((i * 29) % 60)} />)}</g>
        <rect x={184} y={158} width={176} height={24} fill="#54463A" />
        <Bed x={272} y={166} s={0.98} awake mood="cross" />
        <T x={272} y={26} anchor="middle" size={15} weight={700} color="#fff">LATER</T>
      </Scene>
      <path d="M 6 206 H 346" stroke={C.ink2} strokeWidth={3} /><path d="M 356 206 l -13 -7 v 14 Z" fill={C.ink2} />
      <circle cx={88} cy={206} r={7} fill={C.ink2} />
      <path d="M 272 190 V 222" stroke={C.friction} strokeWidth={4} strokeLinecap="round" />
      <circle cx={240} cy={206} r={11} fill={C.support} /><path d="M 234.500 206 l 4 4.500 l 7 -8" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <T x={88} y={236} anchor="middle" size={14} color={C.ink2}>এখন</T>
      <T x={256} y={242} anchor="middle" size={17} weight={700} color={C.support}>will have ruined</T>
      <Takeaway y={278}>ওই সময়ের আগেই কাজ শেষ</Takeaway>
    </Figure>
  );
}
