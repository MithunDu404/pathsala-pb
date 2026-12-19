import { Figure } from './kit';
import { Takeaway } from './scene';
import { SentenceTrain } from './story';

export default function FigContinuousTrain() {
  return (
    <Figure viewBox="0 0 360 234" label="Future Continuous বাক্যের রেলগাড়ি: Subject, shall/will, be, verb-ing" caption="চারটি কামরা সব সময় এই ক্রমেই জোড়া লাগে। নীচে প্রতিটি কামরার শব্দ মিলিয়ে পড়ো।">
      <SentenceTrain y={2} parts={[['Subject', 'কে'], ['shall/will', 'ভবিষ্যৎ'], ['be', 'থাকবে'], ['verb + ing', 'চলছে']]} rows={[['We', 'shall', 'be', 'waiting'], ['The farmers', 'will', 'be', 'ploughing'], ['She', 'will', 'be', 'watering']]} />
      <Takeaway y={212}>be আর -ing, দুটোই চাই</Takeaway>
    </Figure>
  );
}
