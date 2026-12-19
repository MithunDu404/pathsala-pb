import { Chip, Lift } from './art';
import { C, Figure, RightAngle, StageSteps, T, useStages } from './kit';

const STAGES = ['90° → 45°', '22½°', '30°, 60°', '15°'];
const CAPTIONS = [
  'নীল বর্গাকার কাগজ ABCD-এর কোণ ∠ABC = 90°; BD কর্ণ বরাবর ভাঁজ করলে ঠিক অর্ধেক ∠DBC = 45° হয়।',
  'BD ও BC ধারদুটি মিলিয়ে BE বরাবর ভাঁজ করলে 45°-এর অর্ধেক ∠EBC = 22½° পাওয়া যায়।',
  'সবুজ কাগজে AB ও AD ভাঁজে 90° তিন ভাগে ভাগ হয়: ∠DAE = ∠EAF = ∠FAB = 30° ও ∠DAF = 60°।',
  'আগে পাওয়া 30° কোণের AD ধারকে AE ভাঁজের সাথে মিলিয়ে AG ভাঁজ করলে ∠DAG = 15° হয়।',
];

function arcSector(cx: number, cy: number, r: number, a1Deg: number, a2Deg: number) {
  const a1 = (a1Deg * Math.PI) / 180;
  const a2 = (a2Deg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a2);
  const y2 = cy + r * Math.sin(a2);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function FoldArrow({ x1, y1, x2, y2, cx, cy }: { x1: number; y1: number; x2: number; y2: number; cx: number; cy: number }) {
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const h = 7;
  const p1x = x2 - h * Math.cos(ang - 0.5);
  const p1y = y2 - h * Math.sin(ang - 0.5);
  const p2x = x2 - h * Math.cos(ang + 0.5);
  const p2y = y2 - h * Math.sin(ang + 0.5);
  return (
    <g>
      <path d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`} fill="none" stroke={C.highlight} strokeWidth={2} strokeLinecap="round" />
      <polygon points={`${x2.toFixed(1)},${y2.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`} fill={C.highlight} />
    </g>
  );
}

export default function FigPaperFold() {
  const { stage, setStage } = useStages(4);
  const x0 = 104;
  const y0 = 22;
  const s = 152;
  const isGreen = stage >= 2;
  const paperFill = isGreen ? '#D1FAE5' : '#DBEAFE';
  const paperStroke = isGreen ? C.support : C.push;
  const flapFill = isGreen ? '#ECFDF5' : '#EFF6FF';
  const ghostFill = isGreen ? '#E9FBF2' : '#EDF4FE';

  const Ax = x0;
  const Ay = y0;
  const Bx = x0;
  const By = y0 + s;
  const Cx = x0 + s;
  const Cy = y0 + s;
  const Dx = x0 + s;
  const Dy = y0;

  const E_blueY = By - s * Math.tan((22.5 * Math.PI) / 180);
  const C_foldX = Bx + s * Math.cos((45 * Math.PI) / 180);
  const C_foldY = By - s * Math.sin((45 * Math.PI) / 180);

  const E_greenY = Ay + s * Math.tan((30 * Math.PI) / 180);
  const F_greenX = Ax + s * Math.tan((30 * Math.PI) / 180);
  const D_triX = Ax + s * Math.cos((60 * Math.PI) / 180);
  const D_triY = Ay + s * Math.sin((60 * Math.PI) / 180);

  const G_greenY = Ay + s * Math.tan((15 * Math.PI) / 180);
  const D15_X = Ax + s * Math.cos((30 * Math.PI) / 180);
  const D15_Y = Ay + s * Math.sin((30 * Math.PI) / 180);

  const results = [
    { text: '∠ABC = 90° → ভাঁজে ∠DBC = 45°', w: 224 },
    { text: '45°-এর অর্ধেক ভাঁজ: ∠EBC = 22½°', w: 226 },
    { text: 'তিন সমান ভাঁজ: 30° ও ∠DAF = 60°', w: 236 },
    { text: '30°-এর অর্ধেক ভাঁজ: ∠DAG = 15°', w: 226 },
  ];

  return (
    <Figure
      label="বর্গাকার কাগজ ভাঁজ করে 90°, 45°, 22½°, 30°, 60° ও 15° কোণ তৈরি"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 232"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      {stage === 0 && (
        <g>
          <polygon points={`${Bx},${By} ${Ax},${Ay} ${Dx},${Dy}`} fill={ghostFill} stroke={paperStroke} strokeWidth={1.3} strokeDasharray="5 4" />
          <Lift dy={2.5} blur={2.5} opacity={0.18}>
            <polygon points={`${Bx},${By} ${Cx},${Cy} ${Dx},${Dy}`} fill={paperFill} stroke={paperStroke} strokeWidth={2} strokeLinejoin="round" />
          </Lift>
          <Lift dy={3} blur={3} opacity={0.22}>
            <polygon points={`${Bx},${By} ${Dx},${Dy} ${Cx - 26},${Cy - 26}`} fill={flapFill} stroke={paperStroke} strokeWidth={1.8} strokeLinejoin="round" />
          </Lift>
          <line x1={Bx} y1={By} x2={Dx} y2={Dy} stroke={C.ink} strokeWidth={2} strokeDasharray="6 4" />
          <FoldArrow x1={Ax + 12} y1={Ay + 12} x2={Cx - 32} y2={Cy - 32} cx={Ax + 60} cy={Ay + 115} />
          <RightAngle cx={Bx} cy={By} ax={Ax} ay={Ay} bx={Cx} by={Cy} size={15} color={C.ink2} width={1.6} />
          <T x={Bx + 16} y={By - 36} size={13} weight={700} color={C.ink2} halo={ghostFill}>90°</T>
          <path d={arcSector(Bx, By, 44, -45, 0)} fill="none" stroke={C.friction} strokeWidth={2.4} />
          <Chip x={Bx + 76} y={By - 15} size={13} weight={700} color={C.friction} bg={C.paper} border={C.friction} width={36}>45°</Chip>
        </g>
      )}

      {stage === 1 && (
        <g>
          <polygon points={`${Bx},${By} ${Cx},${Cy} ${Dx},${E_blueY}`} fill={ghostFill} stroke={paperStroke} strokeWidth={1.3} strokeDasharray="5 4" />
          <Lift dy={2.5} blur={2.5} opacity={0.18}>
            <polygon points={`${Ax},${Ay} ${Bx},${By} ${Dx},${E_blueY} ${Dx},${Dy}`} fill={paperFill} stroke={paperStroke} strokeWidth={2} strokeLinejoin="round" />
          </Lift>
          <line x1={Bx} y1={By} x2={Dx} y2={Dy} stroke={C.ink2} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.55} />
          <Lift dy={3} blur={3} opacity={0.22}>
            <polygon points={`${Bx},${By} ${Dx},${E_blueY} ${C_foldX},${C_foldY}`} fill={flapFill} stroke={paperStroke} strokeWidth={1.8} strokeLinejoin="round" />
          </Lift>
          <line x1={Bx} y1={By} x2={Dx} y2={E_blueY} stroke={C.ink} strokeWidth={2.2} strokeDasharray="6 4" />
          <FoldArrow x1={Cx - 6} y1={Cy - 10} x2={C_foldX + 8} y2={C_foldY + 14} cx={Cx - 10} cy={Cy - 56} />
          <T x={Dx + 12} y={E_blueY + 5} anchor="start" size={14} weight={700} color={C.ink}>E</T>
          <path d={arcSector(Bx, By, 48, -22.5, 0)} fill="none" stroke={C.friction} strokeWidth={2.4} />
          <Chip x={Bx + 82} y={By - 14} size={13} weight={700} color={C.friction} bg={C.paper} border={C.friction} width={44}>22½°</Chip>
        </g>
      )}

      {stage === 2 && (
        <g>
          <polygon points={`${Ax},${Ay} ${Dx},${Dy} ${Dx},${E_greenY}`} fill={ghostFill} stroke={paperStroke} strokeWidth={1.3} strokeDasharray="5 4" />
          <Lift dy={2.5} blur={2.5} opacity={0.18}>
            <polygon points={`${Ax},${Ay} ${Bx},${By} ${Cx},${Cy} ${Dx},${E_greenY}`} fill={paperFill} stroke={paperStroke} strokeWidth={2} strokeLinejoin="round" />
          </Lift>
          <Lift dy={3} blur={3} opacity={0.2}>
            <polygon points={`${Ax},${Ay} ${Dx},${E_greenY} ${D_triX},${D_triY}`} fill={flapFill} fillOpacity={0.86} stroke={paperStroke} strokeWidth={1.8} strokeLinejoin="round" />
          </Lift>
          <line x1={Ax} y1={Ay} x2={Dx} y2={E_greenY} stroke={C.ink} strokeWidth={2} strokeDasharray="6 4" />
          <line x1={Ax} y1={Ay} x2={F_greenX} y2={Cy} stroke={C.ink} strokeWidth={2} strokeDasharray="6 4" />
          <FoldArrow x1={Dx - 6} y1={Ay + 10} x2={D_triX + 12} y2={D_triY - 8} cx={Dx - 2} cy={Ay + 92} />

          <T x={Dx + 12} y={E_greenY + 5} anchor="start" size={14} weight={700} color={C.ink}>E</T>
          <T x={F_greenX} y={Cy + 16} anchor="middle" size={14} weight={700} color={C.ink}>F</T>

          <path d={arcSector(Ax, Ay, 42, 0, 30)} fill="none" stroke={C.push} strokeWidth={2.2} />
          <path d={arcSector(Ax, Ay, 42, 30, 60)} fill="none" stroke={C.push} strokeWidth={2.2} />
          <path d={arcSector(Ax, Ay, 42, 60, 90)} fill="none" stroke={C.push} strokeWidth={2.2} />
          <T x={Ax + 72} y={Ay + 21} anchor="middle" size={13} weight={700} color={C.push} halo={ghostFill}>30°</T>
          <T x={Ax + 48} y={Ay + 50} anchor="middle" size={13} weight={700} color={C.push} halo={flapFill}>30°</T>
          <T x={Ax + 20} y={Ay + 72} anchor="middle" size={13} weight={700} color={C.push} halo={paperFill}>30°</T>

          <path d={arcSector(Ax, Ay, 88, 0, 60)} fill="none" stroke={C.highlight} strokeWidth={2.2} strokeDasharray="4 3" />
          <Chip x={Ax + 78} y={Ay + 82} size={13} weight={700} color={C.highlight} bg={C.paper} border={C.highlight} width={36}>60°</Chip>
        </g>
      )}

      {stage === 3 && (
        <g>
          <polygon points={`${Ax},${Ay} ${Dx},${Dy} ${Dx},${G_greenY}`} fill={ghostFill} stroke={paperStroke} strokeWidth={1.3} strokeDasharray="5 4" />
          <Lift dy={2.5} blur={2.5} opacity={0.18}>
            <polygon points={`${Ax},${Ay} ${Bx},${By} ${Cx},${Cy} ${Dx},${G_greenY}`} fill={paperFill} stroke={paperStroke} strokeWidth={2} strokeLinejoin="round" />
          </Lift>
          <line x1={Ax} y1={Ay} x2={Dx} y2={E_greenY} stroke={C.ink2} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.55} />
          <line x1={Ax} y1={Ay} x2={F_greenX} y2={Cy} stroke={C.ink2} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.55} />
          <Lift dy={3} blur={3} opacity={0.22}>
            <polygon points={`${Ax},${Ay} ${Dx},${G_greenY} ${D15_X},${D15_Y}`} fill={flapFill} stroke={paperStroke} strokeWidth={1.8} strokeLinejoin="round" />
          </Lift>
          <line x1={Ax} y1={Ay} x2={Dx} y2={G_greenY} stroke={C.friction} strokeWidth={2.2} strokeDasharray="6 4" />
          <FoldArrow x1={Dx - 8} y1={Ay + 10} x2={D15_X - 4} y2={D15_Y - 10} cx={Dx - 6} cy={Ay + 55} />

          <T x={Dx + 12} y={G_greenY + 5} anchor="start" size={14} weight={700} color={C.friction}>G</T>
          <T x={Dx + 12} y={E_greenY + 5} anchor="start" size={14} weight={700} color={C.ink2}>E</T>
          <T x={F_greenX} y={Cy + 16} anchor="middle" size={14} weight={700} color={C.ink2}>F</T>

          <path d={arcSector(Ax, Ay, 66, 0, 15)} fill="none" stroke={C.friction} strokeWidth={2.4} />
          <Chip x={Ax + 106} y={Ay + 14} size={13} weight={700} color={C.friction} bg={C.paper} border={C.friction} width={36}>15°</Chip>
          <T x={Ax + 48} y={Ay + 58} anchor="middle" size={13} weight={600} color={C.ink2} halo>30°</T>
        </g>
      )}

      <T x={x0 - 12} y={y0 + 7} anchor="end" size={14} weight={700} color={C.ink} halo>A</T>
      <T x={x0 - 12} y={y0 + s + 4} anchor="end" size={14} weight={700} color={C.ink} halo>B</T>
      <T x={x0 + s + 12} y={y0 + s + 4} anchor="start" size={14} weight={700} color={C.ink} halo>C</T>
      <T x={x0 + s + 12} y={y0 + 7} anchor="start" size={14} weight={700} color={C.ink} halo>D</T>

      <Chip x={180} y={210} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={results[stage].w}>
        {results[stage].text}
      </Chip>
    </Figure>
  );
}
