import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';
import { Ball, Land, LOOKS, Puff, Scene, Someone, Takeaway } from './scene';

const STAGES = [
  { tab: '1. উঠছে', y: 128, v: -44, mood: 'happy', take: 'ওপরে উঠছে, কিন্তু বেগ কমছে', cap: 'বেগ (নীল) ওপরের দিকে, টান (বেগুনি) নীচের দিকে। উলটো টানে বেগ কমে যাচ্ছে।' },
  { tab: '2. থামল', y: 46, v: 0, mood: 'wow', take: 'এক মুহূর্তের জন্য বেগ 0', cap: 'সবচেয়ে উঁচুতে বেগ শূন্য। কিন্তু দেখো, বেগুনি তীর তখনও আছে—টান থামেনি!' },
  { tab: '3. নামছে', y: 112, v: 44, mood: 'glad', take: 'নীচে নামছে, বেগ বাড়ছে', cap: 'এবার বেগ আর টান দুটোই নীচের দিকে। তাই বেগ বাড়তে বাড়তে পাথর হাতে ফিরে আসে।' },
] as const;

export default function FigThrowUp() {
  const { stage, setStage } = useStages(3);
  const s = STAGES[stage];
  return (
    <Figure viewBox="0 0 360 336" label="সোজা ওপরে ছোড়া পাথর ওঠে, থামে, ফিরে আসে" caption={s.cap} controls={<StageSteps labels={STAGES.map((i) => i.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={294} sky="day">
        <Puff x={60} y={54} s={0.9} />
        <Puff x={312} y={84} s={0.7} />
        <Land y={266} />
        <Someone x={150} y={276} mood={s.mood} look={LOOKS.boy} front={[30, -96]} back={[24, -92]} />
        <line x1={180} y1={46} x2={180} y2={168} stroke="#8A8578" strokeWidth={2} strokeDasharray="5 5" />
        <Ball x={180} y={s.y} r={12} color="#7A7F88" />
        {s.v !== 0 && <Arrow x1={180} y1={s.y + Math.sign(s.v) * 14} x2={180} y2={s.y + Math.sign(s.v) * 14 + s.v} color={C.push} width={7} />}
        <T x={150} y={s.y + (s.v > 0 ? 40 : s.v < 0 ? -24 : 6)} anchor="end" size={15} weight={700} color={C.push}>{s.v === 0 ? 'বেগ = 0' : 'বেগ'}</T>
        <Arrow x1={212} y1={s.y - 6} x2={212} y2={s.y + 54} color={C.weight} width={8} />
        <T x={226} y={s.y + 24} size={15} weight={700} color={C.weight}>পৃথিবীর টান</T>
      </Scene>
      <Takeaway y={316}>{s.take}</Takeaway>
    </Figure>
  );
}
