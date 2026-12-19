import { Figure } from './kit';
import { Land, LeafTree, LOOKS, PersianWheel, Say, Scene, Someone, Takeaway } from './scene';

export default function FigCloudsOldMan() {
  return (
    <Figure viewBox="0 0 360 312" label="রহটের পাশে দেয়ালে বসা বৃদ্ধ ছেলেটিকে উত্তর দিচ্ছেন" caption="এবার কেউ অবাক হলেন না। বৃদ্ধ মন দিয়ে দেখলেন, তারপর একটা ভাবার মতো উত্তর দিলেন।">
      <Scene h={272} sky="hot">
        <Land y={200} kind="grass" h={90} />
        <LeafTree x={196} y={216} s={1.25} />
        <PersianWheel x={182} y={196} r={30} />
        <rect x={252} y={208} width={96} height={42} rx={3} fill="#B9815A" />
        <path d="M 252 222 H 348 M 252 236 H 348 M 276 208 V 222 M 312 208 V 222 M 264 222 V 236 M 296 222 V 236 M 328 222 V 236" stroke="#94603D" strokeWidth={1.6} />
        <Someone x={300} y={254} s={1.1} facing={-1} legs="sit" mood="happy" look={LOOKS.elder} front={[26, -72]} />
        <Someone x={66} y={256} s={1.05} mood="think" look={LOOKS.seeker} front={[14, -58]} />
        <Say x={72} y={100} lines={['Did the clouds', 'come here?']} tail={[80, 146]} size={13} />
        <Say x={226} y={42} lines={['Son, when the clouds come,', 'the earth and the sky', 'know of their coming.']} tail={[288, 132]} size={13} />
      </Scene>
      <Takeaway y={292}>মেঘ এলে মাটি আর আকাশই বলে দেয়</Takeaway>
    </Figure>
  );
}
