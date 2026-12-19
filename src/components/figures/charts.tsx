import type { ReactNode } from 'react';
import { Chip } from './art';
import { C, RightAngle, T } from './kit';

/** Calm 5-colour palette for charts; dark ink (#1C1B18) stays high-contrast on every fill. */
export const CHART_COLORS = [
  { fill: '#7CB3E8', stroke: '#2563EB' },
  { fill: '#78C79E', stroke: '#047857' },
  { fill: '#F4CB68', stroke: '#B45309' },
  { fill: '#EC937A', stroke: '#B91C1C' },
  { fill: '#B59EE0', stroke: '#6D28D9' },
];

export function polar(cx: number, cy: number, r: number, deg: number, ccw = false): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + (ccw ? -1 : 1) * r * Math.sin(rad)];
}

export function sectorPath(cx: number, cy: number, r: number, startDeg: number, spanDeg: number, ccw = false) {
  if (spanDeg >= 359.99) {
    return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
  }
  const endDeg = startDeg + spanDeg;
  const [x1, y1] = polar(cx, cy, r, startDeg, ccw);
  const [x2, y2] = polar(cx, cy, r, endDeg, ccw);
  const large = spanDeg > 180 ? 1 : 0;
  const sweep = ccw ? 0 : 1;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} ${sweep} ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

export interface PieSector {
  label: string;
  value: number;
  subLabel?: string;
  innerLabel?: string;
  outerLabel?: string;
  angleLabel?: string;
  color?: string;
  stroke?: string;
  labelMode?: 'auto' | 'inside' | 'outside';
  angleNudge?: number;
  outerDist?: number;
  rightAngle?: boolean;
}

