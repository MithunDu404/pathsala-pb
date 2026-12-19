import { Figure } from './kit';
import { Hut, Land, LeafTree, LOOKS, Say, Scene, Someone, Sun, Takeaway } from './scene';
import { GrassBundle, Word } from './story';

export default function FigCloudsGrasscutter() {
  return (
    <Figure viewBox="0 0 360 302" label="মাটির ঘরের পাশে মেঠো পথে ছেলেটি ঘাসুড়েকে মেঘের কথা জিজ্ঞাসা করছে" caption="উলটো দিক থেকে আসছে এক ঘাসুড়ে, মাথায় সদ্য কাটা ঘাস। ছেলেটি তাকে থামিয়ে প্রশ্ন করল।">
      <Scene h={262} sky="hot">
        <Sun x={30} y={28} r={14} hot />
        <Land y={166} kind="grass" h={100} />
        <path d="M -10 214 Q 90 196 180 214 T 370 206 V 250 Q 270 258 180 250 T -10 252 Z" fill="#E2BE85" />
        <Hut x={184} y={174} s={0.95} />
        <LeafTree x={334} y={170} s={0.5} tone="dusty" />
        <Someone x={78} y={232} s={1.05} mood="happy" look={LOOKS.seeker} front={[30, -78]} />
        <Someone x={280} y={236} s={1.05} facing={-1} mood="wow" look={LOOKS.grasscutter} front={[17, -120]} back={[-15, -120]} />
        <GrassBundle x={279} y={108} s={1.15} />
        <Say x={128} y={50} lines={['Have you seen', 'the clouds there?']} tail={[96, 120]} />
        <Say x={294} y={62} lines={['Clouds?']} tail={[272, 88]} />
        <Word x={184} y={190} en="mud hut" />
        <Word x={184} y={244} en="dirt track" />
      </Scene>
      <Takeaway y={282}>প্রথম প্রশ্ন ঘাসুড়েকে, সে অবাক!</Takeaway>
    </Figure>
  );
}
