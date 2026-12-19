import { C, Figure, T } from './kit';
import { Hut, LeafTree, LOOKS, Puddle, Scene, Someone, Sun, Takeaway } from './scene';
import { Word } from './story';

export default function FigCloudsReturn() {
  return (
    <Figure viewBox="0 0 360 296" label="ফেরার পথে মাটির ঘরের কাছে ঠান্ডা হাওয়া ও ভেজা মাটি" caption="রোদ এখনও কড়া। তবু মাটির ঘরের কাছে এসেই হাওয়াটা ঠান্ডা, পায়ের নীচে মাটি ভেজা।">
      <Scene h={256} sky="hot">
        <rect x={170} width={190} height={200} fill="#BFE3F7" opacity={0.65} />
        <Sun x={54} y={42} r={20} hot />
        <path d="M 0 186 H 170 V 260 H 0 Z" fill="#E2BE85" />
        <path d="M 170 186 H 360 V 260 H 170 Z" fill="#9A7448" />
        <path d="M 0 186 H 170" stroke="#CFA567" strokeWidth={4} /><path d="M 170 186 H 360" stroke="#7FB35E" strokeWidth={5} />
        <LeafTree x={30} y={190} s={0.5} tone="dusty" />
        <Hut x={300} y={190} s={1.05} />
        <g stroke={C.air} strokeWidth={3} fill="none" strokeLinecap="round">
          <path d="M 262 72 H 206 q -12 0 -12 -9 q 0 -8 9 -8 q 8 0 8 7" /><path d="M 276 88 H 192" /><path d="M 258 104 H 210 q -10 0 -10 8 q 0 7 8 7" />
        </g>
        <Puddle x={252} y={234} w={60} />
        <Puddle x={330} y={222} w={44} />
        {[84, 112, 140].map((x) => <ellipse key={x} cx={x - 40} cy={236} rx={7} ry={3} fill="#C39A5C" />)}
        <Someone x={186} y={240} s={1.1} legs="walk" mood="wow" look={LOOKS.seeker} front={[18, -62]} back={[-20, -56]} />
        <Word x={282} y={30} en="nip in the air" />
        <T x={282} y={55} anchor="middle" size={14} weight={600}>হাওয়ায় ঠান্ডা ভাব</T>
        <Word x={296} y={204} en="damp" bn="ভেজা" />
        <T x={84} y={214} anchor="middle" size={14} weight={600}>শুকনো, গরম</T>
      </Scene>
      <Takeaway y={276}>মাটি জানাচ্ছে: মেঘ এসেছিল!</Takeaway>
    </Figure>
  );
}
