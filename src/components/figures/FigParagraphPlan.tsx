import { Callout, Chip, Lift } from './art';
import { C, Figure, T } from './kit';

const PARTS = [
  { y: 50, h: 42, color: C.push, line1: 'One morning I went out', line2: 'on a wooden boat...', label: '1. শুরু' },
  { y: 100, h: 42, color: C.air, line1: 'High waves rose around', line2: 'and the wind howled...', label: '2. দেখা ও শোনা' },
  { y: 150, h: 42, color: C.highlight, line1: 'At first I felt scared,', line2: 'then felt excited...', label: '3. অনুভূতি' },
  { y: 200, h: 42, color: C.support, line1: 'Finally, wind grew calm', line2: 'and reached the shore.', label: '4. শেষ' },
];

export default function FigParagraphPlan() {
  return (
    <Figure
      label="সমুদ্রযাত্রা নিয়ে অনুচ্ছেদ লেখার চার ধাপের ছক — প্রায় 80 শব্দে"
      caption="শুরু, দেখা ও শোনা, নিজের অনুভূতি এবং শেষ — এই চারটি ধাপ সাজিয়ে লিখলে প্রায় 80 শব্দের সুন্দর অনুচ্ছেদ হয়।"
      viewBox="0 0 360 302"
    >
      {/* Real ruled notebook sheet */}
      <Lift dy={2.5} blur={2.5} opacity={0.18}>
        <path d="M 10 12 H 204 L 220 28 V 256 H 10 Z" fill={C.paper} stroke={C.ink2} strokeWidth={1.6} strokeLinejoin="round" />
      </Lift>
      <path d="M 204 12 V 28 H 220 Z" fill="#E7E0D2" stroke={C.ink2} strokeWidth={1.2} strokeLinejoin="round" />

      {/* Red margin line + faint horizontal notebook rules */}
      <line x1={32} y1={14} x2={32} y2={254} stroke="#FCA5A5" strokeWidth={1.4} />
      {[46, 68, 90, 118, 140, 168, 190, 218, 240].map((ry) => (
        <line key={ry} x1={12} y1={ry} x2={218} y2={ry} stroke="#E5E7EB" strokeWidth={1} />
      ))}

      {/* Title + tiny boat doodle on notebook top */}
      <T x={40} y={34} size={13.5} weight={700} color={C.ink}>
        My Sea Voyage
      </T>
      <g transform="translate(162 18)">
        <path d="M 0 12 L 22 12 L 19 16 L 3 16 Z" fill="#8A6A33" />
        <polygon points="11,2 19,10 11,10" fill="#FACC15" stroke="#B45309" strokeWidth={0.8} />
      </g>

      {/* Four paragraph sections on the sheet + Callouts */}
      {PARTS.map((p) => (
        <g key={p.label}>
          <line x1={37} y1={p.y + 4} x2={37} y2={p.y + p.h - 4} stroke={p.color} strokeWidth={3.2} strokeLinecap="round" />
          <T x={44} y={p.y + 18} size={13} color={C.ink}>
            {p.line1}
          </T>
          <T x={44} y={p.y + 36} size={13} color={C.ink2}>
            {p.line2}
          </T>
          <Callout from={[216, p.y + p.h / 2]} to={[234, p.y + p.h / 2]} color={p.color} size={13} anchor="start">
            {p.label}
          </Callout>
        </g>
      ))}

      {/* Word count result chip */}
      <Chip x={180} y={280} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700}>
        দৈর্ঘ্য: about 80 words (7–8 বাক্য)
      </Chip>
    </Figure>
  );
}
