import { Arrow, C, Figure, T } from './kit';
import { Globe, Land, LOOKS, Puff, Scene, Someone, SpringScale, Stars, Takeaway } from './scene';

function Bag({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M ${x - 6} ${y + 4} q 6 -9 12 0`} fill="none" stroke="#7A4B2A" strokeWidth={3} />
      <path d={`M ${x - 15} ${y + 4} H ${x + 15} Q ${x + 24} ${y + 36} ${x} ${y + 36} Q ${x - 24} ${y + 36} ${x - 15} ${y + 4} Z`} fill="#D8924F" />
      <T x={x} y={y + 25} anchor="middle" size={14} weight={700}>3 kg</T>
    </g>
  );
}

export default function FigMoonWeight() {
  return (
    <Figure viewBox="0 0 360 316" label="একই 3 কেজির ব্যাগ পৃথিবীতে 29.4 নিউটন, চাঁদে 4.9 নিউটন" caption="একই ছেলে, একই ব্যাগ, একই ভর 3 kg। শুধু জায়গা বদলাতেই টান 6 ভাগের 1 ভাগ—স্প্রিং প্রায় টানেই না!">
      <Scene w={176} h={274} sky="day">
        <Puff x={42} y={52} s={0.6} />
        <Land y={240} />
        <Someone x={46} y={250} mood="cross" look={LOOKS.boy} front={[40, -92]} back={[24, -86]} />
        <SpringScale x={110} y={72} load={1} reading="29.4 N" />
        <Bag x={110} y={176} />
        <Arrow x1={152} y1={176} x2={152} y2={242} color={C.weight} width={11} />
        <T x={88} y={26} anchor="middle" size={16} weight={700}>পৃথিবীতে</T>
      </Scene>
      <Scene x={184} w={176} h={274} sky="space">
        <Stars x={184} w={176} h={190} n={26} />
        <Globe x={224} y={62} r={15} />
        <path d="M 184 240 Q 270 224 360 240 V 276 H 184 Z" fill="#C9CCD3" />
        <ellipse cx={320} cy={256} rx={16} ry={5} fill="#A6ABB6" /><ellipse cx={206} cy={262} rx={11} ry={4} fill="#A6ABB6" />
        <Someone x={230} y={248} mood="glad" look={LOOKS.boy} front={[40, -92]} />
        <circle cx={232} cy={154} r={25} fill="#CFE8F7" opacity={0.28} stroke="#fff" strokeWidth={2} />
        <SpringScale x={294} y={72} load={1 / 6} reading="4.9 N" />
        <Bag x={294} y={158} />
        <Arrow x1={336} y1={176} x2={336} y2={188} color="#C4A5FF" width={5} />
        <T x={282} y={26} anchor="middle" size={16} weight={700} color="#fff">চাঁদে</T>
      </Scene>
      <Takeaway y={296}>ভর একই · ওজন 29.4 ÷ 6 = 4.9 N</Takeaway>
    </Figure>
  );
}
