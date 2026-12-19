import { useId } from 'react';
import { Chip, Lift } from './art';
import { C, Dim, Figure, StageSteps, T, useStages } from './kit';

const STAGES = ['(a + b)²', '(10 + 2)²', '(a − b)²'];
const CAPTIONS = [
  '(a + b) বাহুর বর্গক্ষেত্রকে ভাগ করলে একটি a², দুটি ab ও একটি b² অংশ পাওয়া যায়: (a + b)² = a² + 2ab + b²।',
  'সংখ্যার উদাহরণে (10 + 2)² = 10² + 2×10×2 + 2² = 100 + 20 + 20 + 4 = 144।',
  'পুরো a² বর্গ থেকে দুটি ab ফালি বাদ দিলে মাঝের b² অংশ দু-বার বাদ যায়, তাই +b² যোগ হয়: (a − b)² = a² − 2ab + b²।',
];

function HatchOverlay({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const step = 9;
  const lines: string[] = [];
  for (let d = step; d < w + h; d += step) {
    const x1 = Math.max(0, d - h);
    const y1 = Math.min(h, d);
    const x2 = Math.min(w, d);
    const y2 = Math.max(0, d - w);
    lines.push(`M ${x + x1} ${y + y1} L ${x + x2} ${y + y2}`);
  }
  return <path d={lines.join(' ')} stroke={C.friction} strokeWidth={1} opacity={0.22} />;
}

export default function FigSquareIdentity() {
  const clipId = `sq${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { stage, setStage } = useStages(3);
  const x0 = 86;
  const y0 = 42;
  const a = 104;
  const b = 56;
  const total = a + b;

  return (
    <Figure
      label="বর্গক্ষেত্রের ক্ষেত্রফল দ্বারা (a + b)², (10 + 2)² ও (a − b)² অভেদের জ্যামিতিক প্রমাণ"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 280"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={x0} y={y0} width={total} height={total} rx={4} />
        </clipPath>
      </defs>

      <Lift dy={3} blur={3}>
        <rect x={x0} y={y0} width={total} height={total} rx={4} fill={C.paper} stroke={C.ink} strokeWidth={2.2} />
      </Lift>

      {stage <= 1 && (
        <g clipPath={`url(#${clipId})`}>
          <rect x={x0} y={y0} width={a} height={a} fill="#DBEAFE" stroke={C.ink} strokeWidth={1.4} />
          <rect x={x0 + a} y={y0} width={b} height={a} fill="#D1FAE5" stroke={C.ink} strokeWidth={1.4} />
          <rect x={x0} y={y0 + a} width={a} height={b} fill="#D1FAE5" stroke={C.ink} strokeWidth={1.4} />
          <rect x={x0 + a} y={y0 + a} width={b} height={b} fill="#EDE9FE" stroke={C.ink} strokeWidth={1.4} />
        </g>
      )}

      {stage === 0 && (
        <g>
          <T x={x0 + a / 2} y={y0 + a / 2 - 2} anchor="middle" size={17} weight={700} color={C.push}>a²</T>
          <T x={x0 + a / 2} y={y0 + a / 2 + 16} anchor="middle" size={13} color={C.ink2}>a × a</T>

          <T x={x0 + a + b / 2} y={y0 + a / 2 - 2} anchor="middle" size={15} weight={700} color={C.support}>ab</T>
          <T x={x0 + a + b / 2} y={y0 + a / 2 + 16} anchor="middle" size={13} color={C.ink2}>a × b</T>

          <T x={x0 + a / 2} y={y0 + a + b / 2 - 2} anchor="middle" size={15} weight={700} color={C.support}>ab</T>
          <T x={x0 + a / 2} y={y0 + a + b / 2 + 16} anchor="middle" size={13} color={C.ink2}>a × b</T>

          <T x={x0 + a + b / 2} y={y0 + a + b / 2 - 2} anchor="middle" size={15} weight={700} color={C.weight}>b²</T>
          <T x={x0 + a + b / 2} y={y0 + a + b / 2 + 16} anchor="middle" size={13} color={C.ink2}>b × b</T>

          <Dim x1={x0} y1={y0 - 11} x2={x0 + a} y2={y0 - 11} label="a" side="above" color={C.push} size={14} />
          <Dim x1={x0 + a} y1={y0 - 11} x2={x0 + total} y2={y0 - 11} label="b" side="above" color={C.weight} size={14} />
          <Dim x1={x0 - 11} y1={y0} x2={x0 - 11} y2={y0 + a} label="a" side="left" color={C.push} size={14} />
          <Dim x1={x0 - 11} y1={y0 + a} x2={x0 - 11} y2={y0 + total} label="b" side="left" color={C.weight} size={14} />
          <Dim x1={x0 + total + 12} y1={y0} x2={x0 + total + 12} y2={y0 + total} label="a + b" side="right" color={C.ink} size={14} />

          <T x={180} y={226} anchor="middle" size={14} weight={600} color={C.ink2}>
            a² + ab + ab + b²
          </T>
          <Chip x={180} y={256} size={15} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={208}>
            (a + b)² = a² + 2ab + b²
          </Chip>
        </g>
      )}

      {stage === 1 && (
        <g>
          <T x={x0 + a / 2} y={y0 + a / 2 - 2} anchor="middle" size={17} weight={700} color={C.push}>100</T>
          <T x={x0 + a / 2} y={y0 + a / 2 + 16} anchor="middle" size={13} color={C.ink2}>10 × 10</T>

          <T x={x0 + a + b / 2} y={y0 + a / 2 - 2} anchor="middle" size={15} weight={700} color={C.support}>20</T>
          <T x={x0 + a + b / 2} y={y0 + a / 2 + 16} anchor="middle" size={13} color={C.ink2}>10 × 2</T>

          <T x={x0 + a / 2} y={y0 + a + b / 2 - 2} anchor="middle" size={15} weight={700} color={C.support}>20</T>
          <T x={x0 + a / 2} y={y0 + a + b / 2 + 16} anchor="middle" size={13} color={C.ink2}>2 × 10</T>

          <T x={x0 + a + b / 2} y={y0 + a + b / 2 - 2} anchor="middle" size={15} weight={700} color={C.weight}>4</T>
          <T x={x0 + a + b / 2} y={y0 + a + b / 2 + 16} anchor="middle" size={13} color={C.ink2}>2 × 2</T>

          <Dim x1={x0} y1={y0 - 11} x2={x0 + a} y2={y0 - 11} label="10" side="above" color={C.push} size={14} />
          <Dim x1={x0 + a} y1={y0 - 11} x2={x0 + total} y2={y0 - 11} label="2" side="above" color={C.weight} size={14} />
          <Dim x1={x0 - 11} y1={y0} x2={x0 - 11} y2={y0 + a} label="10" side="left" color={C.push} size={14} />
          <Dim x1={x0 - 11} y1={y0 + a} x2={x0 - 11} y2={y0 + total} label="2" side="left" color={C.weight} size={14} />
          <Dim x1={x0 + total + 12} y1={y0} x2={x0 + total + 12} y2={y0 + total} label="10 + 2" side="right" color={C.ink} size={14} />

          <T x={180} y={226} anchor="middle" size={14} weight={600} color={C.ink2}>
            100 + 20 + 20 + 4
          </T>
          <Chip x={180} y={256} size={15} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={142}>
            (10 + 2)² = 144
          </Chip>
        </g>
      )}

      {stage === 2 && (
        <g>
          <g clipPath={`url(#${clipId})`}>
            <rect x={x0} y={y0} width={a} height={a} fill="#DBEAFE" stroke={C.push} strokeWidth={2} />
            <rect x={x0 + a} y={y0} width={b} height={a} fill="#FEE2E2" stroke={C.friction} strokeWidth={1.2} strokeDasharray="4 3" />
            <HatchOverlay x={x0 + a} y={y0} w={b} h={a} />
            <rect x={x0} y={y0 + a} width={a} height={b} fill="#FEE2E2" stroke={C.friction} strokeWidth={1.2} strokeDasharray="4 3" />
            <HatchOverlay x={x0} y={y0 + a} w={a} h={b} />
            <rect x={x0 + a} y={y0 + a} width={b} height={b} fill="#EDE9FE" stroke={C.weight} strokeWidth={1.8} />
          </g>

          <T x={x0 + a / 2} y={y0 + a / 2 + 5} anchor="middle" size={16} weight={700} color={C.push}>(a − b)²</T>
          <T x={x0 + a + b / 2} y={y0 + a / 2 + 4} anchor="middle" size={13} weight={700} color={C.friction} halo="#FEE2E2">বাদ</T>
          <T x={x0 + a / 2} y={y0 + a + b / 2 + 5} anchor="middle" size={13} weight={700} color={C.friction} halo="#FEE2E2">বাদ</T>
          <T x={x0 + a + b / 2} y={y0 + a + b / 2 + 5} anchor="middle" size={14} weight={700} color={C.weight}>+b²</T>

          <Dim x1={x0} y1={y0 - 11} x2={x0 + a} y2={y0 - 11} label="a − b" side="above" color={C.push} size={13.5} />
          <Dim x1={x0 + a} y1={y0 - 11} x2={x0 + total} y2={y0 - 11} label="b" side="above" color={C.friction} size={14} />
          <Dim x1={x0 - 11} y1={y0} x2={x0 - 11} y2={y0 + a} label="a − b" side="left" color={C.push} size={13.5} />
          <Dim x1={x0 - 11} y1={y0 + a} x2={x0 - 11} y2={y0 + total} label="b" side="left" color={C.friction} size={14} />
          <Dim x1={x0 + total + 12} y1={y0} x2={x0 + total + 12} y2={y0 + total} label="a" side="right" color={C.ink} size={14} />

          <T x={180} y={226} anchor="middle" size={13} weight={600} color={C.ink2}>
            দুটি ab ফালি বাদ, দু-বার বাদ যাওয়া b² যোগ
          </T>
          <Chip x={180} y={256} size={15} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={208}>
            (a − b)² = a² − 2ab + b²
          </Chip>
        </g>
      )}

      <rect x={x0} y={y0} width={total} height={total} rx={4} fill="none" stroke={C.ink} strokeWidth={2.2} />
    </Figure>
  );
}
