import { Arrow, C, Figure, T } from './kit';
import { Takeaway } from './scene';
import { Vehicle } from './things';

const CELL = 21;

function Fraction({ x, y, top, bottom, color = C.ink }: { x: number; y: number; top: string; bottom: string; color?: string }) {
  return <g><T x={x} y={y - 6} anchor="middle" size={24} weight={700} color={color}>{top}</T><line x1={x - 22} x2={x + 22} y1={y + 2} y2={y + 2} stroke={color} strokeWidth={2.4} /><T x={x} y={y + 25} anchor="middle" size={24} weight={700} color={color}>{bottom}</T></g>;
}

export default function FigTaxiHundred() {
  return (
    <Figure viewBox="0 0 360 282" label="100টি ঘরের 14টি ট্যাক্সি, অর্থাৎ 7/50 অংশ" caption="100টি ঘরে 14টি ট্যাক্সি। দুটি করে ঘর জোড়া বাঁধলে মোট 50টি জোড়া, তার 7টি ট্যাক্সির। তাই 14/100 আর 7/50 একই অংশ।">
      {Array.from({ length: 100 }, (_, i) => {
        const x = 8 + (i % 10) * CELL;
        const y = 14 + Math.floor(i / 10) * CELL;
        return <g key={i}><rect x={x} y={y} width={CELL} height={CELL} fill={i < 14 ? '#FFE08A' : '#FFFEFA'} stroke="#D3CBBA" />{i < 14 && <Vehicle x={x + CELL / 2} y={y + CELL / 2 + 1} kind="taxi" s={0.4} />}</g>;
      })}
      {Array.from({ length: 50 }, (_, i) => <rect key={i} x={8 + (i % 5) * CELL * 2} y={14 + Math.floor(i / 5) * CELL} width={CELL * 2} height={CELL} fill="none" stroke={i < 7 ? C.highlight : '#A39B89'} strokeWidth={i < 7 ? 2.6 : 1} />)}
      <T x={290} y={28} anchor="middle" size={14.5} weight={700}>14% মানে</T>
      <Fraction x={290} y={64} top="14" bottom="100" />
      <Arrow x1={290} y1={98} x2={290} y2={130} color={C.highlight} width={4} />
      <T x={290} y={150} anchor="middle" size={14} weight={700} color={C.highlight}>2টি করে জোড়া</T>
      <Fraction x={290} y={186} top="7" bottom="50" color={C.support} />
      <Takeaway y={258}>ট্যাক্সি = পুরো বৃত্তের 7/50 অংশ</Takeaway>
    </Figure>
  );
}