export function PieChart({
  cx,
  cy,
  r,
  sectors,
  startDeg = -90,
  ccw = false,
  showAngles = false,
  centerO = false,
  outsideThresholdDeg = 52,
  children,
}: {
  cx: number;
  cy: number;
  r: number;
  sectors: PieSector[];
  startDeg?: number;
  ccw?: boolean;
  showAngles?: boolean;
  centerO?: boolean;
  outsideThresholdDeg?: number;
  children?: ReactNode;
}) {
  const total = sectors.reduce((s, item) => s + item.value, 0);
  if (total <= 0) return null;

  let cur = startDeg;
  const slices = sectors.map((item, idx) => {
    const span = (item.value / total) * 360;
    const s0 = cur;
    const s1 = cur + span;
    const mid = s0 + span / 2;
    cur = s1;
    const pal = CHART_COLORS[idx % CHART_COLORS.length];
    return {
      ...item,
      span,
      s0,
      s1,
      mid,
      fill: item.color ?? pal.fill,
      stroke: item.stroke ?? pal.stroke,
    };
  });

  return (
    <g>
      {slices.map((sl) => (
        <g key={sl.label}>
          <path d={sectorPath(cx, cy, r, sl.s0, sl.span, ccw)} fill={sl.fill} stroke={C.paper} strokeWidth={2} strokeLinejoin="round" />
          {sl.rightAngle && (
            <RightAngle
              cx={cx}
              cy={cy}
              ax={polar(cx, cy, r, sl.s0, ccw)[0]}
              ay={polar(cx, cy, r, sl.s0, ccw)[1]}
              bx={polar(cx, cy, r, sl.s1, ccw)[0]}
              by={polar(cx, cy, r, sl.s1, ccw)[1]}
              size={11}
              color={C.ink}
              width={1.8}
            />
          )}
        </g>
      ))}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.ink2} strokeWidth={1.6} />

      {slices.map((sl) => {
        const hasSplitLabels = sl.innerLabel !== undefined || sl.outerLabel !== undefined;

        if (hasSplitLabels) {
          const [ix, iy] = polar(cx, cy, r * (sl.span > 150 ? 0.52 : 0.62), sl.mid, ccw);
          const innerLines = sl.innerLabel ? sl.innerLabel.split('\n') : [];
          const outerText = sl.outerLabel;
          const labelAngle = sl.mid + (sl.angleNudge ?? 0);
          const [dotX, dotY] = polar(cx, cy, r, sl.mid, ccw);
          const [elbowX, elbowY] = polar(cx, cy, r + (sl.outerDist ?? 16), labelAngle, ccw);
          const cos = Math.cos((labelAngle * Math.PI) / 180);
          const sin = Math.sin((labelAngle * Math.PI) / 180) * (ccw ? -1 : 1);
          const dir = cos >= 0.14 ? 1 : cos <= -0.14 ? -1 : 0;
          const endX = elbowX + dir * 8;
          const anchor = dir > 0 ? 'start' : dir < 0 ? 'end' : 'middle';
          const textX = endX + dir * 4;
          const textY = dir === 0 ? elbowY + (sin >= 0 ? 14 : -6) : elbowY + 4.5;

          return (
            <g key={`lbl-${sl.label}`}>
              {innerLines.length > 0 && sl.span >= 42 && (
                <g>
                  {innerLines.map((ln, li) => (
                    <T
                      key={li}
                      x={ix}
                      y={iy + (li - (innerLines.length - 1) / 2) * 16 + 4.5}
                      anchor="middle"
                      size={li === 0 ? 14 : 13}
                      weight={700}
                      color={C.ink}
                      halo={sl.fill}
                    >
                      {ln}
                    </T>
                  ))}
                </g>
              )}
              {outerText && (
                <g>
                  <circle cx={dotX} cy={dotY} r={2.4} fill={C.ink} />
                  <polyline
                    points={`${dotX.toFixed(1)},${dotY.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${endX.toFixed(1)},${elbowY.toFixed(1)}`}
                    fill="none"
                    stroke={C.ink2}
                    strokeWidth={1.3}
                  />
                  <T x={textX} y={textY} anchor={anchor} size={13} weight={700} color={C.ink} halo>
                    {outerText}
                  </T>
                </g>
              )}
            </g>
          );
        }

        const mode = sl.labelMode ?? (sl.span < outsideThresholdDeg ? 'outside' : 'inside');
        const labelAngle = sl.mid + (sl.angleNudge ?? 0);

        if (mode === 'inside') {
          const [ix, iy] = polar(cx, cy, r * (sl.span > 130 ? 0.5 : 0.6), sl.mid, ccw);
          const extra = showAngles ? sl.angleLabel : sl.subLabel;
          const line2 = sl.subLabel && showAngles && sl.angleLabel ? `${sl.subLabel} · ${sl.angleLabel}` : sl.subLabel ?? extra;
          return (
            <g key={`lbl-${sl.label}`}>
              <T x={ix} y={line2 ? iy - 3 : iy + 5} anchor="middle" size={13.5} weight={700} color={C.ink} halo={sl.fill}>
                {sl.label}
              </T>
              {line2 && (
                <T x={ix} y={iy + 14} anchor="middle" size={13} weight={600} color={C.ink} halo={sl.fill}>
                  {line2}
                </T>
              )}
            </g>
          );
        }

        const [dotX, dotY] = polar(cx, cy, r, sl.mid, ccw);
        const [elbowX, elbowY] = polar(cx, cy, r + (sl.outerDist ?? 16), labelAngle, ccw);
        const cos = Math.cos((labelAngle * Math.PI) / 180);
        const sin = Math.sin((labelAngle * Math.PI) / 180) * (ccw ? -1 : 1);
        const dir = cos >= 0.14 ? 1 : cos <= -0.14 ? -1 : 0;
        const endX = elbowX + dir * 8;
        const anchor = dir > 0 ? 'start' : dir < 0 ? 'end' : 'middle';
        const textX = endX + dir * 4;
        const textY = dir === 0 ? elbowY + (sin >= 0 ? 14 : -6) : elbowY + 4.5;
        const textParts = [sl.label, sl.subLabel, showAngles ? sl.angleLabel : undefined].filter(Boolean);
        const text = textParts.join(' · ');

        return (
          <g key={`lbl-${sl.label}`}>
            <circle cx={dotX} cy={dotY} r={2.4} fill={C.ink} />
            <polyline
              points={`${dotX.toFixed(1)},${dotY.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${endX.toFixed(1)},${elbowY.toFixed(1)}`}
              fill="none"
              stroke={C.ink2}
              strokeWidth={1.3}
            />
            <T x={textX} y={textY} anchor={anchor} size={13} weight={700} color={C.ink} halo>
              {text}
            </T>
          </g>
        );
      })}

      {centerO && (
        <g>
          <circle cx={cx} cy={cy} r={3.2} fill={C.ink} />
          <T x={cx - 8} y={cy + 14} anchor="end" size={13} weight={700} color={C.ink} halo>
            O
          </T>
        </g>
      )}
      {children}
    </g>
  );
}

