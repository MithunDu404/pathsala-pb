import { useId } from 'react';
import { Beaker, Chip, Liquid, T, Wood } from './art';
import { Arrow, C, Dim, Figure } from './kit';

export default function FigBottleTub() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bottom = 192;
  const holeY = 180;
  const tubTop = 146;
  const bottleTop = 58;

  return (
    <Figure
      label="বড়ো গামলায় জল বেশি হলেও সরু ও লম্বা বোতলে জলের উচ্চতা H বেশি হওয়ায় বোতলের ফুটো দিয়ে জল বেশি দূরে ছিটকে যায়"
      caption="গামলার চেয়ে বোতলে জল কম হলেও জলের উচ্চতা H বেশি হওয়ায় চাপ বেশি, তাই বোতলের জল বেশি দূরে ছিটকে পড়ছে।"
      viewBox="0 0 360 258"
    >
      <defs>
        <clipPath id={`btl-${uid}`}>
          <path d="M 213 38 H 229 V 50 L 241 64 V 192 H 201 V 64 L 213 50 Z" />
        </clipPath>
        <linearGradient id={`btl-glass-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
          <stop offset="0.22" stopColor="#FFFFFF" stopOpacity={0.05} />
          <stop offset="0.85" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.35} />
        </linearGradient>
      </defs>

      <Wood x={10} y={bottom} w={340} h={11} />

      <Chip x={84} y={108} color={C.ink} bg={C.paper} border="#D9D2C3" size={13}>
        গামলা (5 কেজি)
      </Chip>
      <Beaker x={38} bottom={bottom} w={92} h={66} level={bottom - tubTop} />
      <Arrow x1={108} y1={holeY} x2={125} y2={holeY} color={C.push} width={3.6} />
      <circle cx={130} cy={holeY} r={3.2} fill={C.ink} stroke={C.paper} strokeWidth={1} />
      <path d={`M 132 ${holeY} Q 152 ${holeY + 1} 166 ${bottom}`} fill="none" stroke="#9CC9E8" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
      <path d={`M 132 ${holeY} Q 152 ${holeY + 1} 166 ${bottom}`} fill="none" stroke={C.waterDeep} strokeWidth={2.8} strokeLinecap="round" className="fig-flow" />
      <circle cx={166} cy={bottom - 1} r={2.2} fill={C.waterDeep} />

      <Dim x1={27} y1={tubTop} x2={27} y2={holeY} label="h" side="left" color={C.ink2} size={14} />

      <g clipPath={`url(#btl-${uid})`}>
        <rect x={201} y={38} width={40} height={154} fill="#EEF6FA" fillOpacity={0.65} />
        <Liquid x={201} y={bottleTop} w={40} h={bottom - bottleTop} />
        <rect x={201} y={38} width={40} height={154} fill={`url(#btl-glass-${uid})`} />
      </g>
      <path
        d="M 211 38 H 231 M 213 38 V 50 L 201 64 V 192 H 241 V 64 L 229 50 V 38"
        fill="none"
        stroke="#6B7A86"
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      <rect x={212} y={32} width={18} height={6} rx={2} fill="#64748B" />

      <Chip x={294} y={54} color={C.ink} bg={C.paper} border="#D9D2C3" size={13}>
        বোতল (1 কেজি)
      </Chip>
      <Arrow x1={202} y1={holeY} x2={236} y2={holeY} color={C.push} width={4.4} />
      <circle cx={241} cy={holeY} r={3.2} fill={C.ink} stroke={C.paper} strokeWidth={1} />
      <path d={`M 243 ${holeY} Q 296 ${holeY} 342 ${bottom}`} fill="none" stroke="#9CC9E8" strokeWidth={5.5} strokeLinecap="round" opacity={0.5} />
      <path d={`M 243 ${holeY} Q 296 ${holeY} 342 ${bottom}`} fill="none" stroke={C.push} strokeWidth={3} strokeLinecap="round" className="fig-flow" />
      <circle cx={342} cy={bottom - 1} r={2.5} fill={C.push} />
      <circle cx={336} cy={bottom - 3} r={1.8} fill={C.waterDeep} />

      <Dim x1={190} y1={bottleTop} x2={190} y2={holeY} label="H" side="left" color={C.push} size={14} />

      <Chip x={298} y={148} color={C.push} bg="#EFF6FF" border={C.push} size={13} pad={7}>
        বেশি দূরে যায়
      </Chip>

      <T x={84} y={220} anchor="middle" size={13} weight={600} color={C.ink2}>
        উচ্চতা h কম → চাপ কম
      </T>
      <T x={262} y={220} anchor="middle" size={13} weight={700} color={C.push}>
        উচ্চতা H বেশি → চাপ বেশি
      </T>

      <Chip x={180} y={244} size={14} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight} pad={12}>
        চাপ ঠিক করে তরলের উচ্চতা, মোট ভর নয়
      </Chip>
    </Figure>
  );
}
