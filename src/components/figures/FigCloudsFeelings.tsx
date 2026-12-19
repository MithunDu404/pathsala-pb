import { C, Figure, T } from './kit';
import type { Mood } from './scene';
import { Takeaway } from './scene';
import { FaceDisc } from './story';

const ROWS: { x: number; mood: Mood; en: string; bn: string; color: string }[] = [
  { x: 92, mood: 'sad', en: 'surprised and saddened', bn: 'সকালে ফাঁকা আকাশ', color: '#2563EB' },
  { x: 46, mood: 'sad', en: 'dejected', bn: 'আম্মাজির বকুনি', color: '#2563EB' },
  { x: 60, mood: 'cross', en: 'disappointed', bn: 'ঘাসুড়ে কিছুই বোঝেনি', color: '#2563EB' },
  { x: 232, mood: 'happy', en: 'refreshed', bn: 'রহটের ঠান্ডা জল', color: '#059669' },
  { x: 262, mood: 'wow', en: 'open-mouthed', bn: 'দশ বছর বৃষ্টি নেই শুনে', color: '#D97706' },
  { x: 320, mood: 'glad', en: 'a wave of happiness', bn: 'ধোয়া গাছ, ভেজা পথ', color: '#059669' },
];
const rowY = (i: number) => 62 + i * 54;

export default function FigCloudsFeelings() {
  return (
    <Figure viewBox="0 0 360 410" label="গল্পের শুরু থেকে শেষ: ছেলেটির মনের ওঠানামা" caption="মুখ যত বাঁ দিকে, মন তত খারাপ; যত ডান দিকে, মন তত ভালো। ওপর থেকে নীচে পড়ো।">
      <rect x={2} y={2} width={176} height={366} rx={14} fill="#E6EDF8" />
      <rect x={182} y={2} width={176} height={366} rx={14} fill="#E9F7EC" />
      <T x={90} y={24} anchor="middle" size={14.5} weight={700} color={C.push}>← মন খারাপ</T>
      <T x={270} y={24} anchor="middle" size={14.5} weight={700} color={C.support}>মন ভালো →</T>
      <polyline points={ROWS.map((r, i) => `${r.x},${rowY(i)}`).join(' ')} fill="none" stroke="#B8AE98" strokeWidth={4} strokeLinejoin="round" />
      {ROWS.map((r, i) => {
        const right = r.x < 180;
        const tx = right ? r.x + 32 : r.x - 32;
        return (
          <g key={r.en}>
            <FaceDisc x={r.x} y={rowY(i)} r={23} mood={r.mood} ring={r.color} />
            <T x={tx} y={rowY(i) - 2} anchor={right ? 'start' : 'end'} size={14.5} weight={700} halo={right ? '#EEF3F5' : '#E9F2EF'}>{r.en}</T>
            <T x={tx} y={rowY(i) + 16} anchor={right ? 'start' : 'end'} size={14} color={C.ink2} halo={right ? '#EEF3F5' : '#E9F2EF'}>{r.bn}</T>
          </g>
        );
      })}
      <Takeaway y={390}>শুরু মনখারাপে, শেষ আনন্দে</Takeaway>
    </Figure>
  );
}
