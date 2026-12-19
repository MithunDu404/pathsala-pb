import { Figure, T } from './kit';
import { House, Land, LeafTree, LOOKS, Puff, Rain, Scene, Someone, Sun, Takeaway, Think } from './scene';
import { Word } from './story';

export default function FigCloudsMorning() {
  return (
    <Figure viewBox="0 0 360 302" label="সকালে আকাশ ফাঁকা, উঠোন শুকনো, ছেলেটি অবাক" caption="বুদ্‌বুদে তার আশা: ঝমঝম বৃষ্টি। আর চোখের সামনে শুকনো উঠোন, ফাঁকা আকাশ।">
      <Scene h={262} sky="day">
        <Sun x={322} y={34} r={17} />
        <Land y={196} kind="dry" h={80} />
        <House x={296} y={206} s={0.95} />
        <LeafTree x={216} y={208} s={0.72} tone="dusty" />
        <Someone x={96} y={248} s={1.1} mood="sad" look={LOOKS.seeker} front={[18, -50]} back={[-18, -50]} />
        <Think x={92} y={56} w={164} h={94} from={[98, 122]} bg="#DCE7EE">
          <Puff x={62} y={40} s={0.7} tone="dark" />
          <Puff x={122} y={40} s={0.7} tone="dark" />
          <Rain x={36} y={54} w={112} h={18} n={14} />
          <T x={92} y={95} anchor="middle" size={14} weight={700}>ভেবেছিল বৃষ্টি হবে</T>
        </Think>
        <Word x={262} y={92} en="clear and empty" />
        <Word x={252} y={236} en="not a trace of rain" />
      </Scene>
      <Takeaway y={282}>মেঘ চলে গেছে, এক ফোঁটাও ঝরেনি</Takeaway>
    </Figure>
  );
}
