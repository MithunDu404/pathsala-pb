import { Arrow, C, Dim, Figure, T } from './kit';
import { Charge, Scene, Takeaway } from './scene';

export default function FigCoulombLaw() {
  return (
    <Figure viewBox="0 0 360 356" label="কুলম্বের সূত্রের অক্ষরগুলো ছবিতে; K মাধ্যমের ওপর নির্ভর করে" caption="ওপরের ছবির রং আর সূত্রের রং এক। নীচে দেখো: আধান ও দূরত্ব একই, কিন্তু মাঝে বায়ুর বদলে জল থাকলে K আলাদা।">
      <Scene h={124} sky="plain">
        <Charge x={110} y={48} sign="+" r={22} /><Charge x={250} y={48} sign="+" r={22} />
        <T x={110} y={20} anchor="middle" size={17} weight={700} color={C.push}>q₁</T>
        <T x={250} y={20} anchor="middle" size={17} weight={700} color={C.push}>q₂</T>
        <Arrow x1={84} y1={48} x2={36} y2={48} color={C.friction} width={8} /><Arrow x1={276} y1={48} x2={324} y2={48} color={C.friction} width={8} />
        <T x={56} y={34} anchor="middle" size={17} weight={700} color={C.friction}>F</T><T x={304} y={34} anchor="middle" size={17} weight={700} color={C.friction}>F</T>
        <Dim x1={110} y1={88} x2={250} y2={88} side="below" label="r" color={C.support} size={17} />
      </Scene>
      <T x={72} y={176} anchor="middle" size={30} weight={700} color={C.friction}>F</T>
      <T x={102} y={175} anchor="middle" size={24}>=</T>
      <T x={136} y={176} anchor="middle" size={27} weight={700} color={C.highlight}>K ×</T>
      <T x={222} y={162} anchor="middle" size={23} weight={700} color={C.push}>q₁ × q₂</T>
      <line x1={170} y1={171} x2={274} y2={171} stroke={C.ink} strokeWidth={2.4} />
      <T x={222} y={197} anchor="middle" size={23} weight={700} color={C.support}>r²</T>
      <rect x={2} y={212} width={174} height={96} rx={12} fill="#EAF6FC" stroke="#B9D7E6" />
      <rect x={184} y={212} width={174} height={96} rx={12} fill="#9CCDEB" stroke="#5FA4D6" />
      {[206, 240, 290, 326].map((x, i) => <circle key={x} cx={x} cy={236 + (i % 2) * 46} r={3.5} fill="none" stroke="#fff" strokeWidth={1.5} />)}
      {[[60, 'বায়ু'], [242, 'জল']].map(([x, name], i) => (
        <g key={name}>
          <Charge x={x as number} y={252} sign="+" r={12} /><Charge x={(x as number) + 58} y={252} sign="+" r={12} />
          <T x={(x as number) + 29} y={232} anchor="middle" size={15} weight={700}>{name as string}</T>
          <T x={(x as number) + 29} y={294} anchor="middle" size={15} weight={700} color={C.highlight}>{i ? 'K আরেক রকম' : 'K এক রকম'}</T>
        </g>
      ))}
      <Takeaway y={334}>মাধ্যম বদলালে K বদলায়</Takeaway>
    </Figure>
  );
}
