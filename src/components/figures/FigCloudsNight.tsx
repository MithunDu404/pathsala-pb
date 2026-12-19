import { Figure, StageSteps, useStages } from './kit';
import { Bolt, Moon, Puff, Scene, Stars, Takeaway } from './scene';
import { Bed, Word } from './story';

const STAGES = [
  { tab: '1. ঘুমোনোর সময়', take: 'আকাশ পরিষ্কার, তারায় ভরা', cap: 'ছেলেটি যখন ঘুমোতে গেল, তখন আকাশে একটিও মেঘ নেই।' },
  { tab: '2. মাঝরাতে', take: 'ঘন কালো মেঘ, গুড়গুড় শব্দ', cap: 'মাঝরাতে ঘুম ভেঙে সে দেখে, বিদ্যুতের আলোয় আকাশ জুড়ে কালো মেঘ!' },
];

export default function FigCloudsNight() {
  const { stage, setStage } = useStages(2);
  const s = STAGES[stage];
  return (
    <Figure viewBox="0 0 360 282" label="রাতের আকাশ: আগে তারা, মাঝরাতে মেঘ" caption={s.cap} controls={<StageSteps labels={STAGES.map((i) => i.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={242} sky="night">
        {stage === 0 ? (
          <g>
            <Stars h={160} n={44} />
            <Moon x={300} y={42} r={20} />
            <Word x={110} y={70} en="full of stars" bn="তারায় ভরা" />
          </g>
        ) : (
          <g>
            <rect width={360} height={242} fill="#B9C8F2" opacity={0.2} />
            <Puff x={60} y={44} s={1.5} tone="dark" />
            <Puff x={300} y={40} s={1.6} tone="dark" />
            <Puff x={178} y={52} s={1.8} tone="dark" />
            <Bolt x={84} y={62} s={1.5} />
            <Bolt x={284} y={62} s={1.6} />
            <Word x={180} y={98} en="dense and black" />
            <Word x={294} y={152} en="rumbling" bn="গর্জন" />
          </g>
        )}
        <rect y={212} width={360} height={34} fill="#54463A" />
        <Bed x={180} y={228} s={1.15} awake={stage === 1} />
      </Scene>
      <Takeaway y={262}>{s.take}</Takeaway>
    </Figure>
  );
}
