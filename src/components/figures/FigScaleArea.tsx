import { useId } from 'react';
import { Chip, Lift } from './art';
import { C, Dim, Figure, StageSteps, T, useStages } from './kit';

const STAGES = ['মূল (15×8)', 'দৈর্ঘ্য 2 গুণ', 'উভয় 2 গুণ', 'উভয় অর্ধেক'];
const CAPTIONS = [
  'মূল ছবির কাগজের দৈর্ঘ্য 15 সেমি. ও প্রস্থ 8 সেমি., তাই ক্ষেত্রফল 120 বর্গসেমি.।',
  'প্রস্থ এক রেখে দৈর্ঘ্য দ্বিগুণ (30 সেমি.) করলে মূল কাগজের 2টি টুকরো পাশাপাশি বসে, তাই ক্ষেত্রফল 240 বর্গসেমি.।',
  'দৈর্ঘ্য ও প্রস্থ দুটোই দ্বিগুণ (30×16) করলে মূল কাগজের 4টি টুকরো বসে, তাই ক্ষেত্রফল 480 বর্গসেমি.।',
  'দৈর্ঘ্য ও প্রস্থ দুটোই অর্ধেক (7.5×4) করলে ক্ষেত্রফল মূল কাগজের এক-চতুর্থাংশ (30 বর্গসেমি.) হয়।',
];

const CASES = [
  { l: 15, w: 8, lLabel: '15 সেমি.', wLabel: '8 সেমি.', result: 'ক্ষেত্রফল = 15 × 8 = 120 বর্গসেমি.' },
  { l: 30, w: 8, lLabel: '30 সেমি.', wLabel: '8 সেমি.', result: '2 × 120 = 240 বর্গসেমি. (2 গুণ)' },
  { l: 30, w: 16, lLabel: '30 সেমি.', wLabel: '16 সেমি.', result: '4 × 120 = 480 বর্গসেমি. (4 গুণ)' },
  { l: 7.5, w: 4, lLabel: '7.5 সেমি.', wLabel: '4 সেমি.', result: '120 ÷ 4 = 30 বর্গসেমি. (¼ অংশ)' },
];

function DrawingSheet({ x, y, w, h, label = '120' }: { x: number; y: number; w: number; h: number; label?: string }) {
  const clipId = `sheet${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={x + 4} y={y + 4} width={Math.max(4, w - 8)} height={Math.max(4, h - 8)} rx={2} />
        </clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={3} fill="#EFF6FF" stroke={C.push} strokeWidth={1.8} />
      <g clipPath={`url(#${clipId})`} opacity={0.42}>
        <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} fill="#DBEAFE" />
        <circle cx={x + w * 0.78} cy={y + h * 0.3} r={Math.min(7, h * 0.14)} fill="#FBBF24" />
        <path d={`M ${x + 4} ${y + h - 4} L ${x + w * 0.36} ${y + h * 0.56} L ${x + w * 0.65} ${y + h - 4} Z`} fill="#86EFAC" />
        <path d={`M ${x + w * 0.45} ${y + h - 4} L ${x + w * 0.76} ${y + h * 0.5} L ${x + w - 4} ${y + h - 4} Z`} fill="#4ADE80" />
      </g>
      <rect x={x + 4} y={y + 4} width={Math.max(4, w - 8)} height={Math.max(4, h - 8)} rx={2} fill="none" stroke="#93C5FD" strokeWidth={1} />
      <T x={x + w / 2} y={y + h / 2 + 5} anchor="middle" size={14} weight={700} color={C.ink} halo="#EFF6FF">
        {label}
      </T>
    </g>
  );
}

