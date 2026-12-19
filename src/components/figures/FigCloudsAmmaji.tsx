import { Figure } from './kit';
import { House, Land, LOOKS, Say, Scene, Someone, Takeaway } from './scene';
import { Word } from './story';

export default function FigCloudsAmmaji() {
  return (
    <Figure viewBox="0 0 360 292" label="সকালে ছেলেটি আম্মাজিকে মেঘের কথা জিজ্ঞাসা করছে" caption="সকালবেলা সবার আগে আম্মাজিকেই প্রশ্ন। তাঁর মনে হলো, এ কেমন বোকা প্রশ্ন!">
      <Scene h={252} sky="dawn">
        <House x={182} y={184} s={1.15} />
        <Land y={184} kind="dry" h={80} />
        <Someone x={72} y={234} s={0.98} mood="think" look={LOOKS.seeker} front={[26, -92]} />
        <Someone x={288} y={238} s={1.2} facing={-1} mood="cross" look={LOOKS.mother} front={[14, -48]} back={[-22, -56]} />
        <g transform="translate(180 230)">
          <rect x={-34} y={0} width={68} height={6} rx={3} fill="#9B6B43" /><path d="M -26 6 V 20 M 26 6 V 20" stroke="#9B6B43" strokeWidth={5} />
          <ellipse cx={-10} cy={-2} rx={17} ry={4.5} fill="#DDE3E8" stroke="#9AA5AE" /><ellipse cx={-10} cy={-5} rx={11} ry={3.4} fill="#E7B661" />
          <path d="M 14 -14 h 12 l -2 14 h -8 Z" fill="#B9D9EA" stroke="#7FA9BF" />
        </g>
        <Say x={92} y={42} lines={['Ammaji, where have', 'the clouds gone?']} tail={[88, 118]} size={13} />
        <Say x={274} y={58} lines={['Have you lost', 'your mind, boy?']} tail={[278, 100]} size={13} />
        <Word x={180} y={204} en="breakfast" />
      </Scene>
      <Takeaway y={272}>উত্তর নয়, পেল শুধু তাড়া</Takeaway>
    </Figure>
  );
}
