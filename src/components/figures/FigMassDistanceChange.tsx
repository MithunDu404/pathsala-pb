import { Arrow, C, Dim, Figure, T } from './kit';
import { Ball, Takeaway } from './scene';

export default function FigMassDistanceChange() {
  return (
    <Figure viewBox="0 0 360 318" label="ভর 3 গুণ ও দূরত্ব 5 গুণ হলে বল 3/25 গুণ" caption="ভর 3 গুণ হওয়ায় বল 3 গুণ হতে চায়, কিন্তু দূরত্ব 5 গুণ হওয়ায় 5 × 5 = 25 দিয়ে ভাগ হয়ে যায়।">
      <rect x={1} y={1} width={358} height={86} rx={12} fill="#FFFEFA" stroke="#D9D2C3" />
      <T x={14} y={24} size={14.5} weight={700}>আগে</T>
      <Ball x={34} y={48} r={14} color="#4C8DF0" /><T x={34} y={53} anchor="middle" size={14} weight={700} color="#fff">m</T>
      <Ball x={90} y={48} r={14} color="#4C8DF0" /><T x={90} y={53} anchor="middle" size={14} weight={700} color="#fff">m</T>
      <Dim x1={34} y1={70} x2={90} y2={70} label="" color={C.support} />
      <T x={100} y={76} size={15} weight={700} color={C.support}>d</T>
      <T x={240} y={54} anchor="middle" size={16} weight={700} color={C.weight}>আগের বল = F₁</T>
      <rect x={1} y={97} width={358} height={92} rx={12} fill="#FFFEFA" stroke="#D9D2C3" />
      <T x={14} y={120} size={14.5} weight={700}>এখন</T>
      <Ball x={34} y={146} r={14} color="#4C8DF0" /><T x={34} y={151} anchor="middle" size={14} weight={700} color="#fff">m</T>
      <Ball x={314} y={142} r={23} color="#4C8DF0" /><T x={314} y={147} anchor="middle" size={15} weight={700} color="#fff">3m</T>
      <Dim x1={34} y1={174} x2={314} y2={174} label="" color={C.support} />
      <T x={174} y={164} anchor="middle" size={15} weight={700} color={C.support}>5d (আগের 5 গুণ)</T>
      <g>
        <rect x={10} y={204} width={96} height={54} rx={10} fill="#E3EEFD" stroke={C.push} />
        <T x={58} y={226} anchor="middle" size={14}>ভরের জন্য</T><T x={58} y={248} anchor="middle" size={18} weight={700} color={C.push}>× 3</T>
        <rect x={122} y={204} width={110} height={54} rx={10} fill="#E3F6EC" stroke={C.support} />
        <T x={177} y={226} anchor="middle" size={14}>দূরত্বের জন্য</T><T x={177} y={248} anchor="middle" size={18} weight={700} color={C.support}>÷ 25</T>
        <Arrow x1={240} y1={231} x2={268} y2={231} color={C.highlight} width={5} />
        <T x={314} y={240} anchor="middle" size={24} weight={700} color={C.weight}>3/25</T>
      </g>
      <Takeaway y={290}>নতুন বল = আগের বলের 3/25 গুণ</Takeaway>
    </Figure>
  );
}
