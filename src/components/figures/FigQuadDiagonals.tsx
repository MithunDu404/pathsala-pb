import { Chip, Lift } from './art';
import { C, Figure, RightAngle, StageSteps, T, useStages } from './kit';

type Pt = [number, number];

const STAGES = ['আয়তক্ষেত্র', 'সামান্তরিক', 'বর্গক্ষেত্র', 'রম্বস'];
const CAPTIONS = [
  'ABCD আয়তক্ষেত্রের কর্ণ AC = BD এবং O বিন্দুতে সমদ্বিখণ্ডিত হয় (AO = OC, BO = OD), কিন্তু ∠AOD ≠ 90°।',
  'PQRS সামান্তরিকের কর্ণদ্বয় অসমান (PR ≠ QS), তবু O বিন্দুতে পরস্পরকে সমদ্বিখণ্ডিত করে (PO = OR, QO = OS)।',
  'LAND বর্গক্ষেত্রের কর্ণ LN = AD এবং O বিন্দুতে সমকোণে (90°) পরস্পরকে সমদ্বিখণ্ডিত করে।',
  'LION রম্বসের কর্ণ LO ≠ IN, কিন্তু X বিন্দুতে সমকোণে (90°) পরস্পরকে সমদ্বিখণ্ডিত করে।',
];

