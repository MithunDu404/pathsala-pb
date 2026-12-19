import { Figure, T } from './kit';
import { Land, LeafTree, LOOKS, Puddle, Scene, Someone, Sun, Takeaway } from './scene';
import { Word } from './story';

export default function FigCloudsWashed() {
  return (
    <Figure viewBox="0 0 360 300" label="সকালের ধুলোমাখা গাছ আর এখনকার ধোয়া গাছ" caption="একই পথ, একই গাছ। সকালে ছিল ধুলোর চাদর, এখন যেন সদ্য স্নান করে এসেছে।">
      <Scene w={176} h={260} sky="hot">
        <T x={88} y={24} anchor="middle" size={15} weight={700}>সকালে</T>
        <Sun x={148} y={54} r={12} />
        <Land w={176} y={204} kind="dry" h={60} />
        <LeafTree x={106} y={216} s={1.02} tone="dusty" />
        <g fill="#C9B27E" opacity={0.75}>{[[64, 130], [150, 146], [84, 90], [134, 100], [60, 180], [156, 190]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2.6} />)}</g>
        <Someone x={38} y={246} s={0.86} mood="sad" look={LOOKS.seeker} legs="walk" />
        <Word x={104} y={236} en="draped in dust" />
      </Scene>
      <Scene x={184} w={176} h={260} sky="day">
        <T x={272} y={24} anchor="middle" size={15} weight={700}>এখন</T>
        <Land x={184} w={176} y={204} kind="wet" h={60} />
        <LeafTree x={306} y={216} s={1.02} tone="fresh" drops />
        <Puddle x={244} y={250} w={52} />
        <Someone x={222} y={246} s={0.94} facing={1} mood="glad" look={LOOKS.seeker} front={[30, -98]} back={[-24, -98]} />
        <Word x={300} y={236} en="freshly bathed" />
      </Scene>
      <Takeaway y={280}>a wave of happiness = আনন্দের ঢেউ</Takeaway>
    </Figure>
  );
}
