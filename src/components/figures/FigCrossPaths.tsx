import { useId } from 'react';
import { Chip, Lift } from './art';
import { C, Dim, Figure, T } from './kit';

export default function FigCrossPaths() {
  const gradId = `cpaper${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const s = 6.8;
  const w = 28 * s;
  const h = 18 * s;
  const pw = 4 * s;
  const rw = 12 * s;
  const rh = 7 * s;
  const x0 = 84;
  const y0 = 40;

  const quads = [
    [x0, y0],
    [x0 + rw + pw, y0],
    [x0, y0 + rh + pw],
    [x0 + rw + pw, y0 + rh + pw],
  ];

  return (
    <Figure
      label="তিতলির 28 × 18 সেমি. সবুজ কাগজের মাঝখান দিয়ে 4 সেমি. চওড়া দুটি কালো রাস্তা ও চারটি 12 × 7 সেমি. অংশ"
      caption="মাঝখান দিয়ে 4 সেমি. দুটি রাস্তা যাওয়ায় চারটি সমান (12 × 7) সেমি. সবুজ অংশ হয়েছে; পুরো 504 থেকে 4 × 84 = 336 বাদ দিলে রাস্তার মাপ 168 বর্গসেমি.।"
      viewBox="0 0 360 284"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#DCFCE7" />
          <stop offset="1" stopColor="#86EFAC" />
        </linearGradient>
      </defs>

      <Lift dy={3} blur={3} opacity={0.18}>
        <rect x={x0} y={y0} width={w} height={h} rx={2} fill={`url(#${gradId})`} stroke={C.support} strokeWidth={1.8} />
      </Lift>

      <rect x={x0} y={y0 + rh} width={w} height={pw} fill="#334155" />
      <rect x={x0 + rw} y={y0} width={pw} height={h} fill="#334155" />
      <line x1={x0} y1={y0 + rh + 1} x2={x0 + w} y2={y0 + rh + 1} stroke="#64748B" strokeWidth={1} />
      <line x1={x0 + rw + 1} y1={y0} x2={x0 + rw + 1} y2={y0 + h} stroke="#64748B" strokeWidth={1} />
      <rect x={x0} y={y0} width={w} height={h} rx={2} fill="none" stroke={C.ink} strokeWidth={1.8} />

      {quads.map(([qx, qy], i) => (
        <g key={i}>
          <T x={qx + rw / 2} y={qy + rh / 2 - 2} anchor="middle" size={13} weight={700} color={C.ink}>
            12 × 7
          </T>
          <T x={qx + rw / 2} y={qy + rh / 2 + 14} anchor="middle" size={13} weight={600} color={C.support}>
            = 84
          </T>
        </g>
      ))}

      <T x={x0 + rw / 2} y={y0 + rh + pw / 2 + 5} anchor="middle" size={13} weight={700} color="#F8FAFC">
        কালো রাস্তা
      </T>

      <Dim x1={x0} y1={y0 - 11} x2={x0 + rw} y2={y0 - 11} label="12 সেমি." side="above" color={C.push} />
      <Dim x1={x0 + rw} y1={y0 - 11} x2={x0 + rw + pw} y2={y0 - 11} label="4" side="above" color={C.ink2} />
      <Dim x1={x0 + rw + pw} y1={y0 - 11} x2={x0 + w} y2={y0 - 11} label="12 সেমি." side="above" color={C.push} />

      <Dim x1={x0 + w + 10} y1={y0} x2={x0 + w + 10} y2={y0 + rh} label="7 সেমি." side="right" color={C.support} />
      <Dim x1={x0 + w + 10} y1={y0 + rh} x2={x0 + w + 10} y2={y0 + rh + pw} label="4" side="right" color={C.ink2} />
      <Dim x1={x0 + w + 10} y1={y0 + rh + pw} x2={x0 + w + 10} y2={y0 + h} label="7 সেমি." side="right" color={C.support} />

      <Dim x1={x0} y1={y0 + h + 11} x2={x0 + w} y2={y0 + h + 11} label="মোট দৈর্ঘ্য = 28 সেমি." side="below" color={C.push} />
      <Dim x1={x0 - 10} y1={y0} x2={x0 - 10} y2={y0 + h} label="18 সেমি." side="left" color={C.support} />

      {/* Visual subtraction as shapes */}
      <g>
        <rect x={44} y={199} width={44} height={26} rx={3} fill="#86EFAC" stroke={C.support} strokeWidth={1.3} />
        <rect x={44} y={209} width={44} height={6} fill="#334155" />
        <rect x={63} y={199} width={6} height={26} fill="#334155" />
        <T x={66} y={217} anchor="middle" size={13} weight={700} color={C.ink} halo="#DCFCE7">504</T>

        <T x={102} y={217} anchor="middle" size={16} weight={700} color={C.ink2}>−</T>
        <T x={124} y={217} anchor="middle" size={14} weight={700} color={C.ink}>4 ×</T>

        <rect x={142} y={202} width={32} height={20} rx={3} fill="#86EFAC" stroke={C.support} strokeWidth={1.3} />
        <T x={158} y={217} anchor="middle" size={13} weight={700} color={C.ink}>84</T>

        <T x={188} y={217} anchor="middle" size={16} weight={700} color={C.ink2}>=</T>
        <T x={202} y={217} anchor="start" size={14} weight={700} color={C.ink2}>504 − 336</T>
      </g>

      <Chip x={180} y={256} size={14.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={13}>
        কালো রাস্তার ক্ষেত্রফল = 168 বর্গসেমি.
      </Chip>
    </Figure>
  );
}
