import { useId } from 'react';
import { Chip, Lift } from './art';
import { C, Dim, Figure, StageSteps, T, useStages } from './kit';

const STAGES = ['ভিতরে রাস্তা', 'বাইরে রাস্তা'];
const CAPTIONS = [
  'মাঠের ভিতরে 3 মি. রাস্তা বাদ দিলে ভিতরের মাপ (40 − 2×3) = 34 মি. ও (20 − 2×3) = 14 মি.; তাই রাস্তার ক্ষেত্রফল 800 − 476 = 324 বর্গমি.।',
  'মাঠের বাইরে 3 মি. রাস্তা থাকলে বাইরের মাপ (40 + 2×3) = 46 মি. ও (20 + 2×3) = 26 মি.; তাই রাস্তার ক্ষেত্রফল 1196 − 800 = 396 বর্গমি.।',
];

function GrassField({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const clipId = `grass${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const stripeW = 14;
  const count = Math.ceil(w / stripeW);
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={x} y={y} width={w} height={h} rx={2} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x={x} y={y} width={w} height={h} fill="#BBF7D0" />
        {Array.from({ length: count }, (_, i) =>
          i % 2 === 0 ? <rect key={i} x={x + i * stripeW} y={y} width={stripeW} height={h} fill="#DCFCE7" /> : null,
        )}
        <rect x={x + 6} y={y + 6} width={w - 12} height={h - 12} fill="none" stroke="#FFFFFF" strokeWidth={1.3} strokeOpacity={0.75} />
        <line x1={x + w / 2} y1={y + 6} x2={x + w / 2} y2={y + h - 6} stroke="#FFFFFF" strokeWidth={1.1} strokeOpacity={0.65} />
        <circle cx={x + w / 2} cy={y + h / 2} r={Math.min(18, h * 0.28)} fill="none" stroke="#FFFFFF" strokeWidth={1.1} strokeOpacity={0.65} />
      </g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill="none" stroke={C.support} strokeWidth={1.8} />
    </g>
  );
}

function PavedBorder({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const cols = Math.floor(w / 16);
  const rows = Math.floor(h / 16);
  return (
    <g>
      <Lift dy={3} blur={3} opacity={0.18}>
        <rect x={x} y={y} width={w} height={h} rx={4} fill="#D6D3CD" stroke="#64748B" strokeWidth={1.8} />
      </Lift>
      {Array.from({ length: cols }, (_, i) => {
        const px = x + ((i + 1) * w) / (cols + 1);
        return (
          <g key={`c${i}`} stroke="#94A3B8" strokeWidth={0.9} opacity={0.65}>
            <line x1={px} y1={y + 1} x2={px} y2={y + 11} />
            <line x1={px} y1={y + h - 11} x2={px} y2={y + h - 1} />
          </g>
        );
      })}
      {Array.from({ length: rows }, (_, i) => {
        const py = y + ((i + 1) * h) / (rows + 1);
        return (
          <g key={`r${i}`} stroke="#94A3B8" strokeWidth={0.9} opacity={0.65}>
            <line x1={x + 1} y1={py} x2={x + 11} y2={py} />
            <line x1={x + w - 11} y1={py} x2={x + w - 1} y2={py} />
          </g>
        );
      })}
    </g>
  );
}

function ShapeSubtraction({ total, inner, diff }: { total: number; inner: number; diff: number }) {
  const y = 230;
  return (
    <g>
      <rect x={36} y={y - 13} width={48} height={26} rx={3} fill="#D6D3CD" stroke="#64748B" strokeWidth={1.3} />
      <rect x={41} y={y - 8} width={38} height={16} rx={1.5} fill="#DCFCE7" stroke={C.support} strokeWidth={1} />
      <T x={60} y={y + 5} anchor="middle" size={13} weight={700} color={C.ink} halo="#DCFCE7">{String(total)}</T>

      <T x={97} y={y + 5} anchor="middle" size={16} weight={700} color={C.ink2}>−</T>

      <rect x={110} y={y - 11} width={42} height={22} rx={3} fill="#BBF7D0" stroke={C.support} strokeWidth={1.4} />
      <T x={131} y={y + 5} anchor="middle" size={13} weight={700} color={C.ink}>{String(inner)}</T>

      <T x={165} y={y + 5} anchor="middle" size={16} weight={700} color={C.ink2}>=</T>

      <Chip x={256} y={y} size={14.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        {`রাস্তা = ${diff} বর্গমি.`}
      </Chip>
    </g>
  );
}

export default function FigPathInside() {
  const { stage, setStage } = useStages(2);
  const s = 4.2;
  const fw = 40 * s;
  const fh = 20 * s;
  const pw = 3 * s;
  const fx = 110;
  const fy = 46;

  return (
    <Figure
      label="40 মিটার × 20 মিটার খেলার মাঠের ভিতরে ও বাইরে 3 মিটার চওড়া রাস্তার তুলনা"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 264"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      {stage === 0 ? (
        <g>
          <PavedBorder x={fx} y={fy} w={fw} h={fh} />
          <GrassField x={fx + pw} y={fy + pw} w={fw - 2 * pw} h={fh - 2 * pw} />

          <T x={fx + fw / 2} y={fy + fh / 2 - 4} anchor="middle" size={13.5} weight={700} color={C.ink} halo="#DCFCE7">
            দৈর্ঘ্য: 40 − 2×3 = 34 মি.
          </T>
          <T x={fx + fw / 2} y={fy + fh / 2 + 14} anchor="middle" size={13.5} weight={700} color={C.support} halo="#DCFCE7">
            প্রস্থ: 20 − 2×3 = 14 মি.
          </T>

          <Dim x1={fx} y1={fy - 10} x2={fx + fw} y2={fy - 10} label="মাঠের দৈর্ঘ্য = 40 মি." side="above" color={C.push} />
          <Dim x1={fx - 10} y1={fy} x2={fx - 10} y2={fy + fh} label="20 মি." side="left" color={C.support} />

          <Dim x1={fx} y1={fy + fh + 11} x2={fx + pw} y2={fy + fh + 11} label="3 মি." side="below" color={C.ink2} />
          <Dim x1={fx + fw - pw} y1={fy + fh + 11} x2={fx + fw} y2={fy + fh + 11} label="3 মি." side="below" color={C.ink2} />
          <Dim x1={fx + fw + 10} y1={fy} x2={fx + fw + 10} y2={fy + pw} label="3 মি." side="right" color={C.ink2} />
          <Dim x1={fx + fw + 10} y1={fy + fh - pw} x2={fx + fw + 10} y2={fy + fh} label="3 মি." side="right" color={C.ink2} />

          <T x={fx + fw / 2} y={fy + fh + 48} anchor="middle" size={13} color={C.muted}>
            দু-পাশেই 3 মি. রাস্তা বাদ গেছে
          </T>
          <ShapeSubtraction total={800} inner={476} diff={324} />
        </g>
      ) : (
        <g>
          <PavedBorder x={fx - pw} y={fy - pw} w={fw + 2 * pw} h={fh + 2 * pw} />
          <GrassField x={fx} y={fy} w={fw} h={fh} />

          <T x={fx + fw / 2} y={fy + fh / 2 - 4} anchor="middle" size={13.5} weight={700} color={C.ink} halo="#DCFCE7">
            মূল মাঠ: 40 মি. × 20 মি.
          </T>
          <T x={fx + fw / 2} y={fy + fh / 2 + 14} anchor="middle" size={13} weight={600} color={C.support} halo="#DCFCE7">
            ক্ষেত্রফল = 800 বর্গমি.
          </T>

          <Dim x1={fx - pw} y1={fy - pw - 10} x2={fx + fw + pw} y2={fy - pw - 10} label="40 + 2×3 = 46 মি." side="above" color={C.push} />
          <Dim x1={fx - pw - 10} y1={fy - pw} x2={fx - pw - 10} y2={fy + fh + pw} label="" side="left" color={C.support} />
          <T x={fx - pw - 16} y={fy + fh / 2 - 3} anchor="end" size={13} weight={700} color={C.support}>20 + 2×3</T>
          <T x={fx - pw - 16} y={fy + fh / 2 + 13} anchor="end" size={13} weight={700} color={C.support}>= 26 মি.</T>

          <Dim x1={fx - pw} y1={fy + fh + pw + 11} x2={fx} y2={fy + fh + pw + 11} label="3 মি." side="below" color={C.ink2} />
          <Dim x1={fx + fw} y1={fy + fh + pw + 11} x2={fx + fw + pw} y2={fy + fh + pw + 11} label="3 মি." side="below" color={C.ink2} />
          <Dim x1={fx + fw + pw + 10} y1={fy - pw} x2={fx + fw + pw + 10} y2={fy} label="3 মি." side="right" color={C.ink2} />
          <Dim x1={fx + fw + pw + 10} y1={fy + fh} x2={fx + fw + pw + 10} y2={fy + fh + pw} label="3 মি." side="right" color={C.ink2} />

          <T x={fx + fw / 2} y={fy + fh + pw + 44} anchor="middle" size={13} color={C.muted}>
            দু-পাশেই 3 মি. রাস্তা বেড়েছে
          </T>
          <ShapeSubtraction total={1196} inner={800} diff={396} />
        </g>
      )}
    </Figure>
  );
}
