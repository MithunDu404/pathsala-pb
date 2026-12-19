import { Badge } from './art';
import { Arrow, C, Figure, T } from './kit';
import { Ball, Takeaway } from './scene';

const FALL = [40, 52, 88, 148];

export default function FigThreeLaws() {
  return (
    <Figure viewBox="0 0 360 302" label="পতনশীল বস্তুর তিনটি সূত্র তিনটি ছবিতে" caption="তিনটি ছবিতেই বস্তু থেমে থাকা অবস্থা থেকে ছাড়া হয়েছে, আর বায়ুর বাধা নেই ধরা হয়েছে।">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={2 + i * 120} y={2} width={114} height={256} rx={12} fill="#EAF6FC" stroke="#B9D7E6" />
          <rect x={2 + i * 120} y={172} width={114} height={8} fill="#8CC36B" />
          <Badge x={59 + i * 120} y={19} n={i + 1} />
        </g>
      ))}
      <Ball x={36} y={148} r={14} color="#59616E" />
      <Ball x={82} y={153} r={9} color="#E9A13B" />
      <path d="M 36 38 V 130 M 82 38 V 140" stroke="#8A8578" strokeWidth={1.6} strokeDasharray="4 4" />
      <line x1={18} y1={164} x2={102} y2={164} stroke={C.support} strokeWidth={2.4} />
      {FALL.map((y, i) => <g key={y}><Ball x={162} y={y} r={8} ghost={i < 3} />{i > 0 && <Arrow x1={184} y1={y - 6} x2={184} y2={y - 6 + i * 11} color={C.push} width={5} />}</g>)}
      <T x={196} y={56} size={13}>কম</T><T x={196} y={162} size={13} weight={700}>বেশি</T>
      {FALL.map((y, i) => <g key={y}><Ball x={276} y={y} r={8} ghost={i < 3} />{i > 0 && <path d={`M 292 ${FALL[i - 1]} h 8 V ${y} h -8`} fill="none" stroke={C.support} strokeWidth={2.4} />}</g>)}
      <T x={306} y={122} size={13} weight={700} color={C.support}>বড়ো</T><T x={306} y={138} size={13} weight={700} color={C.support}>ফাঁক</T>
      {[['ভারী-হালকা', 'সমান দ্রুত', 'নামে'], ['সময় বাড়লে', 'বেগ', 'বাড়ে'], ['সময় বাড়লে', 'পেরোনো দূরত্ব', 'বাড়ে']].map((lines, i) => lines.map((l, j) => (
        <T key={l + j} x={59 + i * 120} y={202 + j * 20} anchor="middle" size={14.5} weight={j ? 700 : 400}>{l}</T>
      )))}
      <Takeaway y={281}>গ্যালিলিওর তিনটি সূত্র</Takeaway>
    </Figure>
  );
}
