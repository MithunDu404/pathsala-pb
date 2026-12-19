import { polar, sectorPath } from './charts';
import { C, Figure, RightAngle, StageSteps, T, useStages } from './kit';
import { Takeaway } from './scene';

const STAGES = [
  { tab: '1/2 অংশ', parts: 2, angle: 180, cap: 'রুটির অর্ধেক নিলে কেন্দ্রে কোণও পুরো 360°-এর অর্ধেক।' },
  { tab: '1/4 অংশ', parts: 4, angle: 90, cap: 'চার ভাগের এক ভাগ নিলে কোণও 360°-এর চার ভাগের এক ভাগ। ঠিক একটা সমকোণ!' },
  { tab: '1/10 অংশ', parts: 10, angle: 36, cap: 'দশ ভাগের এক ভাগ ছোটো ফালি, তাই কোণও ছোটো।' },
];
const CX = 130;
const CY = 124;
const R = 98;

export default function FigCentralAngle() {
  const { stage, setStage } = useStages(3);
  const s = STAGES[stage];
  const [ax, ay] = polar(CX, CY, R, 0, true);
  const [bx, by] = polar(CX, CY, R, s.angle, true);
  const ring = stage === 2 ? 50 : 34;
  const [p1x, p1y] = polar(CX, CY, ring, 0, true);
  const [p2x, p2y] = polar(CX, CY, ring, s.angle, true);
  const [lx, ly] = polar(CX, CY, stage === 2 ? 74 : 60, s.angle / 2, true);
  return (
    <Figure viewBox="0 0 360 288" label={`রুটির ${s.tab} নিলে কেন্দ্রীয় কোণ ${s.angle}°`} caption={s.cap} controls={<StageSteps labels={STAGES.map((i) => i.tab)} stage={stage} onPick={setStage} />}>
      <circle cx={CX} cy={CY} r={R + 12} fill="#E6EAF0" stroke="#B9C2CE" strokeWidth={2} />
      <circle cx={CX} cy={CY} r={R} fill="#F3D6A0" stroke="#B5823A" strokeWidth={2} />
      {[[-50, 30], [-20, 62], [-62, -18], [26, 54], [-34, -50], [50, 34], [8, 80]].map(([dx, dy]) => <circle key={dx} cx={CX + dx} cy={CY + dy} r={5} fill="#DDA95C" opacity={0.7} />)}
      {Array.from({ length: s.parts }, (_, i) => { const [x, y] = polar(CX, CY, R, (i * 360) / s.parts, true); return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="#A87A36" strokeDasharray="4 4" />; })}
      <path d={sectorPath(CX, CY, R, 0, s.angle, true)} fill="#8FBDF2" stroke={C.push} strokeWidth={3} strokeLinejoin="round" />
      {s.angle === 90 ? <RightAngle cx={CX} cy={CY} ax={ax} ay={ay} bx={bx} by={by} size={20} color={C.ink} width={2.6} /> : <path d={`M ${p1x} ${p1y} A ${ring} ${ring} 0 0 0 ${p2x} ${p2y}`} fill="none" stroke={C.ink} strokeWidth={2.6} />}
      <T x={lx} y={ly + 7} anchor="middle" size={stage === 2 ? 18 : 22} weight={700}>{`${s.angle}°`}</T>
      <circle cx={CX} cy={CY} r={4} fill={C.ink} />
      <T x={CX - 4} y={CY + 22} anchor="middle" size={14} weight={700}>কেন্দ্র</T>
      <T x={302} y={36} anchor="middle" size={14}>পুরো রুটি</T>
      <T x={302} y={60} anchor="middle" size={22} weight={700}>360°</T>
      <T x={302} y={108} anchor="middle" size={14}>নিলাম</T>
      <T x={302} y={134} anchor="middle" size={22} weight={700} color={C.push}>{`1/${s.parts}`}</T>
      <T x={302} y={182} anchor="middle" size={14}>কোণ</T>
      <T x={302} y={208} anchor="middle" size={22} weight={700} color={C.highlight}>{`${s.angle}°`}</T>
      <Takeaway y={264} size={16}>{`1/${s.parts} × 360° = ${s.angle}°`}</Takeaway>
    </Figure>
  );
}
