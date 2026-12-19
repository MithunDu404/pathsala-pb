import { Chip } from './art';
import { C, Figure, RightAngle, StageSteps, T, useStages } from './kit';

const STAGES = ['60°', '120°', '90°', '45° ও 75°'];
const CAPTIONS = [
  'O থেকে P-তে বড়ো চাপ কেটে একই মাপে P থেকে Q চাপ কাটলে OP = PQ = OQ সমবাহু ত্রিভুজ হয়, তাই ∠AOQ = 60°।',
  'কম্পাসের একই মাপে Q থেকে আরও একটি চাপ R কাটলে ∠AOR = 60° + 60° = 120° হয়।',
  'Q ও R থেকে সমান মাপে দুটি চাপ S বিন্দুতে মেলে; OS যোগ করলে ∠AOS = 60° + 30° = 90°।',
  '90°-কে সমদ্বিখণ্ডিত করে 45° এবং 60° ও 90°-এর মাঝের 30°-কে সমদ্বিখণ্ডিত করে 75° আঁকা যায়।',
];

const OX = 126;
const OY = 186;
const R = 94;
const PENCIL = '#78716C';

function pt(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy - r * Math.sin(rad)];
}

function ccwArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const [x1, y1] = pt(cx, cy, r, startDeg);
  const [x2, y2] = pt(cx, cy, r, endDeg);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function RayHead({ x1, y1, x2, y2, color, width = 2.2 }: { x1: number; y1: number; x2: number; y2: number; color: string; width?: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const h = 8;
  const bx = x2 - ux * h;
  const by = y2 - uy * h;
  const hw = 4;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${bx - uy * hw},${by + ux * hw} ${bx + uy * hw},${by - ux * hw}`} fill={color} />
    </g>
  );
}

export default function FigCompassAngles() {
  const { stage, setStage } = useStages(4);

  const [px, py] = pt(OX, OY, R, 0);
  const [qx, qy] = pt(OX, OY, R, 60);
  const [rx, ry] = pt(OX, OY, R, 120);
  const sx = OX;
  const sy = OY - R * Math.sin(Math.PI / 3) - Math.sqrt(68 * 68 - 47 * 47);

  const [qEndX, qEndY] = pt(OX, OY, 146, 60);
  const [rEndX, rEndY] = pt(OX, OY, 140, 120);
  const [r45EndX, r45EndY] = pt(OX, OY, 148, 45);
  const [r75EndX, r75EndY] = pt(OX, OY, 158, 75);
  const [t90x, t90y] = [OX, OY - R];
  const [u45x, u45y] = pt(OX, OY, 122.7, 45);
  const [v75x, v75y] = pt(OX, OY, 146.9, 75);

  const results = [
    { text: 'OP = PQ = OQ ⇒ ∠AOQ = 60°', w: 224 },
    { text: '60° + 60° ⇒ ∠AOR = 120°', w: 204 },
    { text: 'Q, R-এর সমদ্বিখণ্ডক ⇒ ∠AOS = 90°', w: 256 },
    { text: '90° ÷ 2 = 45°  |  60° + 15° = 75°', w: 244 },
  ];

  return (
    <Figure
      label="স্কেল ও পেনসিল কম্পাসে 60°, 120°, 90°, 45° ও 75° কোণ অঙ্কন"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 250"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <RayHead x1={OX} y1={OY} x2={314} y2={OY} color={C.ink} width={2.2} />

      <path d={ccwArc(OX, OY, R, -8, 134)} fill="none" stroke={PENCIL} strokeWidth={1.6} strokeOpacity={0.75} />

      <path
        d={ccwArc(px, py, R, 102, 138)}
        fill="none"
        stroke={stage === 0 ? C.highlight : PENCIL}
        strokeWidth={stage === 0 ? 2.8 : 1.4}
        strokeOpacity={stage === 0 ? 1 : 0.65}
      />
      {stage === 0 && <line x1={px} y1={py} x2={qx} y2={qy} stroke={PENCIL} strokeWidth={1.5} strokeDasharray="5 4" />}
      {stage === 0 ? (
        <RayHead x1={OX} y1={OY} x2={qEndX} y2={qEndY} color={C.push} width={2.4} />
      ) : (
        <line x1={OX} y1={OY} x2={qEndX} y2={qEndY} stroke={PENCIL} strokeWidth={1.4} strokeOpacity={0.65} />
      )}

      {stage >= 1 && (
        <g>
          <path
            d={ccwArc(qx, qy, R, 162, 198)}
            fill="none"
            stroke={stage === 1 ? C.highlight : PENCIL}
            strokeWidth={stage === 1 ? 2.8 : 1.4}
            strokeOpacity={stage === 1 ? 1 : 0.6}
          />
          {stage === 1 ? (
            <RayHead x1={OX} y1={OY} x2={rEndX} y2={rEndY} color={C.push} width={2.4} />
          ) : (
            <line x1={OX} y1={OY} x2={rEndX} y2={rEndY} stroke={PENCIL} strokeWidth={1.4} strokeOpacity={0.55} />
          )}
        </g>
      )}

      {stage >= 2 && (
        <g>
          <path
            d={ccwArc(qx, qy, 68, 118, 152)}
            fill="none"
            stroke={stage === 2 ? C.highlight : PENCIL}
            strokeWidth={stage === 2 ? 2.8 : 1.4}
            strokeOpacity={stage === 2 ? 1 : 0.55}
          />
          <path
            d={ccwArc(rx, ry, 68, 28, 62)}
            fill="none"
            stroke={stage === 2 ? C.highlight : PENCIL}
            strokeWidth={stage === 2 ? 2.8 : 1.4}
            strokeOpacity={stage === 2 ? 1 : 0.55}
          />
          {stage === 2 ? (
            <RayHead x1={OX} y1={OY} x2={OX} y2={24} color={C.push} width={2.4} />
          ) : (
            <line x1={OX} y1={OY} x2={OX} y2={24} stroke={PENCIL} strokeWidth={1.5} strokeOpacity={0.6} />
          )}
          <circle cx={sx} cy={sy} r={3.2} fill={stage === 2 ? C.highlight : PENCIL} />
          <T x={sx - 10} y={sy - 2} anchor="end" size={13.5} weight={700} color={C.ink} halo>S</T>
        </g>
      )}

      {stage === 3 && (
        <g>
          <circle cx={t90x} cy={t90y} r={3} fill={C.ink} />
          <T x={t90x - 10} y={t90y - 6} anchor="end" size={13} weight={700} color={C.ink2} halo>T</T>

          <path d={ccwArc(px, py, 88, 84, 110)} fill="none" stroke={C.highlight} strokeWidth={2.6} />
          <path d={ccwArc(t90x, t90y, 88, -20, 6)} fill="none" stroke={C.highlight} strokeWidth={2.6} />
          <RayHead x1={OX} y1={OY} x2={r45EndX} y2={r45EndY} color={C.support} width={2.4} />
          <circle cx={u45x} cy={u45y} r={3} fill={C.support} />

          <path d={ccwArc(qx, qy, 62, 86, 114)} fill="none" stroke={C.highlight} strokeWidth={2.6} />
          <path d={ccwArc(t90x, t90y, 62, 36, 62)} fill="none" stroke={C.highlight} strokeWidth={2.6} />
          <RayHead x1={OX} y1={OY} x2={r75EndX} y2={r75EndY} color={C.friction} width={2.4} />
          <circle cx={v75x} cy={v75y} r={3} fill={C.friction} />

          <path d={ccwArc(OX, OY, 34, 0, 45)} fill="none" stroke={C.support} strokeWidth={2.2} />
          <path d={ccwArc(OX, OY, 50, 0, 75)} fill="none" stroke={C.friction} strokeWidth={2.2} />

          <Chip x={r45EndX + 28} y={r45EndY - 2} size={13} weight={700} color={C.support} bg={C.paper} border={C.support} width={34}>
            45°
          </Chip>
          <Chip x={r75EndX + 30} y={r75EndY + 8} size={13} weight={700} color={C.friction} bg={C.paper} border={C.friction} width={34}>
            75°
          </Chip>
        </g>
      )}

      {stage === 0 && (
        <g>
          <path d={ccwArc(OX, OY, 34, 0, 60)} fill="none" stroke={C.push} strokeWidth={2.2} />
          <Chip x={182} y={158} size={13.5} weight={700} color={C.push} bg={C.paper} border={C.push} width={36}>60°</Chip>
        </g>
      )}
      {stage === 1 && (
        <g>
          <path d={ccwArc(OX, OY, 30, 0, 120)} fill="none" stroke={C.push} strokeWidth={2.2} />
          <Chip x={118} y={136} size={13.5} weight={700} color={C.push} bg={C.paper} border={C.push} width={44}>120°</Chip>
        </g>
      )}
      {stage === 2 && (
        <g>
          <RightAngle cx={OX} cy={OY} ax={OX} ay={OY - 40} bx={OX + 40} by={OY} size={14} color={C.push} width={2} />
          <Chip x={170} y={168} size={13.5} weight={700} color={C.push} bg={C.paper} border={C.push} width={36}>90°</Chip>
        </g>
      )}

      <circle cx={OX} cy={OY} r={3.2} fill={C.ink} />
      <circle cx={px} cy={py} r={3} fill={C.ink} />
      <circle cx={qx} cy={qy} r={3} fill={stage === 0 ? C.highlight : C.ink} />
      {stage >= 1 && <circle cx={rx} cy={ry} r={3} fill={stage === 1 ? C.highlight : C.ink} />}

      <T x={OX - 10} y={OY + 15} anchor="end" size={14} weight={700} color={C.ink} halo>O</T>
      <T x={320} y={OY + 5} anchor="start" size={14} weight={700} color={C.ink} halo>A</T>
      <T x={px} y={OY + 19} anchor="middle" size={14} weight={700} color={C.ink} halo>P</T>
      <T x={qx + 12} y={qy + 2} anchor="start" size={14} weight={700} color={C.ink} halo>Q</T>
      {stage >= 1 && <T x={rx - 12} y={ry - 3} anchor="end" size={14} weight={700} color={C.ink} halo>R</T>}

      <Chip x={180} y={232} size={14} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={results[stage].w}>
        {results[stage].text}
      </Chip>
    </Figure>
  );
}
