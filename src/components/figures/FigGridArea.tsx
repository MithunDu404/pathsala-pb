import { useId } from 'react';
import { Chip, Lift } from './art';
import { C, Figure, T } from './kit';

function leafHalfHeight(x: number): number {
  if (x <= 1 || x >= 5) return 0;
  if (x < 2) return Math.sin((Math.PI / 2) * (x - 1)) ** 1.25;
  if (x <= 4) return 1 + 0.28 * Math.sin((Math.PI * (x - 2)) / 2) ** 2;
  return Math.sqrt(Math.max(0, 1 - (x - 4) ** 2));
}

function isInsideLeaf(px: number, py: number) {
  return Math.abs(py - 2) <= leafHalfHeight(px);
}

type CellKind = 'full' | 'more' | 'half' | 'less' | 'none';

function cellKind(r: number, c: number): CellKind {
  const n = 24;
  let hits = 0;
  for (let dy = 0; dy < n; dy++) {
    for (let dx = 0; dx < n; dx++) {
      if (isInsideLeaf(c + (dx + 0.5) / n, r + (dy + 0.5) / n)) hits++;
    }
  }
  const frac = hits / (n * n);
  if (frac >= 0.995) return 'full';
  if (frac <= 0.005) return 'none';
  if (frac > 0.65) return 'more';
  if (frac >= 0.35) return 'half';
  return 'less';
}

const FILL: Record<CellKind, string> = {
  full: '#93C5FD',
  more: '#6EE7B7',
  half: '#DBEAFE',
  less: '#FDE68A',
  none: 'transparent',
};

const TAG: Record<Exclude<CellKind, 'none'>, { text: string; color: string }> = {
  full: { text: '1', color: '#1E3A8A' },
  more: { text: '≈1', color: '#065F46' },
  half: { text: '½', color: C.push },
  less: { text: '0', color: '#92400E' },
};

const LEGEND: { kind: Exclude<CellKind, 'none'>; label: string }[] = [
  { kind: 'full', label: 'পূর্ণ (4টি) = 4' },
  { kind: 'more', label: '> অর্ধেক (2টি) ≈ 2' },
  { kind: 'half', label: 'অর্ধেক (2টি) = 1' },
  { kind: 'less', label: '< অর্ধেক = 0' },
];