export interface BarSeries {
  name?: string;
  color: string;
  stroke?: string;
  values: number[];
}

function AxisArrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const bx = x2 - ux * 7;
  const by = y2 - uy * 7;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={C.ink} strokeWidth={1.8} />
      <polygon points={`${x2},${y2} ${bx - uy * 3.8},${by + ux * 3.8} ${bx + uy * 3.8},${by - ux * 3.8}`} fill={C.ink} />
    </g>
  );
}

export function BarChart({
  x,
  y,
  w,
  h,
  orientation,
  categories,
  series,
  max,
  step,
  labelStep,
  xLabel,
  yLabel,
  scaleLabel,
  showLegend = false,
  showValues = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'horizontal' | 'vertical';
  categories: string[];
  series: BarSeries[];
  max: number;
  step: number;
  labelStep?: number;
  xLabel?: string;
  yLabel?: string;
  scaleLabel?: string;
  showLegend?: boolean;
  showValues?: boolean;
}) {
  const ticks: number[] = [];
  for (let v = 0; v <= max + 1e-6; v += step) ticks.push(Math.round(v));
  const lStep = labelStep ?? step;
  const nCat = categories.length;
  const nSer = series.length;

  return (
    <g>
      {scaleLabel && (
        <Chip x={x + w} y={y - 16} anchor="end" size={13} weight={600} color={C.ink} bg="#FEF3C7" border={C.highlight}>
          {scaleLabel}
        </Chip>
      )}

      {showLegend && nSer > 1 && (
        <g>
          {series.map((s, si) => {
            const lx = x + si * 124;
            const ly = y - 40;
            return (
              <g key={s.name ?? si}>
                <rect x={lx} y={ly - 6} width={14} height={14} rx={3} fill={s.color} stroke={s.stroke ?? C.ink2} strokeWidth={1.3} />
                <T x={lx + 20} y={ly + 6} size={13} weight={600} color={C.ink}>
                  {s.name ?? ''}
                </T>
              </g>
            );
          })}
        </g>
      )}

      {orientation === 'horizontal' ? (
        <g>
          {ticks.map((v) => {
            const gx = x + (v / max) * w;
            const isMajor = v % lStep === 0;
            return (
              <g key={v}>
                <line x1={gx} y1={y} x2={gx} y2={y + h} stroke={isMajor ? '#D6CFC0' : '#EAE4D7'} strokeWidth={isMajor ? 1.2 : 0.9} />
                <line x1={gx} y1={y + h} x2={gx} y2={y + h + (isMajor ? 5 : 3)} stroke={C.ink2} strokeWidth={1.2} />
                {isMajor && (
                  <T x={gx} y={y + h + 20} anchor="middle" size={13} color={C.ink2}>
                    {String(v)}
                  </T>
                )}
              </g>
            );
          })}

          {categories.map((cat, ci) => {
            const band = h / nCat;
            const cy = y + h - (ci + 0.5) * band;
            const barH = Math.min(24, (band * 0.66) / nSer);
            const totalH = barH * nSer + (nSer - 1) * 3;
            const topBarY = cy - totalH / 2;

            return (
              <g key={cat}>
                <T x={x - 8} y={cy + 4.5} anchor="end" size={13.5} weight={600} color={C.ink}>
                  {cat}
                </T>
                {series.map((s, si) => {
                  const val = s.values[ci] ?? 0;
                  const bw = (val / max) * w;
                  const by = topBarY + si * (barH + 3);
                  return (
                    <g key={si}>
                      <rect x={x} y={by} width={bw} height={barH} rx={2} fill={s.color} stroke={s.stroke ?? C.ink} strokeWidth={1.3} />
                      {showValues && (
                        <T x={x + bw + 5} y={by + barH / 2 + 4.5} size={13} weight={600} color={C.ink}>
                          {String(val)}
                        </T>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          <AxisArrow x1={x} y1={y + h} x2={x + w + 18} y2={y + h} />
          <AxisArrow x1={x} y1={y + h} x2={x} y2={y - 12} />
          <T x={x - 10} y={y + h + 8} anchor="end" size={13} weight={600} color={C.ink}>
            O
          </T>
          <T x={x + w + 16} y={y + h - 7} anchor="end" size={13} weight={600} color={C.ink2}>
            X
          </T>
          <T x={x - 10} y={y - 4} anchor="end" size={13} weight={600} color={C.ink2}>
            Y
          </T>
          {xLabel && (
            <T x={x + w / 2} y={y + h + 40} anchor="middle" size={13.5} weight={600} color={C.ink2}>
              {xLabel}
            </T>
          )}
          {yLabel && (
            <T x={18} y={y + h / 2} anchor="middle" size={13.5} weight={600} color={C.ink2} style={{ transform: `rotate(-90deg)`, transformOrigin: `18px ${y + h / 2}px` }}>
              {yLabel}
            </T>
          )}
        </g>
      ) : (
        <g>
          {ticks.map((v) => {
            const gy = y + h - (v / max) * h;
            const isMajor = v % lStep === 0;
            return (
              <g key={v}>
                <line x1={x} y1={gy} x2={x + w} y2={gy} stroke={isMajor ? '#D6CFC0' : '#EAE4D7'} strokeWidth={isMajor ? 1.2 : 0.9} />
                <line x1={x - (isMajor ? 5 : 3)} y1={gy} x2={x} y2={gy} stroke={C.ink2} strokeWidth={1.2} />
                {isMajor && (
                  <T x={x - 8} y={gy + 4.5} anchor="end" size={13} color={C.ink2}>
                    {String(v)}
                  </T>
                )}
              </g>
            );
          })}

          {categories.map((cat, ci) => {
            const band = w / nCat;
            const cx = x + (ci + 0.5) * band;
            const barW = Math.min(26, (band * 0.72) / nSer);
            const totalW = barW * nSer + (nSer - 1) * 3;
            const leftBarX = cx - totalW / 2;

            return (
              <g key={cat}>
                <T x={cx} y={y + h + 18} anchor="middle" size={13} weight={600} color={C.ink}>
                  {cat}
                </T>
                {series.map((s, si) => {
                  const val = s.values[ci] ?? 0;
                  const bh = (val / max) * h;
                  const bx = leftBarX + si * (barW + 3);
                  return (
                    <g key={si}>
                      <rect x={bx} y={y + h - bh} width={barW} height={bh} rx={2} fill={s.color} stroke={s.stroke ?? C.ink} strokeWidth={1.3} />
                      {showValues && (
                        <T x={bx + barW / 2} y={y + h - bh - 5} anchor="middle" size={13} weight={600} color={C.ink}>
                          {String(val)}
                        </T>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          <AxisArrow x1={x} y1={y + h} x2={x + w + 18} y2={y + h} />
          <AxisArrow x1={x} y1={y + h} x2={x} y2={y - 14} />
          <T x={x - 6} y={y + h + 20} anchor="end" size={13} weight={600} color={C.ink}>
            O
          </T>
          <T x={x + w + 16} y={y + h - 7} anchor="end" size={13} weight={600} color={C.ink2}>
            X
          </T>
          <T x={x - 10} y={y - 6} anchor="end" size={13} weight={600} color={C.ink2}>
            Y
          </T>
          {xLabel && (
            <T x={x + w / 2} y={y + h + 38} anchor="middle" size={13.5} weight={600} color={C.ink2}>
              {xLabel}
            </T>
          )}
          {yLabel && (
            <T x={18} y={y + h / 2} anchor="middle" size={13.5} weight={600} color={C.ink2} style={{ transform: `rotate(-90deg)`, transformOrigin: `18px ${y + h / 2}px` }}>
              {yLabel}
            </T>
          )}
        </g>
      )}
    </g>
  );
}
