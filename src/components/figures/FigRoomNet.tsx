import { Callout, Chip, Lift } from './art';
import { C, Dim, Figure, StageSteps, T, useStages } from './kit';

const STAGES = ['৩-ডি ঘর', 'খুলে মেলা জাল'];
const CAPTIONS = [
  '5 মি. × 4 মি. × 3 মি. ঘরের ভেতরের চার দেয়াল ও ছাদ চুনকাম হবে; দরজা (2×1.4) ও 2টি জানালা (1.3×1.2) বাদ যাবে।',
  'খুলে মেললে মাঝে ছাদ (5×4 = 20) ও চারপাশে চার দেয়াল (দুটি 5×3 ও দুটি 4×3); মোট 74 থেকে দরজা-জানালার 5.92 বর্গমি. বাদ যায়।',
];

function WoodDoor({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill="#C88D55" stroke={C.friction} strokeWidth={1.6} strokeDasharray="4 2" />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h - 4} fill="#DDA873" stroke="#8A5A2B" strokeWidth={1} />
      <rect x={x + 6} y={y + 6} width={w - 12} height={h * 0.36} rx={1} fill="#C88D55" stroke="#8A5A2B" strokeWidth={0.8} />
      <rect x={x + 6} y={y + h * 0.5} width={w - 12} height={h * 0.36} rx={1} fill="#C88D55" stroke="#8A5A2B" strokeWidth={0.8} />
      <circle cx={x + w - 6} cy={y + h * 0.52} r={1.8} fill="#78350F" />
    </g>
  );
}

function GlassWindow({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill="#BAE6FD" stroke={C.friction} strokeWidth={1.6} strokeDasharray="4 2" />
      <rect x={x + 2.5} y={y + 2.5} width={w - 5} height={h - 5} fill="#E0F2FE" stroke="#8A5A2B" strokeWidth={1.2} />
      <line x1={x + w / 2} y1={y + 2.5} x2={x + w / 2} y2={y + h - 2.5} stroke="#8A5A2B" strokeWidth={1.1} />
      <line x1={x + 2.5} y1={y + h / 2} x2={x + w - 2.5} y2={y + h / 2} stroke="#8A5A2B" strokeWidth={1.1} />
      <line x1={x + 5} y1={y + 5} x2={x + 10} y2={y + 10} stroke="#FFFFFF" strokeWidth={1.5} strokeLinecap="round" opacity={0.85} />
    </g>
  );
}

