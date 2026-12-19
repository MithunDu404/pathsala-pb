import { C, Figure, T } from './kit';
import { LOOKS, Someone, Takeaway } from './scene';

const ROWS = [
  ['বল', 'ডাইন', 'নিউটন'],
  ['দূরত্ব', 'সেন্টিমিটার', 'মিটার'],
  ['আধান', 'ই.এস.ইউ', 'কুলম্ব'],
  ['শূন্যস্থানে K', '1', '9 × 10⁹'],
];

export default function FigChargeUnits() {
  return (
    <Figure viewBox="0 0 360 366" label="গাউসের উপায় ও SI উপায়ের এককের তুলনা" caption="একই জিনিস মাপার দুটি আলাদা ভাষা। একই ভাষার একক একসঙ্গে ব্যবহার করতে হয়। (SI-তে K-এর একক নিউটন·মিটার²/কুলম্ব²)">
      <rect x={96} y={74} width={126} height={246} rx={14} fill="#FFF3D6" stroke={C.highlight} strokeWidth={1.6} />
      <rect x={230} y={74} width={126} height={246} rx={14} fill="#E3EEFD" stroke={C.push} strokeWidth={1.6} />
      <Someone x={159} y={84} s={0.7} mood="happy" look={LOOKS.girl} shadow={false} />
      <Someone x={293} y={84} s={0.7} facing={-1} mood="happy" look={LOOKS.boy} shadow={false} />
      <rect x={97} y={75} width={124} height={34} rx={13} fill="#FCE3A6" /><rect x={231} y={75} width={124} height={34} rx={13} fill="#C6DBFB" />
      <T x={159} y={98} anchor="middle" size={16} weight={700}>গাউসের উপায়</T>
      <T x={293} y={98} anchor="middle" size={16} weight={700}>SI উপায়</T>
      {ROWS.map(([name, g, si], i) => {
        const y = 144 + i * 50;
        return (
          <g key={name}>
            {i > 0 && <line x1={6} x2={354} y1={y - 31} y2={y - 31} stroke="#CFC7B5" strokeDasharray="4 4" />}
            <T x={6} y={y} size={14} weight={700}>{name}</T>
            <T x={159} y={y} anchor="middle" size={i === 3 ? 20 : 16} weight={700} color={C.highlight}>{g}</T>
            <T x={293} y={y} anchor="middle" size={i === 3 ? 20 : 16} weight={700} color={C.push}>{si}</T>
          </g>
        );
      })}
      <Takeaway y={346}>SI উপায়ে K কিন্তু 1 নয়!</Takeaway>
    </Figure>
  );
}