export default function FigGridArea() {
  const clipId = `leafpaper${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const cell = 28;
  const cols = 6;
  const rows = 4;
  const gx = 18;
  const gy = 22;
  const gw = cols * cell;
  const gh = rows * cell;
  const pad = 8;

  const topPts: string[] = [];
  const botPts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = 1 + (4 * i) / 60;
    const hh = leafHalfHeight(x);
    topPts.push(`${i === 0 ? 'M' : 'L'} ${(gx + x * cell).toFixed(1)} ${(gy + (2 - hh) * cell).toFixed(1)}`);
    botPts.unshift(`L ${(gx + x * cell).toFixed(1)} ${(gy + (2 + hh) * cell).toFixed(1)}`);
  }
  const leafD = `${topPts.join(' ')} ${botPts.join(' ')} Z`;

  return (
    <Figure
      label="ছক কাগজে পাতার ঘর গুনে ক্ষেত্রফল মাপা: 4টি পূর্ণ, 2টি অর্ধেকের বেশি ও 2টি অর্ধেক ঘরে মোট 7 বর্গসেমি."
      caption="ছক কাগজে পুরো ঘর (1), অর্ধেকের বেশি (≈ 1) ও দুটি অর্ধেক ঘর (½ + ½ = 1) যোগ করে 4 + 2 + 1 = 7 বর্গসেমি. হয়; অর্ধেকের কম ঘর বাদ যায়।"
      viewBox="0 0 360 222"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={gx - pad} y={gy - pad} width={gw + pad * 2} height={gh + pad * 2} rx={6} />
        </clipPath>
      </defs>

      <Lift dy={3} blur={3} opacity={0.18}>
        <rect x={gx - pad} y={gy - pad} width={gw + pad * 2} height={gh + pad * 2} rx={6} fill="#FAFFFE" stroke="#6DB3A8" strokeWidth={1.5} />
      </Lift>

      <g clipPath={`url(#${clipId})`}>
        {Array.from({ length: cols * 2 + 1 }, (_, i) => (
          <line key={`sv${i}`} x1={gx + i * (cell / 2)} y1={gy - pad} x2={gx + i * (cell / 2)} y2={gy + gh + pad} stroke="#CDEAE4" strokeWidth={0.7} />
        ))}
        {Array.from({ length: rows * 2 + 1 }, (_, i) => (
          <line key={`sh${i}`} x1={gx - pad} y1={gy + i * (cell / 2)} x2={gx + gw + pad} y2={gy + i * (cell / 2)} stroke="#CDEAE4" strokeWidth={0.7} />
        ))}

        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => {
            const kind = cellKind(r, c);
            if (kind === 'none') return null;
            return <rect key={`${r}-${c}`} x={gx + c * cell} y={gy + r * cell} width={cell} height={cell} fill={FILL[kind]} fillOpacity={0.78} />;
          }),
        )}

        {Array.from({ length: cols + 1 }, (_, i) => (
          <line key={`v${i}`} x1={gx + i * cell} y1={gy} x2={gx + i * cell} y2={gy + gh} stroke="#4D9E93" strokeWidth={i === 0 || i === cols ? 1.6 : 1} />
        ))}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <line key={`h${i}`} x1={gx} y1={gy + i * cell} x2={gx + gw} y2={gy + i * cell} stroke="#4D9E93" strokeWidth={i === 0 || i === rows ? 1.6 : 1} />
        ))}
      </g>

      <path d={leafD} fill="#22C55E" fillOpacity={0.14} stroke="#15803D" strokeWidth={2.4} strokeLinejoin="round" />
      <path d={`M ${gx + 0.45 * cell} ${gy + 2.25 * cell} Q ${gx + 0.72 * cell} ${gy + 2.05 * cell} ${gx + 1.0 * cell} ${gy + 2 * cell}`} fill="none" stroke="#15803D" strokeWidth={2.6} strokeLinecap="round" />
      <path d={`M ${gx + 1.0 * cell} ${gy + 2 * cell} L ${gx + 4.8 * cell} ${gy + 2 * cell}`} fill="none" stroke="#16A34A" strokeWidth={1.2} strokeDasharray="3 3" opacity={0.7} />

      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const kind = cellKind(r, c);
          if (kind === 'none') return null;
          const tag = TAG[kind];
          // Place '0' tags outside the curved leaf edge in the clear yellow part of the cell
          const ty = kind === 'less' ? gy + (r === 0 ? 0.38 : 3.74) * cell : gy + (r + 0.5) * cell + 5;
          return (
            <T key={`t-${r}-${c}`} x={gx + (c + 0.5) * cell} y={ty} anchor="middle" size={13} weight={700} color={tag.color} halo={FILL[kind]}>
              {tag.text}
            </T>
          );
        }),
      )}

      <T x={gx + gw / 2} y={gy + gh + 28} anchor="middle" size={13} weight={600} color={C.ink2}>
        1 ঘর = 1 বর্গসেমি.
      </T>

      {LEGEND.map((item, i) => {
        const ly = 26 + i * 32;
        return (
          <g key={item.kind}>
            <rect x={202} y={ly} width={18} height={18} rx={3} fill={FILL[item.kind]} stroke={C.ink2} strokeWidth={1.2} />
            <T x={227} y={ly + 14} size={13} weight={600} color={C.ink}>
              {item.label}
            </T>
          </g>
        );
      })}

      <Chip x={180} y={196} size={14.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={13}>
        মোট ক্ষেত্রফল ≈ 4 + 2 + 1 = 7 বর্গসেমি.
      </Chip>
    </Figure>
  );
}
