import { C, Figure, StageSteps, T, useStages } from './kit';
import { Takeaway } from './scene';

function TallyMarks({ x, y, count }: { x: number; y: number; count: number }) {
  const bundles = Math.floor(count / 5);
  const rem = count % 5;
  const bundleW = 34;

  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: bundles }, (_, bi) => {
        const bx = bi * bundleW;
        return (
          <g key={`b-${bi}`}>
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={bx + i * 6} y1={-9} x2={bx + i * 6} y2={9} stroke={C.ink} strokeWidth={2.2} strokeLinecap="round" />
            ))}
            <line x1={bx - 3} y1={8} x2={bx + 21} y2={-8} stroke={C.push} strokeWidth={2.3} strokeLinecap="round" />
          </g>
        );
      })}
      {Array.from({ length: rem }, (_, ri) => {
        const rx = bundles * bundleW + ri * 6;
        return <line key={`r-${ri}`} x1={rx} y1={-9} x2={rx} y2={9} stroke={C.ink} strokeWidth={2.2} strokeLinecap="round" />;
      })}
    </g>
  );
}

const ROWS = [[1, 2], [2, 4], [3, 8], [4, 6]];
const RAW = [4, 1, 3, 2, 4, 4, 3, 3, 1, 2, 3, 3, 2, 4, 3, 2, 4, 3, 3, 4];
const TINT = ['#CFE3FA', '#CDEBDB', '#FBE6B4', '#F8CFC4'];
const STAGES = [
  { tab: '1. এলোমেলো', take: 'কাঁচা তথ্য: কিছুই গোছানো নয়', cap: '20 জন বন্ধু কে ক-টি পুতুল বানিয়েছে, তা যেমন শোনা তেমনই লেখা। একবারে বলা যায় না, কতজন 3টি করে বানিয়েছে।' },
  { tab: '2. দাগ কাটো', take: 'চারটি খাড়া দাগ, 5 নম্বরটি আড়াআড়ি', cap: 'একটি করে সংখ্যা পড়ো আর ঠিক সারিতে একটি দাগ দাও। 5টি হলেই একটি আঁটি।' },
  { tab: '3. গুনে লেখো', take: '2 + 4 + 8 + 6 = 20, মিলে গেল!', cap: 'আঁটি ধরে 5, 6, 7, 8… গুনে সংখ্যা বসাও। যোগফল 20 হলে বুঝবে কেউ বাদ পড়েনি।' },
];

export default function FigTallyTable() {
  const { stage, setStage } = useStages(3);
  return (
    <Figure viewBox="0 0 360 290" label="কাঁচা তথ্য থেকে ট্যালি মার্ক ও পরিসংখ্যা বিভাজন তালিকা" caption={STAGES[stage].cap} controls={<StageSteps labels={STAGES.map((s) => s.tab)} stage={stage} onPick={setStage} />}>
      {stage === 0 ? (
        <g>
          <rect x={2} y={2} width={356} height={242} rx={12} fill="#EFE6D2" />
          {RAW.map((n, i) => (
            <g key={i} transform={`translate(${46 + (i % 5) * 67} ${36 + Math.floor(i / 5) * 58}) rotate(${((i * 37) % 23) - 11})`}>
              <rect x={-21} y={-21} width={42} height={42} rx={5} fill={TINT[n - 1]} stroke="#8A8578" />
              <T x={0} y={8} anchor="middle" size={23} weight={700}>{String(n)}</T>
            </g>
          ))}
        </g>
      ) : (
        <g>
          <rect x={2} y={2} width={356} height={242} rx={12} fill="#FFFEFA" stroke="#CFC7B6" />
          <T x={58} y={22} anchor="middle" size={14} weight={700}>ক-টি</T><T x={58} y={39} anchor="middle" size={14} weight={700}>পুতুল</T>
          <T x={180} y={31} anchor="middle" size={14} weight={700}>ট্যালি মার্ক</T>
          {stage === 2 && <T x={308} y={31} anchor="middle" size={14} weight={700}>কতজন</T>}
          {ROWS.map(([n, count], i) => {
            const y = 48 + i * 40;
            return (
              <g key={n}>
                <rect x={3} y={y} width={354} height={39} fill={TINT[i]} opacity={0.75} />
                <T x={58} y={y + 27} anchor="middle" size={19} weight={700}>{String(n)}</T>
                <TallyMarks x={142} y={y + 20} count={count} />
                {stage === 2 && <T x={308} y={y + 27} anchor="middle" size={19} weight={700} color={C.highlight}>{String(count)}</T>}
              </g>
            );
          })}
          <T x={58} y={232} anchor="middle" size={15} weight={700}>মোট</T>
          {stage === 2 ? <T x={308} y={233} anchor="middle" size={20} weight={700} color={C.support}>20 ✓</T> : <T x={180} y={231} anchor="middle" size={14} color={C.ink2}>20টি সংখ্যা, 20টি দাগ</T>}
        </g>
      )}
      <Takeaway y={266}>{STAGES[stage].take}</Takeaway>
    </Figure>
  );
}
