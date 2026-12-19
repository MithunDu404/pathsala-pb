import { CHART_COLORS, polar, sectorPath } from './charts';
import { C, Figure, StageSteps, T, useStages } from './kit';
import { Takeaway } from './scene';
import { Sport } from './things';

const STAGES = [
  { tab: '1. বৃত্ত', take: 'কম্পাসে বৃত্ত, তারপর ব্যাসার্ধ OA', cap: 'কম্পাসের কাঁটা O বিন্দুতে বসিয়ে বৃত্ত আঁকো। O থেকে বাঁ দিকে একটা সোজা দাগ টানো: OA।' },
  { tab: '2. 180°', take: 'ক্রিকেট: ∠AOB = 180°', cap: 'চাঁদার মাঝের দাগ O-তে, 0° দাগ OA-র ওপর। 180° মানে সোজা রেখা, তাই ওপরের অর্ধেকটাই ক্রিকেট।' },
  { tab: '3. 108°', take: 'ফুটবল: OA থেকে 108°', cap: 'চাঁদা উলটে নীচের দিকে বসাও। OA থেকে 108° মেপে একটা দাগ দাও, আর O থেকে সেই দাগ পর্যন্ত রেখা টানো।' },
  { tab: '4. বাকিটা', take: '180° + 108° + 72° = 360°', cap: 'যা পড়ে রইল, সেটাই ব্যাডমিন্টন। মাপতে হলো না, আপনিই 72° হলো। এবার নাম লেখো।' },
];
const CX = 180;
const CY = 122;
const R = 88;

function Protractor({ down }: { down?: boolean }) {
  const r = 106;
  return (
    <g>
      <path d={`M ${CX - r} ${CY} A ${r} ${r} 0 0 ${down ? 0 : 1} ${CX + r} ${CY} Z`} fill="#CFE3FA" opacity={0.55} stroke={C.push} strokeWidth={1.8} />
      {Array.from({ length: 19 }, (_, i) => {
        const deg = down ? 180 + i * 10 : 180 - i * 10;
        const [x1, y1] = polar(CX, CY, r, deg, true);
        const [x2, y2] = polar(CX, CY, r - (i % 3 ? 6 : 11), deg, true);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.push} strokeWidth={1.4} />;
      })}
    </g>
  );
}

export default function FigDrawPie() {
  const { stage, setStage } = useStages(4);
  const [px, py] = polar(CX, CY, R, 288, true);
  const [mx, my] = polar(CX, CY, 106, 288, true);
  const ink = { stroke: C.ink, strokeWidth: 2.4 };
  return (
    <Figure viewBox="0 0 360 288" label="কম্পাস ও চাঁদা দিয়ে চার ধাপে পাই চিত্র আঁকা" caption={STAGES[stage].cap} controls={<StageSteps labels={STAGES.map((s) => s.tab)} stage={stage} onPick={setStage} />}>
      <circle cx={CX} cy={CY} r={R} fill="#FFFEFA" {...ink} />
      {stage >= 1 && <path d={sectorPath(CX, CY, R, 0, 180, true)} fill={CHART_COLORS[0].fill} {...ink} />}
      {stage === 3 && <path d={sectorPath(CX, CY, R, 180, 108, true)} fill={CHART_COLORS[1].fill} {...ink} />}
      {stage === 3 && <path d={sectorPath(CX, CY, R, 288, 72, true)} fill={CHART_COLORS[2].fill} {...ink} />}
      {stage === 1 && <Protractor />}
      {stage === 2 && <Protractor down />}
      <line x1={CX - R} y1={CY} x2={stage ? CX + R : CX} y2={CY} {...ink} />
      {stage === 2 && (
        <g>
          <line x1={CX} y1={CY} x2={px} y2={py} stroke={C.friction} strokeWidth={3} />
          <path d={`M ${CX - 34} ${CY} A 34 34 0 0 0 ${polar(CX, CY, 34, 288, true).join(' ')}`} fill="none" stroke={C.friction} strokeWidth={2.4} />
          <circle cx={mx} cy={my} r={4.5} fill={C.friction} />
          <T x={mx + 10} y={my + 12} size={15} weight={700} color={C.friction}>108°</T>
        </g>
      )}
      {stage === 0 && (
        <g>
          <path d={`M ${CX} ${CY} L 232 28 L ${polar(CX, CY, R, 20, true).join(' ')}`} fill="none" stroke="#6B7280" strokeWidth={6} strokeLinejoin="round" />
          <circle cx={232} cy={26} r={8} fill="#9AA3AF" stroke="#4B5563" strokeWidth={2} />
          <path d={`M ${polar(CX, CY, R, 20, true).join(' ')} l -3 -14 l 9 1 Z`} fill="#F0B429" />
          <T x={250} y={26} size={14} weight={700}>কম্পাস</T>
        </g>
      )}
      {stage === 1 && <T x={CX} y={CY - 40} anchor="middle" size={20} weight={700}>180°</T>}
      {stage === 2 && <T x={CX} y={CY - 38} anchor="middle" size={15} weight={700}>ক্রিকেট 180°</T>}
      {(stage === 1 || stage === 2) && <T x={304} y={stage === 1 ? 44 : 214} anchor="middle" size={14} weight={700} color={C.push}>চাঁদা</T>}
      {stage === 3 && (
        <g>
          <Sport x={CX} y={62} kind="cricket" /><T x={CX} y={101} anchor="middle" size={15} weight={700}>ক্রিকেট 180°</T>
          <Sport x={146} y={146} kind="football" s={0.85} /><T x={146} y={174} anchor="middle" size={14} weight={700}>ফুটবল</T><T x={150} y={191} anchor="middle" size={14} weight={700}>108°</T>
          <Sport x={226} y={144} kind="badminton" s={0.85} /><T x={226} y={174} anchor="middle" size={15} weight={700}>72°</T>
          <T x={258} y={206} size={14} weight={700}>ব্যাডমিন্টন</T>
          <line x1={254} y1={200} x2={240} y2={184} stroke={C.ink2} strokeWidth={1.5} />
        </g>
      )}
      <circle cx={CX} cy={CY} r={4} fill={C.ink} />
      {stage < 3 && <T x={CX + (stage === 2 ? 12 : 2)} y={CY + 19} anchor="start" size={15} weight={700}>O</T>}
      <T x={CX - R - (stage === 1 || stage === 2 ? 28 : 10)} y={CY + 5} anchor="end" size={15} weight={700}>A</T>
      {stage > 0 && <T x={CX + R + (stage === 3 ? 10 : 28)} y={CY + 5} size={15} weight={700}>B</T>}
      <Takeaway y={265}>{STAGES[stage].take}</Takeaway>
    </Figure>
  );
}
