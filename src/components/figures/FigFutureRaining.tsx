import { C, Figure, T } from './kit';
import { House, Land, Puddle, Puff, Rain, Scene, Takeaway } from './scene';

export default function FigFutureRaining() {
  return (
    <Figure viewBox="0 0 360 300" label="এখন মেঘ জমেছে, একটু পরে বৃষ্টি চলতে থাকবে" caption="এখন শুধু মেঘ। কিন্তু ভবিষ্যতের ওই সময়ে তাকালে দেখবে, বৃষ্টি পড়ছে তো পড়ছেই।">
      <Scene w={150} h={178} sky="storm">
        <T x={75} y={26} anchor="middle" size={15} weight={700} color="#fff">NOW</T>
        <Puff x={44} y={62} s={0.9} tone="dark" /><Puff x={112} y={66} s={0.85} tone="dark" />
        <Land w={150} y={146} kind="dry" h={40} />
        <House x={76} y={152} s={0.62} />
      </Scene>
      <Scene x={158} w={202} h={178} sky="rain">
        <Puff x={206} y={62} s={1} tone="dark" /><Puff x={300} y={64} s={1} tone="dark" />
        <Land x={158} w={202} y={146} kind="wet" h={40} />
        <House x={260} y={152} s={0.62} />
        <Rain x={166} y={80} w={190} h={74} n={44} color="#1F6CAB" />
        <Puddle x={206} y={166} w={50} /><Puddle x={318} y={164} w={44} />
        <T x={259} y={26} anchor="middle" size={15} weight={700}>LATER</T>
      </Scene>
      <path d="M 6 206 H 346" stroke={C.ink2} strokeWidth={3} /><path d="M 356 206 l -13 -7 v 14 Z" fill={C.ink2} />
      <circle cx={75} cy={206} r={7} fill={C.ink2} />
      <rect x={172} y={196} width={158} height={20} rx={10} fill="#8EC3E6" stroke={C.push} strokeWidth={2} />
      <path d="M 184 206 q 6 -7 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0" stroke="#fff" strokeWidth={2.4} fill="none" />
      <T x={75} y={236} anchor="middle" size={14} color={C.ink2}>এখন</T>
      <T x={251} y={240} anchor="middle" size={17} weight={700} color={C.push}>will be raining</T>
      <Takeaway y={278}>ওই সময়ে কাজটা চলতে থাকবে</Takeaway>
    </Figure>
  );
}
