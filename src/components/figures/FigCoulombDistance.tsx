import { Arrow, C, Dim, Figure, T } from './kit';
import { Charge, Takeaway } from './scene';

const ROWS = [
  { title: 'কাছে', gap: 70, len: 88, w: 13, r: 'r', force: 'F', bg: '#FCEBE9' },
  { title: 'দূরে', gap: 140, len: 22, w: 6, r: '2r', force: 'F/4', bg: '#FFFEFA' },
];

export default function FigCoulombDistance() {
  return (
    <Figure viewBox="0 0 360 306" label="দুটি আধান কাছে থাকলে তড়িৎ বল বেশি, দূরে থাকলে কম" caption="দূরত্ব 2 গুণ হতেই ঠেলার তীর চার ভাগের এক ভাগ! মহাকর্ষের মতোই দূরত্বের বর্গ কাজ করছে।">
      {ROWS.map((row, i) => {
        const y = 4 + i * 130;
        const a = 180 - row.gap / 2;
        const b = 180 + row.gap / 2;
        return (
          <g key={row.title}>
            <rect x={2} y={y} width={356} height={120} rx={14} fill={row.bg} stroke="#E0CFC9" />
            <T x={18} y={y + 26} size={17} weight={700}>{row.title}</T>
            <Arrow x1={a - 20} y1={y + 58} x2={a - 20 - row.len} y2={y + 58} color={C.friction} width={row.w} />
            <Arrow x1={b + 20} y1={y + 58} x2={b + 20 + row.len} y2={y + 58} color={C.friction} width={row.w} />
            <Charge x={a} y={y + 58} sign="+" r={18} /><Charge x={b} y={y + 58} sign="+" r={18} />
            <Dim x1={a} y1={y + 90} x2={b} y2={y + 90} side="below" label={row.r} color={C.support} size={16} />
            <T x={318} y={y + 28} anchor="middle" size={20} weight={700} color={C.friction}>{row.force}</T>
          </g>
        );
      })}
      <Takeaway y={286}>দূরত্ব বাড়লে তড়িৎ বল দ্রুত কমে</Takeaway>
    </Figure>
  );
}
