import { Figure } from './kit';
import { Takeaway } from './scene';
import { SentenceTrain } from './story';

export default function FigPerfectTrain() {
  return (
    <Figure viewBox="0 0 360 234" label="Future Perfect বাক্যের রেলগাড়ি: Subject, shall/will, have, past participle" caption="তৃতীয় কামরায় be-এর বদলে have, আর শেষে verb-এর তৃতীয় রূপ (V3)।">
      <SentenceTrain y={2} parts={[['Subject', 'কে'], ['shall/will', 'ভবিষ্যৎ'], ['have', 'শেষ'], ['V3', 'তৃতীয় রূপ']]} rows={[['We', 'shall', 'have', 'finished'], ['The boy', 'will', 'have', 'reached'], ['The clouds', 'will', 'have', 'crossed']]} />
      <Takeaway y={212}>will-এর পর সব সময় have, কখনও has নয়</Takeaway>
    </Figure>
  );
}
