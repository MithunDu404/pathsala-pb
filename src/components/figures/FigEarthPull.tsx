import { Chip } from './art';
import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';
import { Ball, Land, LeafTree, LOOKS, Puff, Rain, Say, Scene, Someone, Takeaway } from './scene';

const CAPTIONS = [
  'বৃষ্টি, পাতা, বল—কেউ স্পর্শ না করলেও সবাই একই দিকে নামে। বেগুনি তীর = পৃথিবীর টান।',
  'বই যত বেশি, নীচের দিকে টান তত বেশি—হাতও তত নেমে যায়।',
];

function Books({ x, y, n }: { x: number; y: number; n: number }) {
  const colors = ['#2F80C9', '#E0567A', '#4E9A4A', '#F0A63C'];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect x={x - 22 + (i % 2) * 3} y={y - 10 * (i + 1)} width={44} height={9} rx={2} fill={colors[i]} />
          <rect x={x - 18 + (i % 2) * 3} y={y - 10 * (i + 1) + 2} width={39} height={4} fill="#FFF9EC" />
        </g>
      ))}
    </g>
  );
}

export default function FigEarthPull() {
  const { stage, setStage } = useStages(2);
  return (
    <Figure viewBox="0 0 360 286" label="বৃষ্টি, পাতা ও বল নীচে পড়ছে; হাতে বই বাড়লে নীচের টান বাড়ে" caption={CAPTIONS[stage]} controls={<StageSteps labels={['সব নীচে নামে', 'বই বাড়ালে']} stage={stage} onPick={setStage} />}>
      {stage === 0 ? (
        <Scene h={244} sky="day">
          <Puff x={64} y={36} s={1.1} tone="grey" />
          <Rain x={26} y={58} w={78} h={96} n={16} />
          <Land y={208} />
          <LeafTree x={190} y={212} s={1.15} />
          <path d="M 222 132 q 12 -8 16 4 q -12 6 -16 -4" fill="#E8A13A" stroke="#B5751C" />
          <Someone x={300} y={214} s={0.95} facing={-1} mood="happy" look={LOOKS.girl} front={[26, -62]} />
          <Ball x={275} y={172} r={10} />
          <Arrow x1={64} y1={126} x2={64} y2={186} color={C.weight} width={6} />
          <Arrow x1={231} y1={144} x2={231} y2={192} color={C.weight} width={6} />
          <Arrow x1={275} y1={184} x2={275} y2={212} color={C.weight} width={6} />
          <T x={64} y={232} anchor="middle" size={14} weight={700}>বৃষ্টি</T>
          <T x={231} y={232} anchor="middle" size={14} weight={700}>পাতা</T>
          <T x={290} y={232} anchor="middle" size={14} weight={700}>বল</T>
        </Scene>
      ) : (
        <Scene h={244} sky="room">
          <rect y={208} width={360} height={40} fill="#D9B17E" />
          <line x1={180} y1={0} x2={180} y2={244} stroke="#fff" strokeWidth={5} />
          <Someone x={62} y={216} mood="happy" look={LOOKS.boy} front={[36, -68]} />
          <Books x={110} y={146} n={1} />
          <Arrow x1={110} y1={154} x2={110} y2={180} color={C.weight} width={6} />
          <Someone x={236} y={216} mood="wow" look={LOOKS.boy} front={[36, -50]} back={[22, -46]} />
          <Books x={284} y={164} n={4} />
          <Arrow x1={284} y1={172} x2={284} y2={234} color={C.weight} width={10} />
          <Say x={92} y={30} lines={['একটা বই—হালকা!']} tail={[70, 96]} />
          <Say x={268} y={30} lines={['উফ, কী টান!']} tail={[246, 96]} />
          <Chip x={110} y={196} color={C.weight}>কম টান</Chip>
          <Chip x={326} y={204} color={C.weight}>বেশি</Chip>
        </Scene>
      )}
      <Takeaway y={267}>ছোঁয়া ছাড়াই পৃথিবী টানে = অভিকর্ষ</Takeaway>
    </Figure>
  );
}
