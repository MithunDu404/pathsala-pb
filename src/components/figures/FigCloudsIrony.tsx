import { C, Figure, T } from './kit';
import { House, Land, LeafTree, LOOKS, Puddle, Puff, Rain, Scene, Someone, Sun, Takeaway } from './scene';

export default function FigCloudsIrony() {
  return (
    <Figure viewBox="0 0 360 316" label="ছেলেটি দূরে রোদে, আর বাড়িতে তখন বৃষ্টি" caption="সে যখন অনেক দূরে মেঘ খুঁজছে, মেঘ তখন তারই উঠোনে! এই উলটো ঘটনাই irony।">
      <Scene y={18} w={176} h={258} sky="hot">
        <T x={88} y={60} anchor="middle" size={15} weight={700}>ছেলেটি দূরে</T>
        <Sun x={88} y={100} r={20} hot />
        <Land w={176} y={218} kind="dry" h={70} />
        <path d="M 60 284 Q 80 240 104 222 L 120 222 Q 110 250 120 284 Z" fill="#CFA567" />
        <Someone x={90} y={262} s={0.98} mood="think" look={LOOKS.seeker} front={[16, -104]} />
        <T x={30} y={168} size={26} weight={700} color={C.friction}>?</T>
        <T x={134} y={160} size={26} weight={700} color={C.friction}>?</T>
      </Scene>
      <Scene x={184} y={18} w={176} h={258} sky="rain">
        <Puff x={228} y={88} s={0.95} tone="dark" face="happy" />
        <Puff x={314} y={86} s={0.95} tone="dark" face="happy" />
        <rect x={184} y={18} width={176} height={50} fill="#FFFEFA" opacity={0.88} />
        <T x={272} y={60} anchor="middle" size={15} weight={700}>তার বাড়িতে</T>
        <House x={234} y={224} s={0.8} />
        <Land x={184} w={176} y={222} kind="wet" h={70} />
        <LeafTree x={318} y={236} s={0.85} tone="fresh" />
        <Rain x={190} y={106} w={166} h={130} n={50} color="#2F78B5" />
        <Someone x={244} y={262} s={0.9} mood="glad" look={LOOKS.mother} front={[26, -96]} />
        <Puddle x={306} y={258} w={56} />
      </Scene>
      <rect x={104} y={4} width={152} height={28} rx={14} fill="#33415C" />
      <T x={180} y={23} anchor="middle" size={14.5} weight={700} color="#fff">একই সময়ে</T>
      <Takeaway y={296}>যাকে দূরে খুঁজল, সে এল ঘরেই</Takeaway>
    </Figure>
  );
}