function IsoRoom() {
  const fx = 172;
  const fy = 188;
  const rx = 257;
  const ry = 143;
  const lx = 100;
  const ly = 152;
  const bx = 185;
  const by = 107;
  const h = 72;

  const ft = [fx, fy - h];
  const rt = [rx, ry - h];
  const lt = [lx, ly - h];
  const bt = [bx, by - h];

  const ptR = (t: number, z: number): [number, number] => [
    fx + (rx - fx) * t,
    fy + (ry - fy) * t - z * h,
  ];
  const d00 = ptR(0.54, 0);
  const d10 = ptR(0.82, 0);
  const d11 = ptR(0.82, 0.67);
  const d01 = ptR(0.54, 0.67);

  const ptL = (t: number, z: number): [number, number] => [
    fx + (lx - fx) * t,
    fy + (ly - fy) * t - z * h,
  ];
  const w00 = ptL(0.52, 0.24);
  const w10 = ptL(0.84, 0.24);
  const w11 = ptL(0.84, 0.64);
  const w01 = ptL(0.52, 0.64);
  const wm0 = ptL(0.68, 0.24);
  const wm1 = ptL(0.68, 0.64);
  const wh0 = ptL(0.52, 0.44);
  const wh1 = ptL(0.84, 0.44);

  return (
    <g>
      <Lift dy={4} blur={3} opacity={0.18}>
        <polygon points={`${fx},${fy} ${rx},${ry} ${rt[0]},${rt[1]} ${ft[0]},${ft[1]}`} fill="#EFF6FF" stroke={C.push} strokeWidth={1.6} strokeLinejoin="round" />
        <polygon points={`${fx},${fy} ${lx},${ly} ${lt[0]},${lt[1]} ${ft[0]},${ft[1]}`} fill="#ECFDF5" stroke={C.support} strokeWidth={1.6} strokeLinejoin="round" />
        <polygon points={`${bt[0]},${bt[1]} ${rt[0]},${rt[1]} ${ft[0]},${ft[1]} ${lt[0]},${lt[1]}`} fill="#FEF3C7" fillOpacity={0.7} stroke={C.woodDark} strokeWidth={1.6} strokeLinejoin="round" />
      </Lift>

      {/* Hidden back edges so opposite walls are also perceived */}
      <line x1={lx} y1={ly} x2={bx} y2={by} stroke={C.ink2} strokeWidth={1.1} strokeDasharray="4 3" opacity={0.5} />
      <line x1={rx} y1={ry} x2={bx} y2={by} stroke={C.ink2} strokeWidth={1.1} strokeDasharray="4 3" opacity={0.5} />
      <line x1={bx} y1={by} x2={bt[0]} y2={bt[1]} stroke={C.ink2} strokeWidth={1.1} strokeDasharray="4 3" opacity={0.5} />

      <polygon points={`${d00} ${d10} ${d11} ${d01}`} fill="#DDA873" stroke={C.friction} strokeWidth={1.5} strokeDasharray="4 2" strokeLinejoin="round" />
      <circle cx={(d00[0] + d10[0]) / 2 - 4} cy={(d00[1] + d01[1]) / 2} r={1.8} fill="#78350F" />

      <polygon points={`${w00} ${w10} ${w11} ${w01}`} fill="#BAE6FD" stroke={C.friction} strokeWidth={1.5} strokeDasharray="4 2" strokeLinejoin="round" />
      <line x1={wm0[0]} y1={wm0[1]} x2={wm1[0]} y2={wm1[1]} stroke="#8A5A2B" strokeWidth={1.1} />
      <line x1={wh0[0]} y1={wh0[1]} x2={wh1[0]} y2={wh1[1]} stroke="#8A5A2B" strokeWidth={1.1} />

      <T x={(bt[0] + ft[0]) / 2} y={(bt[1] + ft[1]) / 2 + 4} anchor="middle" size={14} weight={700} color={C.ink} halo="#FBF0D3">
        ছাদ 5 × 4
      </T>
      <T x={fx + 22} y={fy - h * 0.56} anchor="middle" size={13} weight={700} color={C.push} halo="#EFF6FF">
        5 × 3
      </T>
      <T x={fx - 18} y={fy - h * 0.56} anchor="middle" size={13} weight={700} color={C.support} halo="#ECFDF5">
        4 × 3
      </T>

      {/* Unfold direction hints clear of labels */}
      <path d="M 90 108 Q 70 116 66 132" fill="none" stroke={C.highlight} strokeWidth={1.8} strokeLinecap="round" />
      <polygon points="62,129 70,130 65,137" fill={C.highlight} />
      <path d="M 272 134 Q 290 140 294 156" fill="none" stroke={C.highlight} strokeWidth={1.8} strokeLinecap="round" />
      <polygon points="290,154 298,153 295,161" fill={C.highlight} />

      <line x1={fx + 4} y1={fy + 10} x2={rx + 4} y2={ry + 10} stroke={C.push} strokeWidth={1.6} />
      <Chip x={224} y={200} color={C.push} size={13} pad={9}>দৈর্ঘ্য = 5 মি.</Chip>

      <line x1={fx - 4} y1={fy + 10} x2={lx - 4} y2={ly + 10} stroke={C.support} strokeWidth={1.6} />
      <Chip x={112} y={200} color={C.support} size={13} pad={9}>প্রস্থ = 4 মি.</Chip>

      <line x1={rx + 12} y1={ry} x2={rt[0] + 12} y2={rt[1]} stroke={C.ink2} strokeWidth={1.6} />
      <Chip x={280} y={96} anchor="start" color={C.ink2} size={13} pad={8}>3 মি.</Chip>

      <Callout from={[w11[0] - 4, w11[1] - 2]} to={[56, 58]} color={C.friction} size={13}>জানালা (×2)</Callout>
      <Callout from={[d11[0], d11[1]]} to={[292, 182]} anchor="start" color={C.friction} size={13}>দরজা</Callout>

      <Chip x={180} y={258} size={14.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={12}>
        দেয়াল ও ছাদ = 30 + 24 + 20 = 74 বর্গমি.
      </Chip>
    </g>
  );
}

export default function FigRoomNet() {
  const { stage, setStage } = useStages(2);
  const s = 20;
  const wallH = 3 * s;
  const roomL = 5 * s;
  const roomW = 4 * s;
  const cx = 128;
  const cy = 98;

  const doorW = 1.4 * s;
  const doorH = 2 * s;
  const winW = 1.3 * s;
  const winH = 1.2 * s;

  const topWinX = cx + roomL - winW - 10;
  const topWinY = cy - wallH + 16;
  const rightWinX = cx + roomL + 18;
  const rightWinY = cy + roomW - winW - 8;
  const doorX = cx + 10;
  const doorY = cy + roomW + wallH - doorH;

  return (
    <Figure
      label="5 মিটার × 4 মিটার × 3 মিটার ঘরের ৩-ডি রূপ ও খুলে ফেলা চার দেয়াল-ছাদের জাল"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 302"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      {stage === 0 ? (
        <IsoRoom />
      ) : (
        <g>
          <Lift dy={3} blur={3} opacity={0.16}>
            <rect x={cx} y={cy - wallH} width={roomL} height={wallH} fill="#EFF6FF" stroke={C.push} strokeWidth={1.6} />
            <rect x={cx} y={cy + roomW} width={roomL} height={wallH} fill="#EFF6FF" stroke={C.push} strokeWidth={1.6} />
            <rect x={cx - wallH} y={cy} width={wallH} height={roomW} fill="#ECFDF5" stroke={C.support} strokeWidth={1.6} />
            <rect x={cx + roomL} y={cy} width={wallH} height={roomW} fill="#ECFDF5" stroke={C.support} strokeWidth={1.6} />
            <rect x={cx} y={cy} width={roomL} height={roomW} fill="#FEF9EE" stroke={C.woodDark} strokeWidth={1.5} strokeDasharray="5 3" />
          </Lift>

          <rect x={cx + 7} y={cy + 7} width={roomL - 14} height={roomW - 14} fill="none" stroke="#E5D5B5" strokeWidth={1} />

          <GlassWindow x={topWinX} y={topWinY} w={winW} h={winH} />
          <GlassWindow x={rightWinX} y={rightWinY} w={winH} h={winW} />
          <WoodDoor x={doorX} y={doorY} w={doorW} h={doorH} />

          <T x={cx + roomL / 2} y={cy + roomW / 2 - 4} anchor="middle" size={14} weight={700} color={C.ink}>ছাদ</T>
          <T x={cx + roomL / 2} y={cy + roomW / 2 + 14} anchor="middle" size={13} weight={600} color={C.ink2}>5 × 4 = 20</T>

          <T x={cx - wallH / 2} y={cy + roomW / 2 - 4} anchor="middle" size={13} weight={700} color={C.support}>দেয়াল</T>
          <T x={cx - wallH / 2} y={cy + roomW / 2 + 13} anchor="middle" size={13} weight={600} color={C.ink2}>4 × 3</T>

          <T x={cx + 30} y={cy - wallH / 2 - 3} anchor="middle" size={13} weight={700} color={C.push}>দেয়াল</T>
          <T x={cx + 30} y={cy - wallH / 2 + 14} anchor="middle" size={13} weight={600} color={C.ink2}>5 × 3</T>

          <T x={cx + 68} y={cy + roomW + wallH / 2 - 3} anchor="middle" size={13} weight={700} color={C.push}>দেয়াল</T>
          <T x={cx + 68} y={cy + roomW + wallH / 2 + 14} anchor="middle" size={13} weight={600} color={C.ink2}>5 × 3</T>

          <T x={cx + roomL + wallH / 2} y={cy + 20} anchor="middle" size={13} weight={700} color={C.support}>দেয়াল</T>
          <T x={cx + roomL + wallH / 2} y={cy + 36} anchor="middle" size={13} weight={600} color={C.ink2}>4 × 3</T>

          <Callout from={[topWinX + winW, topWinY + winH / 2]} to={[350, 62]} anchor="end" color={C.friction} size={13}>জানালা 1.3×1.2</Callout>
          <Callout from={[rightWinX + winH / 2, rightWinY + winW]} to={[350, 206]} anchor="end" color={C.friction} size={13}>জানালা 1.3×1.2</Callout>
          <Callout from={[doorX, doorY + doorH / 2]} to={[16, 224]} anchor="start" color={C.friction} size={13}>দরজা 2×1.4</Callout>

          <Dim x1={cx} y1={cy - wallH - 12} x2={cx + roomL} y2={cy - wallH - 12} label="5 মি." side="above" color={C.push} />
          <Dim x1={cx - wallH - 12} y1={cy} x2={cx - wallH - 12} y2={cy + roomW} label="4 মি." side="left" color={C.support} />
          <Dim x1={cx - wallH} y1={cy + roomW + 10} x2={cx} y2={cy + roomW + 10} label="3 মি." side="below" color={C.ink2} />

          <Chip x={180} y={278} size={14.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={12}>
            চুনকামের তল = 74 − 5.92 = 68.08 বর্গমি.
          </Chip>
        </g>
      )}
    </Figure>
  );
}
