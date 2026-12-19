import { C, Figure, T } from './kit';
import { Land, LOOKS, Puff, Say, Scene, Someone, Takeaway, Think } from './scene';

export default function FigCloudsLostChild() {
  return (
    <Figure viewBox="0 0 360 304" label="সন্তান-হারা মানুষ আর মেঘ-খোঁজা ছেলে: একই রকম খোঁজ" caption="বাঁ দিকে এক বাবা হারানো সন্তানকে খুঁজছেন। ডান দিকে ছেলেটি মেঘকে খুঁজছে ঠিক সেভাবেই।">
      {[0, 184].map((x, i) => (
        <Scene key={x} x={x} w={176} h={264} sky={i ? 'hot' : 'day'}>
          <Land x={x} w={176} y={222} kind="dry" h={50} />
          <Think x={x + 88} y={42} w={120} h={70} from={[x + 30, 128]}>
            {i ? <Puff x={x + 88} y={44} s={0.95} tone="grey" face="sad" /> : <Someone x={x + 86} y={74} s={0.55} mood="sad" look={LOOKS.girl} shadow={false} />}
          </Think>
          <Someone x={x + 46} y={250} s={i ? 0.84 : 0.94} mood="sad" look={i ? LOOKS.seeker : LOOKS.uncle} front={[28, -84]} />
          <Someone x={x + 140} y={250} s={0.94} facing={-1} mood={i ? 'wow' : 'think'} look={i ? LOOKS.grasscutter : LOOKS.mother} />
          <Say x={x + 104} y={108} lines={i ? ['Seen the', 'clouds?'] : ['Seen my', 'child?']} tail={[x + 62, 160]} />
        </Scene>
      ))}
      <circle cx={180} cy={196} r={20} fill="#FEF3C7" stroke={C.highlight} strokeWidth={2} />
      <T x={180} y={201} anchor="middle" size={14} weight={700}>like</T>
      <Takeaway y={284}>তার চোখে মেঘ যেন হারানো শিশু</Takeaway>
    </Figure>
  );
}
