import { Arrow, C, Figure, StageSteps, T, useStages } from './kit';
import { Balloon, Kind } from './electric';
import { LOOKS, Scene, Someone, Takeaway } from './scene';

const STAGES = [
  { tab: '1. না ঘষে', take: 'টানও নেই, ঠেলাও নেই', cap: 'দুটি বেলুন পাশাপাশি চুপচাপ ঝুলছে।' },
  { tab: '2. ঘষা দুই বেলুন', take: 'একই জাতের আধান → বিকর্ষণ', cap: 'একই সোয়েটারে ঘষায় দুটি বেলুনেই একই জাতের আধান। তাই তারা একে অন্যকে ঠেলে সরিয়ে দিচ্ছে।' },
  { tab: '3. বেলুন ও সোয়েটার', take: 'ভিন্ন জাতের আধান → আকর্ষণ', cap: 'বেলুন আর সোয়েটারে দুই জাতের আধান। তাই বেলুন সোয়েটারের গায়ে লেগেই থাকে।' },
];

export default function FigBalloons() {
  const { stage, setStage } = useStages(3);
  return (
    <Figure viewBox="0 0 360 292" label="ঘষা বেলুনের আকর্ষণ ও বিকর্ষণ" caption={STAGES[stage].cap} controls={<StageSteps labels={STAGES.map((s) => s.tab)} stage={stage} onPick={setStage} />}>
      <Scene h={248} sky="room">
        {stage < 2 ? (
          <g>
            <rect x={60} y={14} width={240} height={10} rx={4} fill="#A97A47" />
            <path d={stage ? 'M 150 24 Q 128 70 108 108 M 210 24 Q 232 70 252 108' : 'M 150 24 V 112 M 210 24 V 112'} stroke="#5F5A4F" strokeWidth={2} fill="none" />
            <Balloon x={stage ? 98 : 150} y={stage ? 142 : 146} tilt={stage ? 20 : 0} charged={stage > 0} />
            <Balloon x={stage ? 262 : 210} y={stage ? 142 : 146} tilt={stage ? -20 : 0} color="#2F9A8A" charged={stage > 0} />
            {stage === 1 && (
              <g>
                <Arrow x1={172} y1={146} x2={134} y2={146} color={C.friction} width={7} />
                <Arrow x1={188} y1={146} x2={226} y2={146} color={C.friction} width={7} />
                <T x={180} y={122} anchor="middle" size={16} weight={700} color={C.friction}>ঠেলা!</T>
              </g>
            )}
            <T x={180} y={218} anchor="middle" size={15} weight={700}>{stage ? 'দুটিতেই হলুদ: একই জাত' : 'পাশাপাশি, শান্ত'}</T>
          </g>
        ) : (
          <g>
            <Someone x={132} y={354} s={2.5} mood="glad" look={{ ...LOOKS.boy, shirt: '#E9862F' }} front={[8, -44]} />
            {[[112, 186], [138, 206], [118, 226], [146, 180], [150, 232]].map(([x, y]) => <Kind key={x} x={x} y={y} kind="square" />)}
            <Balloon x={196} y={196} tilt={8} charged s={1.25} />
            <Arrow x1={292} y1={196} x2={240} y2={196} color={C.support} width={7} />
            <T x={300} y={186} anchor="middle" size={16} weight={700} color={C.support}>টান</T>
            <T x={282} y={60} anchor="middle" size={15} weight={700}>সোয়েটার: বেগুনি</T>
            <T x={282} y={82} anchor="middle" size={15} weight={700}>বেলুন: হলুদ</T>
          </g>
        )}
      </Scene>
      <Takeaway y={270}>{STAGES[stage].take}</Takeaway>
    </Figure>
  );
}
