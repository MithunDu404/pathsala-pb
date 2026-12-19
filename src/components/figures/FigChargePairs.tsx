import { Arrow, C, Figure, T } from './kit';
import { Charge, Takeaway } from './scene';

type Sign = '+' | '-';
const THINGS: Record<string, { name: string; sign: Sign; color: string }> = {
  wool: { name: 'মাফলার', sign: '+', color: '#E58A4B' },
  glass: { name: 'কাচ', sign: '-', color: '#A9D5E6' },
  silk: { name: 'সিল্ক', sign: '+', color: '#E79ABB' },
  ebonite: { name: 'এবোনাইট', sign: '-', color: '#5B5F6B' },
};
const ROWS = [
  { tag: 'ক', a: 'wool', b: 'ebonite' },
  { tag: 'খ', a: 'glass', b: 'ebonite' },
  { tag: 'গ', a: 'wool', b: 'silk' },
];

function Thing({ x, y, id }: { x: number; y: number; id: string }) {
  const t = THINGS[id];
  const rod = id === 'glass' || id === 'ebonite';
  return (
    <g>
      {rod ? <rect x={x - 34} y={y - 11} width={68} height={22} rx={11} fill={t.color} stroke="#00000033" /> : <path d={`M ${x - 32} ${y - 14} q 16 -6 32 0 t 32 0 v 28 q -16 6 -32 0 t -32 0 Z`} fill={t.color} stroke="#00000022" />}
      <Charge x={x - 18} y={y} sign={t.sign} r={7.5} /><Charge x={x} y={y} sign={t.sign} r={7.5} /><Charge x={x + 18} y={y} sign={t.sign} r={7.5} />
      <T x={x} y={y + 34} anchor="middle" size={14} weight={700}>{t.name}</T>
    </g>
  );
}

export default function FigChargePairs() {
  return (
    <Figure viewBox="0 0 360 382" label="তিন জোড়া বস্তুর আকর্ষণ ও বিকর্ষণ" caption="আগে প্রতিটির চিহ্ন বসাও, তারপর জোড়া মেলাও: চিহ্ন আলাদা হলে টানে, এক হলে ঠেলে।">
      <rect x={2} y={2} width={356} height={80} rx={12} fill="#FFFEFA" stroke="#D9D2C3" />
      <Thing x={50} y={32} id="wool" /><Thing x={132} y={32} id="glass" />
      <line x1={180} y1={14} x2={180} y2={72} stroke="#D9D2C3" />
      <Thing x={228} y={32} id="silk" /><Thing x={310} y={32} id="ebonite" />
      {ROWS.map((r, i) => {
        const y = 92 + i * 84;
        const pull = THINGS[r.a].sign !== THINGS[r.b].sign;
        const color = pull ? C.support : C.friction;
        return (
          <g key={r.tag}>
            <rect x={2} y={y} width={356} height={76} rx={12} fill={pull ? '#E6F6EE' : '#FCEBE9'} stroke={color} />
            <T x={20} y={y + 42} anchor="middle" size={17} weight={700}>{r.tag}</T>
            <Thing x={78} y={y + 30} id={r.a} /><Thing x={302} y={y + 30} id={r.b} />
            <Arrow x1={pull ? 120 : 166} y1={y + 24} x2={pull ? 158 : 124} y2={y + 24} color={color} width={6} />
            <Arrow x1={pull ? 260 : 214} y1={y + 24} x2={pull ? 222 : 256} y2={y + 24} color={color} width={6} />
            <T x={190} y={y + 60} anchor="middle" size={17} weight={700} color={color}>{pull ? 'আকর্ষণ' : 'বিকর্ষণ'}</T>
          </g>
        );
      })}
      <Takeaway y={362}>চিহ্ন আলাদা → টান · চিহ্ন এক → ঠেলা</Takeaway>
    </Figure>
  );
}