function TickMarks({ p1, p2, count, color, lenPx = 5 }: { p1: Pt; p2: Pt; count: 1 | 2; color: string; lenPx?: number }) {
  const mx = (p1[0] + p2[0]) / 2;
  const my = (p1[1] + p2[1]) / 2;
  const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  const ux = (p2[0] - p1[0]) / len;
  const uy = (p2[1] - p1[1]) / len;
  const nx = -uy * lenPx;
  const ny = ux * lenPx;
  const offsets = count === 1 ? [0] : [-3, 3];
  return (
    <g>
      {offsets.map((off, i) => (
        <line
          key={i}
          x1={mx + ux * off - nx}
          y1={my + uy * off - ny}
          x2={mx + ux * off + nx}
          y2={my + uy * off + ny}
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

function AngleArc({ cx, cy, a1, a2, r, color }: { cx: number; cy: number; a1: number; a2: number; r: number; color: string }) {
  const r1 = (a1 * Math.PI) / 180;
  const r2 = (a2 * Math.PI) / 180;
  const x1 = cx + r * Math.cos(r1);
  const y1 = cy - r * Math.sin(r1);
  const x2 = cx + r * Math.cos(r2);
  const y2 = cy - r * Math.sin(r2);
  return <path d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`} fill="none" stroke={color} strokeWidth={2} />;
}

export default function FigQuadDiagonals() {
  const { stage, setStage } = useStages(4);

  const shapes: {
    pts: [Pt, Pt, Pt, Pt];
    names: [string, string, string, string];
    namePos: [Pt, Pt, Pt, Pt];
    center: Pt;
    centerName: string;
    centerPos: Pt;
    equalDiag: boolean;
    allSidesEqual: boolean;
    rightDiag: boolean;
    cornerRight: boolean;
    sideLabels: { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end'; color?: string }[];
    cornerAngles?: { cx: number; cy: number; a1: number; a2: number; r: number; label?: string; lx?: number; ly?: number }[];
    result: string;
    resultW: number;
  }[] = [
    {
      pts: [[88, 32], [88, 147], [272, 147], [272, 32]],
      names: ['A', 'B', 'C', 'D'],
      namePos: [[74, 28], [74, 157], [286, 157], [286, 28]],
      center: [180, 89.5],
      centerName: 'O',
      centerPos: [180, 71],
      equalDiag: true,
      allSidesEqual: false,
      rightDiag: false,
      cornerRight: true,
      sideLabels: [
        { x: 180, y: 168, text: '8 সেমি.', color: C.push },
        { x: 282, y: 95, text: '5 সেমি.', anchor: 'start', color: C.support },
      ],
      result: 'কর্ণ সমান (AC = BD), সমদ্বিখণ্ডিত (90° নয়)',
      resultW: 266,
    },
    {
      pts: [[134, 62], [56, 140], [234, 140], [312, 62]],
      names: ['P', 'Q', 'R', 'S'],
      namePos: [[124, 51], [42, 150], [240, 155], [322, 53]],
      center: [184, 101],
      centerName: 'O',
      centerPos: [184, 83],
      equalDiag: false,
      allSidesEqual: false,
      rightDiag: false,
      cornerRight: false,
      sideLabels: [
        { x: 145, y: 163, text: '8 সেমি.', color: C.push },
        { x: 85, y: 92, text: '5 সেমি.', anchor: 'end', color: C.support },
      ],
      cornerAngles: [
        { cx: 56, cy: 140, a1: 0, a2: 45, r: 24, label: '45°', lx: 102, ly: 129 },
        { cx: 312, cy: 62, a1: 180, a2: 225, r: 22 },
      ],
      result: 'কর্ণ অসমান (PR ≠ QS), পরস্পর সমদ্বিখণ্ডিত',
      resultW: 262,
    },
    {
      pts: [[120, 32], [120, 148], [240, 148], [240, 32]],
      names: ['L', 'A', 'N', 'D'],
      namePos: [[105, 29], [105, 158], [255, 158], [255, 29]],
      center: [180, 90],
      centerName: 'O',
      centerPos: [180, 71],
      equalDiag: true,
      allSidesEqual: true,
      rightDiag: true,
      cornerRight: true,
      sideLabels: [
        { x: 180, y: 169, text: '4 সেমি.', color: C.push },
        { x: 252, y: 95, text: '4 সেমি.', anchor: 'start', color: C.push },
      ],
      result: 'কর্ণ সমান (LN = AD), 90° কোণে সমদ্বিখণ্ডিত',
      resultW: 274,
    },
    {
      pts: [[146, 40], [88, 141], [204, 141], [262, 40]],
      names: ['L', 'I', 'O', 'N'],
      namePos: [[136, 31], [72, 151], [212, 155], [272, 32]],
      center: [175, 90.5],
      centerName: 'X',
      centerPos: [175, 70],
      equalDiag: false,
      allSidesEqual: true,
      rightDiag: true,
      cornerRight: false,
      sideLabels: [
        { x: 146, y: 163, text: '5 সেমি.', color: C.push },
        { x: 104, y: 86, text: '5 সেমি.', anchor: 'end', color: C.push },
      ],
      cornerAngles: [
        { cx: 88, cy: 141, a1: 0, a2: 60, r: 22, label: '60°', lx: 132, ly: 129 },
        { cx: 262, cy: 40, a1: 180, a2: 240, r: 20 },
      ],
      result: 'কর্ণ অসমান (LO ≠ IN), 90° কোণে সমদ্বিখণ্ডিত',
      resultW: 272,
    },
  ];

  const cur = shapes[stage];
  const [p0, p1, p2, p3] = cur.pts;
  const o = cur.center;
  const d2Color = cur.equalDiag ? C.push : C.support;

  return (
    <Figure
      label="চতুর্ভুজের কর্ণদ্বয়ের ধর্ম — আয়তক্ষেত্র, সামান্তরিক, বর্গক্ষেত্র ও রম্বস"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 230"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <Lift dy={2.5} blur={2.5} opacity={0.18}>
        <polygon points={cur.pts.map((p) => p.join(',')).join(' ')} fill="#EEF5FF" stroke={C.ink} strokeWidth={2.2} strokeLinejoin="round" />
      </Lift>

      {cur.cornerRight && (
        <g>
          <RightAngle cx={p0[0]} cy={p0[1]} ax={p1[0]} ay={p1[1]} bx={p3[0]} by={p3[1]} size={9} color={C.ink2} width={1.5} />
          <RightAngle cx={p1[0]} cy={p1[1]} ax={p0[0]} ay={p0[1]} bx={p2[0]} by={p2[1]} size={9} color={C.ink2} width={1.5} />
          <RightAngle cx={p2[0]} cy={p2[1]} ax={p1[0]} ay={p1[1]} bx={p3[0]} by={p3[1]} size={9} color={C.ink2} width={1.5} />
          <RightAngle cx={p3[0]} cy={p3[1]} ax={p2[0]} ay={p2[1]} bx={p0[0]} by={p0[1]} size={9} color={C.ink2} width={1.5} />
        </g>
      )}

      <line x1={p0[0]} y1={p0[1]} x2={p2[0]} y2={p2[1]} stroke={C.push} strokeWidth={2.2} />
      <line x1={p1[0]} y1={p1[1]} x2={p3[0]} y2={p3[1]} stroke={d2Color} strokeWidth={2.2} />

      <TickMarks p1={p0} p2={p1} count={cur.allSidesEqual ? 1 : 2} color={C.ink2} lenPx={4} />
      <TickMarks p1={p2} p2={p3} count={cur.allSidesEqual ? 1 : 2} color={C.ink2} lenPx={4} />
      <TickMarks p1={p1} p2={p2} count={1} color={C.ink2} lenPx={4} />
      <TickMarks p1={p3} p2={p0} count={1} color={C.ink2} lenPx={4} />

      <TickMarks p1={p0} p2={o} count={1} color={C.push} />
      <TickMarks p1={o} p2={p2} count={1} color={C.push} />
      <TickMarks p1={p1} p2={o} count={cur.equalDiag ? 1 : 2} color={d2Color} />
      <TickMarks p1={o} p2={p3} count={cur.equalDiag ? 1 : 2} color={d2Color} />

      {cur.cornerAngles?.map((ang, idx) => (
        <g key={idx}>
          <AngleArc cx={ang.cx} cy={ang.cy} a1={ang.a1} a2={ang.a2} r={ang.r} color={C.highlight} />
          {ang.label && ang.lx !== undefined && ang.ly !== undefined && (
            <Chip x={ang.lx} y={ang.ly} size={13} weight={700} color={C.highlight} bg={C.paper} border={C.highlight} width={32}>
              {ang.label}
            </Chip>
          )}
        </g>
      ))}

      {cur.rightDiag ? (
        <g>
          <RightAngle cx={o[0]} cy={o[1]} ax={p2[0]} ay={p2[1]} bx={p3[0]} by={p3[1]} size={11} color={C.friction} width={2} />
          <Chip x={o[0] + 34} y={o[1] + 2} size={13} weight={700} color={C.friction} bg={C.paper} border={C.friction} width={34}>
            90°
          </Chip>
        </g>
      ) : (
        <Chip x={o[0] + 42} y={o[1]} size={13} weight={700} color={C.friction} bg={C.paper} border={C.friction} width={44}>
          ≠ 90°
        </Chip>
      )}

      <circle cx={o[0]} cy={o[1]} r={6} fill="#FEF3C7" stroke={C.highlight} strokeWidth={1.6} />
      <circle cx={o[0]} cy={o[1]} r={3} fill={C.ink} />
      <T x={cur.centerPos[0]} y={cur.centerPos[1]} anchor="middle" size={14} weight={700} color={C.ink} halo>
        {cur.centerName}
      </T>

      {cur.names.map((nm, i) => (
        <T key={nm} x={cur.namePos[i][0]} y={cur.namePos[i][1]} anchor="middle" size={14} weight={700} color={C.ink} halo>
          {nm}
        </T>
      ))}

      {cur.sideLabels.map((s) => (
        <T key={s.text + s.x} x={s.x} y={s.y} anchor={s.anchor ?? 'middle'} size={13.5} weight={600} color={s.color ?? C.ink2} halo>
          {s.text}
        </T>
      ))}

      <Chip x={180} y={206} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={cur.resultW}>
        {cur.result}
      </Chip>
    </Figure>
  );
}
