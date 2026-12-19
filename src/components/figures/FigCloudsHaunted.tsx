import { C, Figure, T } from './kit';
import { House, Land, LOOKS, Puff, Scene, Someone, Takeaway, Think } from './scene';
import { Word } from './story';

export default function FigCloudsHaunted() {
  return (
    <Figure viewBox="0 0 360 292" label="মনমরা ছেলেটি বাড়ি ছেড়ে যাচ্ছে, মাথায় ঘুরছে মেঘের প্রশ্ন" caption="মাথা নিচু, পা চলছে, কিন্তু মন পড়ে আছে একটাই প্রশ্নে: মেঘ গেল কোথায়?">
      <Scene h={252} sky="dawn">
        <Land y={186} kind="dry" h={80} />
        <House x={62} y={194} s={0.82} />
        <path d="M 62 196 Q 130 208 180 222 T 370 226 V 250 Q 250 252 170 242 T 50 200 Z" fill="#CFA567" />
        <Someone x={176} y={236} s={1.1} legs="walk" mood="sad" look={LOOKS.seeker} front={[12, -42]} back={[-13, -44]} />
        <Think x={232} y={54} w={232} h={92} from={[190, 112]}>
          <Puff x={160} y={40} s={0.6} tone="grey" />
          <Puff x={232} y={34} s={0.7} tone="grey" />
          <Puff x={304} y={40} s={0.6} tone="grey" />
          <T x={232} y={72} anchor="middle" size={15} weight={700}>Where did</T>
          <T x={232} y={90} anchor="middle" size={15} weight={700}>the clouds go?</T>
        </Think>
        <path d="M 148 122 q -12 12 -2 24 M 214 118 q 12 12 4 24" stroke={C.weight} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Word x={282} y={140} en="haunted" />
        <T x={282} y={166} anchor="middle" size={14} weight={600}>বারবার মনে এল</T>
        <Word x={282} y={194} en="dejectedly" />
        <T x={282} y={219} anchor="middle" size={14} weight={600}>মনমরা হয়ে</T>
      </Scene>
      <Takeaway y={272}>প্রশ্নটা তার পিছু ছাড়ল না</Takeaway>
    </Figure>
  );
}
