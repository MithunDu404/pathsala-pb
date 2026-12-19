import { useId } from 'react';
import { Callout, Chip, Liquid, Panel, Wood } from './art';
import { Arrow, C, Dim, Figure } from './kit';

const BOTTLE = 'M 140 40 H 180 V 50 Q 200 54 200 72 V 222 Q 200 230 192 230 H 128 Q 120 230 120 222 V 72 Q 120 54 140 50 Z';
const SURFACE = 82;
const HOLE = 212;
const JET = '#4F97CF';

function Jet({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={JET} strokeWidth={4} />
    </g>
  );
}

export default function FigAllDirections() {
  const clip = `bottle${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Figure
      label="প্লাস্টিকের জলভর্তি বোতলের তলার কাছে একই উচ্চতায় চারদিকে চারটি ফুটো দিয়ে সমান বেগে জল বেরোচ্ছে"
      caption="চারটি ফুটোই তলার কাছে একই উচ্চতায়, তাই প্রতিটির ওপরে জলের উচ্চতা (h) সমান। চারটি ধারাই সমান বেগে, সমান দূরে যায়: ওই গভীরতায় চাপ সবদিকে সমান।"
      viewBox="0 0 360 316"
    >
      <defs>
        <clipPath id={clip}>
          <path d={BOTTLE} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clip})`}>
        <rect x={118} y={38} width={84} height={194} fill="#EEF6FA" fillOpacity={0.7} />
        <Liquid x={118} y={SURFACE} w={84} h={150} />
      </g>
      <path d={BOTTLE} fill="none" stroke="#6B7A86" strokeWidth={2.6} strokeLinejoin="round" />
      <rect x={137} y={30} width={46} height={11} rx={3} fill={C.push} />
      <Wood x={108} y={232} w={104} h={10} />
      <rect x={118} y={242} width={8} height={30} fill="#A97A47" />
      <rect x={194} y={242} width={8} height={30} fill="#A97A47" />
      <rect x={24} y={262} width={272} height={14} rx={4} fill="#E7E2D6" stroke="#B9B2A3" strokeWidth={1.2} />
      <Liquid x={27} y={265} w={266} h={9} />

      <Jet d={`M 118 ${HOLE} Q 70 ${HOLE - 4} 52 264`} />
      <Jet d={`M 202 ${HOLE} Q 250 ${HOLE - 4} 268 264`} />
      <circle cx={120} cy={HOLE} r={3.2} fill="#1E3A5F" />
      <circle cx={200} cy={HOLE} r={3.2} fill="#1E3A5F" />
      <circle cx={160} cy={HOLE} r={3.6} fill="#1E3A5F" />

      <Arrow x1={152} y1={HOLE - 14} x2={128} y2={HOLE - 14} color={C.support} width={3.5} />
      <Arrow x1={168} y1={HOLE - 14} x2={192} y2={HOLE - 14} color={C.support} width={3.5} />
      <Dim x1={160} y1={SURFACE} x2={160} y2={HOLE - 6} label="h" side="right" color={C.ink} />

      <Callout from={[196, SURFACE]} to={[296, 64]}>জলের উপরিতল</Callout>
      <Callout from={[120, HOLE]} to={[62, 150]}>একই উচ্চতায় ফুটো</Callout>

      <Panel x={268} y={112} w={84} h={104} title="ওপর থেকে">
        <circle cx={310} cy={168} r={17} fill="#BFE0F5" stroke="#6B7A86" strokeWidth={2} />
        {[[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => (
          <Arrow key={`${dx}${dy}`} x1={310 + dx * 18} y1={168 + dy * 18} x2={310 + dx * 38} y2={168 + dy * 38} color={JET} width={3} />
        ))}
      </Panel>

      <Chip x={180} y={300} size={14} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight}>একই গভীরতায় চাপ সবদিকে সমান</Chip>
    </Figure>
  );
}
