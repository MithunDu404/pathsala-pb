import { C, Figure, T } from './kit';
import { Hut, Land, LOOKS, Scene, Someone, Takeaway } from './scene';
import { Clock, Word } from './story';

export default function FigFutureTenses() {
  return (
    <Figure viewBox="0 0 360 318" label="6টায় চাষি হাঁটতে থাকবেন, 7টার মধ্যে ঘরে পৌঁছে যাবেন" caption="6টায় ছবি তুললে দেখবে হাঁটা চলছে। 7টায় ছবি তুললে দেখবে হাঁটা শেষ, চাষি ঘরে।">
      <Scene w={176} h={276} sky="hot">
        <Clock x={32} y={34} hour={6} r={21} />
        <T x={64} y={40} size={16} weight={700}>At 6</T>
        <Land w={176} y={166} kind="grass" h={30} />
        <rect y={178} width={176} height={26} fill="#E2BE85" />
        <Someone x={84} y={192} s={1.05} legs="walk" mood="neutral" look={LOOKS.farmer} front={[18, -48]} back={[-18, -50]} />
        <path d="M 118 140 H 152 M 144 133 l 10 7 l -10 7" stroke={C.push} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect y={204} width={176} height={74} fill="#FFFEFA" />
        <T x={88} y={226} anchor="middle" size={16} weight={700} color={C.push}>will be walking</T>
        <T x={88} y={248} anchor="middle" size={14} weight={600}>কাজ চলছে</T>
        <T x={88} y={267} anchor="middle" size={13.5} color={C.ink2}>be + verb-ing</T>
      </Scene>
      <Scene x={184} w={176} h={276} sky="dawn">
        <Clock x={216} y={34} hour={7} r={21} />
        <T x={248} y={40} size={16} weight={700}>By 7</T>
        <Land x={184} w={176} y={166} kind="grass" h={30} />
        <rect x={184} y={178} width={176} height={26} fill="#E2BE85" />
        <Hut x={294} y={184} s={1.15} />
        <Someone x={234} y={196} s={0.95} mood="glad" look={LOOKS.farmer} front={[26, -92]} />
        <circle cx={334} cy={76} r={13} fill={C.support} /><path d="M 327.500 76 l 5 5.500 l 8 -10" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x={184} y={204} width={176} height={74} fill="#FFFEFA" />
        <T x={272} y={226} anchor="middle" size={16} weight={700} color={C.support}>will have reached</T>
        <T x={272} y={248} anchor="middle" size={14} weight={600}>কাজ শেষ</T>
        <T x={272} y={267} anchor="middle" size={13.5} color={C.ink2}>have + V3</T>
      </Scene>
      <Word x={180} y={120} en="1 hour" />
      <Takeaway y={296}>at = চলছে, by = শেষ</Takeaway>
    </Figure>
  );
}