export default function FigScaleArea() {
  const { stage, setStage } = useStages(4);
  const s = 7.0;
  const x0 = 88;
  const y0 = 32;
  const origW = 15 * s;
  const origH = 8 * s;
  const cur = CASES[stage];
  const cw = cur.l * s;
  const ch = cur.w * s;

  return (
    <Figure
      label="আয়তাকার ছবির কাগজের দৈর্ঘ্য ও প্রস্থ দ্বিগুণ বা অর্ধেক করলে ক্ষেত্রফলের পরিবর্তন"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 218"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      {stage === 0 && (
        <g>
          <Lift dy={3} blur={3} opacity={0.18}>
            <DrawingSheet x={x0} y={y0} w={origW} h={origH} label="120 বর্গসেমি." />
          </Lift>
          <T x={x0 + origW / 2} y={y0 + origH + 24} anchor="middle" size={13} weight={600} color={C.ink2}>
            দীপুর আঁকার কাগজ: 15 সেমি. × 8 সেমি.
          </T>
        </g>
      )}

      {stage === 1 && (
        <g>
          <Lift dy={3} blur={3} opacity={0.18}>
            <DrawingSheet x={x0} y={y0} w={origW} h={origH} />
            <DrawingSheet x={x0 + origW} y={y0} w={origW} h={origH} />
          </Lift>
          <rect x={x0} y={y0} width={origW} height={origH} fill="none" stroke={C.ink} strokeWidth={1.8} strokeDasharray="5 4" />
          <T x={x0 + cw / 2} y={y0 + ch + 24} anchor="middle" size={13} weight={600} color={C.ink2}>
            মূল কাগজের 2টি টুকরো পাশাপাশি বসেছে
          </T>
        </g>
      )}

      {stage === 2 && (
        <g>
          <Lift dy={3} blur={3} opacity={0.18}>
            {[0, 1].map((row) =>
              [0, 1].map((col) => (
                <DrawingSheet key={`${row}-${col}`} x={x0 + col * origW} y={y0 + row * origH} w={origW} h={origH} />
              )),
            )}
          </Lift>
          <rect x={x0} y={y0} width={origW} height={origH} fill="none" stroke={C.ink} strokeWidth={2} strokeDasharray="5 4" />
        </g>
      )}

      {stage === 3 && (
        <g>
          <rect x={x0} y={y0} width={origW} height={origH} fill={C.stage} stroke={C.ink2} strokeWidth={1.6} strokeDasharray="5 4" />
          <line x1={x0 + origW / 2} y1={y0} x2={x0 + origW / 2} y2={y0 + origH} stroke={C.ink2} strokeWidth={1.2} strokeDasharray="4 3" />
          <line x1={x0} y1={y0 + origH / 2} x2={x0 + origW} y2={y0 + origH / 2} stroke={C.ink2} strokeWidth={1.2} strokeDasharray="4 3" />
          {[
            [1, 0],
            [0, 1],
            [1, 1],
          ].map(([col, row]) => (
            <T key={`${col}-${row}`} x={x0 + col * cw + cw / 2} y={y0 + row * ch + ch / 2 + 5} anchor="middle" size={13} color={C.muted}>
              30
            </T>
          ))}
          <Lift dy={2} blur={2} opacity={0.2}>
            <DrawingSheet x={x0} y={y0} w={cw} h={ch} label="30" />
          </Lift>
          <T x={x0 + origW / 2} y={y0 + origH + 24} anchor="middle" size={13} weight={600} color={C.ink2}>
            মূল 120 বর্গসেমি.-এর 4 ভাগের 1 ভাগ
          </T>
        </g>
      )}

      <Dim x1={x0} y1={y0 - 11} x2={x0 + cw} y2={y0 - 11} label={cur.lLabel} side="above" color={C.push} />
      <Dim x1={x0 - 11} y1={y0} x2={x0 - 11} y2={y0 + ch} label={cur.wLabel} side="left" color={C.support} />

      <Chip x={180} y={174} size={14.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={13}>
        {cur.result}
      </Chip>

      {stage > 0 && (
        <T x={180} y={206} anchor="middle" size={13} color={C.muted}>
          ড্যাশ রেখা = মূল 15 × 8 মাপের কাগজ
        </T>
      )}
    </Figure>
  );
}
