import { useId } from 'react';
import { Chip, Lift } from './art';
import { C, Dim, Figure, T } from './kit';

export default function FigAreaCard() {
  const clipId = `ac${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const x0 = 66;
  const y0 = 68;
  const w1 = 126;
  const w2 = 82;
  const h1 = 60;
  const h2 = 52;
  const W = w1 + w2;
  const H = h1 + h2;

  return (
    <Figure
      label="(2x + 4) মিটার দৈর্ঘ্য ও (x − 5) মিটার প্রস্থের আয়তাকার কার্ডের ক্ষেত্রফল মডেল"
      caption="আয়তাকার কার্ডকে চারটি অংশে ভাগ করলে ক্ষেত্রফল হয় 2x², +4x, −10x ও −20; সব মিলিয়ে 2x² − 6x − 20 বর্গমিটার।"
      viewBox="0 0 360 294"
    >
      <Chip x={x0 + W / 2} y={20} size={13.5} weight={700} color={C.push} bg="#EFF6FF" border={C.push} width={144}>
        দৈর্ঘ্য = (2x + 4) মি.
      </Chip>

      <Dim x1={x0} y1={54} x2={x0 + w1} y2={54} label="2x" side="above" color={C.push} size={14} />
      <Dim x1={x0 + w1} y1={54} x2={x0 + W} y2={54} label="+4" side="above" color={C.push} size={14} />

      <Dim x1={x0 - 12} y1={y0} x2={x0 - 12} y2={y0 + h1} label="x" side="left" color={C.support} size={14} />
      <Dim x1={x0 - 12} y1={y0 + h1} x2={x0 - 12} y2={y0 + H} label="−5" side="left" color={C.friction} size={14} />

      <Dim x1={x0 + W + 12} y1={y0} x2={x0 + W + 12} y2={y0 + H} label="x − 5" side="right" color={C.support} size={13.5} />
      <T x={x0 + W + 18} y={y0 + H / 2 - 14} anchor="start" size={13} weight={600} color={C.support}>প্রস্থ</T>

      <defs>
        <clipPath id={clipId}>
          <rect x={x0} y={y0} width={W} height={H} rx={6} />
        </clipPath>
      </defs>

      <Lift dy={3} blur={3}>
        <rect x={x0} y={y0} width={W} height={H} rx={6} fill={C.paper} stroke={C.ink} strokeWidth={2.2} />
      </Lift>

      <g clipPath={`url(#${clipId})`}>
        <rect x={x0} y={y0} width={w1} height={h1} fill="#DBEAFE" stroke={C.ink} strokeWidth={1.4} />
        <rect x={x0 + w1} y={y0} width={w2} height={h1} fill="#D1FAE5" stroke={C.ink} strokeWidth={1.4} />
        <rect x={x0} y={y0 + h1} width={w1} height={h2} fill="#FEE2E2" stroke={C.ink} strokeWidth={1.4} />
        <rect x={x0 + w1} y={y0 + h1} width={w2} height={h2} fill="#FECACA" stroke={C.ink} strokeWidth={1.4} />
      </g>
      <rect x={x0} y={y0} width={W} height={H} rx={6} fill="none" stroke={C.ink} strokeWidth={2.2} />

      <T x={x0 + w1 / 2} y={y0 + 27} anchor="middle" size={16} weight={700} color={C.push}>2x²</T>
      <T x={x0 + w1 / 2} y={y0 + 47} anchor="middle" size={13} color={C.ink2}>2x × x</T>

      <T x={x0 + w1 + w2 / 2} y={y0 + 27} anchor="middle" size={16} weight={700} color={C.support}>+4x</T>
      <T x={x0 + w1 + w2 / 2} y={y0 + 47} anchor="middle" size={13} color={C.ink2}>4 × x</T>

      <T x={x0 + w1 / 2} y={y0 + h1 + 24} anchor="middle" size={16} weight={700} color={C.friction}>−10x</T>
      <T x={x0 + w1 / 2} y={y0 + h1 + 42} anchor="middle" size={13} color={C.ink2}>2x × (−5)</T>

      <T x={x0 + w1 + w2 / 2} y={y0 + h1 + 24} anchor="middle" size={16} weight={700} color={C.friction}>−20</T>
      <T x={x0 + w1 + w2 / 2} y={y0 + h1 + 42} anchor="middle" size={13} color={C.ink2}>4 × (−5)</T>

      <T x={180} y={210} anchor="middle" size={14} weight={600} color={C.ink}>
        2x² + 4x − 10x − 20
      </T>
      <path d="M 142 216 V 224 H 214 V 216" fill="none" stroke={C.friction} strokeWidth={1.5} />
      <T x={178} y={239} anchor="middle" size={13.5} weight={700} color={C.friction}>
        +4x − 10x = −6x
      </T>

      <Chip x={180} y={270} size={15} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={250}>
        ক্ষেত্রফল = (2x² − 6x − 20) বর্গমি.
      </Chip>
    </Figure>
  );
}
