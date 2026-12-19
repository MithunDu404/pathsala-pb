import { Wood } from './art';
import { Arrow, C, Figure, T } from './kit';
import { LOOKS, Say, Scene, Someone, Takeaway } from './scene';

export default function FigBooksNoBump() {
  return (
    <Figure viewBox="0 0 360 290" label="টেবিলে রাখা দুটি বই একে অন্যের দিকে ছুটে যায় না" caption="বই দুটিও একে অন্যকে টানে, কিন্তু সেই টান পৃথিবীর টানের কাছে এত ছোটো যে চোখে কোনো ফল দেখা যায় না।">
      <Scene h={248} sky="room">
        <rect y={222} width={360} height={30} fill="#D9B17E" />
        <Someone x={48} y={230} s={1.05} mood="think" look={LOOKS.girl} front={[20, -80]} />
        <Say x={118} y={36} lines={['বই দুটো ধাক্কা', 'খায় না কেন?']} tail={[66, 104]} />
        <Wood x={118} y={160} w={232} h={14} />
        <path d="M 134 174 V 232 M 334 174 V 232" stroke="#A97A47" strokeWidth={9} />
        {[[170, '#2F80C9'], [294, '#E0567A']].map(([x, color]) => (
          <g key={x}>
            <rect x={(x as number) - 25} y={114} width={50} height={46} rx={4} fill={color as string} />
            <rect x={(x as number) - 16} y={124} width={32} height={8} rx={2} fill="#fff" opacity={0.85} />
            <Arrow x1={x as number} y1={142} x2={x as number} y2={216} color={C.weight} width={14} />
          </g>
        ))}
        <Arrow x1={198} y1={137} x2={208} y2={137} color={C.friction} width={1.6} />
        <Arrow x1={266} y1={137} x2={256} y2={137} color={C.friction} width={1.6} />
        <T x={232} y={98} anchor="middle" size={14} weight={700} color={C.friction}>নিজেদের টান: নগণ্য</T>
        <T x={232} y={202} anchor="middle" size={14} weight={700} color={C.weight}>পৃথিবীর টান</T>
      </Scene>
      <Takeaway y={270}>নিজেদের টান এত কম যে বোঝাই যায় না</Takeaway>
    </Figure>
  );
}
