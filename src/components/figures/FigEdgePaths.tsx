import { useId } from 'react';
import { Chip, Lift } from './art';
import { C, Dim, Figure, T } from './kit';

export default function FigEdgePaths() {
  const yellowId = `eyel${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const s = 11.2;
  const x0 = 58;
  const y0 = 40;
  const fw = 15 * s;
  const fh = 8 * s;
  const sw = 2 * s;
  const yw = 13 * s;
  const yh = 6 * s;

  return (
    <Figure
      label="সোফিয়ার 15 সেমি. × 8 সেমি. হলুদ কাগজের উপরে ও ডান ধারে 2 সেমি. কালো রাস্তা এবং বাকি 13 সেমি. × 6 সেমি. অংশ"
      caption="রাস্তা শুধু এক ধার বরাবর থাকায় দৈর্ঘ্য ও প্রস্থ থেকে 2 সেমি. একবারই বাদ গেছে (15 − 2 = 13 ও 8 − 2 = 6); তাই রাস্তার মাপ 120 − 78 = 42 বর্গসেমি.।"
      viewBox="0 0 360 250"
    >
      <defs>
        <linearGradient id={yellowId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FEF08A" />
          <stop offset="1" stopColor="#FDE047" />
        </linearGradient>
      </defs>

      <Lift dy={3} blur={3} opacity={0.18}>
        <rect x={x0} y={y0} width={fw} height={fh} rx={2} fill={`url(#${yellowId})`} stroke={C.woodDark} strokeWidth={1.6} />
      </Lift>

      <polygon
        points={`${x0},${y0} ${x0 + fw},${y0} ${x0 + fw},${y0 + fh} ${x0 + yw},${y0 + fh} ${x0 + yw},${y0 + sw} ${x0},${y0 + sw}`}
        fill="#334155"
        stroke={C.ink}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <polyline
        points={`${x0},${y0 + sw} ${x0 + yw},${y0 + sw} ${x0 + yw},${y0 + fh}`}
        fill="none"
        stroke="#64748B"
        strokeWidth={1.2}
      />

      <T x={x0 + yw / 2} y={y0 + 16} anchor="middle" size={13} weight={600} color="#F8FAFC">
        কালো রাস্তা (এক ধারেই)
      </T>

      <T x={x0 + yw / 2} y={y0 + sw + yh / 2 - 4} anchor="middle" size={14} weight={700} color={C.ink}>
        বাকি হলুদ অংশ
      </T>
      <T x={x0 + yw / 2} y={y0 + sw + yh / 2 + 15} anchor="middle" size={13.5} weight={700} color={C.ink2}>
        13 × 6 = 78 বর্গসেমি.
      </T>

      <Dim x1={x0} y1={y0 - 12} x2={x0 + fw} y2={y0 - 12} label="মোট দৈর্ঘ্য = 15 সেমি." side="above" color={C.push} />
      <Dim x1={x0 - 10} y1={y0} x2={x0 - 10} y2={y0 + fh} label="8 সেমি." side="left" color={C.support} />

      <Dim x1={x0 + fw + 10} y1={y0} x2={x0 + fw + 10} y2={y0 + sw} label="2 সেমি." side="right" color={C.ink2} />
      <Dim x1={x0 + fw + 10} y1={y0 + sw} x2={x0 + fw + 10} y2={y0 + fh} label="8 − 2 = 6 সেমি." side="right" color={C.support} />

      <Dim x1={x0} y1={y0 + fh + 12} x2={x0 + yw} y2={y0 + fh + 12} label="15 − 2 = 13 সেমি." side="below" color={C.push} />
      <Dim x1={x0 + yw} y1={y0 + fh + 12} x2={x0 + fw} y2={y0 + fh + 12} label="2 সেমি." side="below" color={C.ink2} />

      <g>
        <rect x={44} y={176} width={38} height={22} rx={2} fill="#FDE047" stroke={C.woodDark} strokeWidth={1.3} />
        <T x={63} y={192} anchor="middle" size={13} weight={700} color={C.ink}>120</T>

        <T x={96} y={192} anchor="middle" size={16} weight={700} color={C.ink2}>−</T>

        <rect x={110} y={179} width={32} height={16} rx={2} fill="#FEF08A" stroke={C.woodDark} strokeWidth={1.3} />
        <T x={126} y={192} anchor="middle" size={13} weight={700} color={C.ink}>78</T>

        <T x={156} y={192} anchor="middle" size={16} weight={700} color={C.ink2}>=</T>

        <polygon points="170,176 208,176 208,198 201,198 201,182 170,182" fill="#334155" stroke={C.ink} strokeWidth={1.2} />
        <T x={218} y={192} anchor="start" size={13.5} weight={700} color={C.ink2}>120 − 78 = 42</T>
      </g>

      <Chip x={180} y={226} size={14.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={13}>
        কালো রাস্তার ক্ষেত্রফল = 42 বর্গসেমি.
      </Chip>
    </Figure>
  );
}
