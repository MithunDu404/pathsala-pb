import { useId } from 'react';
import { C, Figure, T } from './kit';
import { LOOKS, Say, Scene, Someone, Takeaway } from './scene';

function ClayDoll({ x, y, half = false }: { x: number; y: number; half?: boolean }) {
  const clipId = `doll${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const body = (
    <g>
      <ellipse cx={0} cy={14} rx={11} ry={2.4} fill="#1C1B18" opacity={0.12} />
      <path d="M -9 13 L -5 -2 L 5 -2 L 9 13 Z" fill="#D97736" stroke="#8A4517" strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M -6 10 Q 0 12 6 10" fill="none" stroke="#FDE68A" strokeWidth={1.3} />
      <path d="M -10 2 Q -6 -2 -4 -2 M 10 2 Q 6 -2 4 -2" fill="none" stroke="#C26124" strokeWidth={2.8} strokeLinecap="round" />
      <circle cx={0} cy={-8} r={5.5} fill="#E59866" stroke="#8A4517" strokeWidth={1.3} />
      <path d="M -5.5 -9 Q 0 -16 5.5 -9 Q 2 -11 -5.5 -9 Z" fill="#3B2314" />
      <circle cx={-1.8} cy={-8.2} r={0.8} fill={C.ink} />
      <circle cx={1.8} cy={-8.2} r={0.8} fill={C.ink} />
      <path d="M -1.6 -5.8 Q 0 -4.5 1.6 -5.8" fill="none" stroke="#7C2D12" strokeWidth={1} strokeLinecap="round" />
    </g>
  );

  if (!half) return <g transform={`translate(${x} ${y})`}>{body}</g>;

  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={clipId}>
          <rect x={-14} y={-18} width={14} height={36} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>{body}</g>
      <line x1={0} y1={-15} x2={0} y2={15} stroke="#8A4517" strokeWidth={1.3} strokeDasharray="2.5 2" />
    </g>
  );
}

const ROWS = [
  { day: 'সোম', full: 4, half: false, total: '80' },
  { day: 'মঙ্গল', full: 4, half: true, total: '90' },
  { day: 'বুধ', full: 5, half: false, total: '100' },
  { day: 'বৃহস্পতি', full: 3, half: false, total: '60' },
];
const TOP = 138;
const ROW = 42;

export default function FigDollPictograph() {
  return (
    <Figure viewBox="0 0 360 360" label="নিয়ামতচাচার চার দিনের তৈরি মাটির পুতুলের চিত্রলেখ" caption="মঙ্গলবারের সারি দেখো: 4টি পুরো পুতুল মানে 80, আর আধখানা মানে 10। মোট 90টি।">
      <Scene h={100} sky="dawn">
        <rect y={88} width={360} height={14} fill="#C9A36B" />
        <Someone x={46} y={94} s={0.76} mood="happy" look={LOOKS.elder} front={[30, -56]} />
        <ClayDoll x={77} y={48} />
        <Say x={218} y={34} lines={['একটা ছবি = 20টি পুতুল,', 'আধখানা ছবি = 10টি']} tail={[66, 30]} />
      </Scene>
      <rect x={2} y={108} width={356} height={30 + ROWS.length * ROW} rx={10} fill="#FFFEFA" stroke="#CFC7B6" />
      <T x={40} y={129} anchor="middle" size={14} weight={700}>বার</T>
      <T x={186} y={129} anchor="middle" size={14} weight={700}>তৈরি পুতুল</T>
      <T x={326} y={129} anchor="middle" size={14} weight={700}>মোট</T>
      {ROWS.map((r, i) => {
        const y = TOP + i * ROW;
        return (
          <g key={r.day}>
            <rect x={3} y={y} width={354} height={ROW - 1} fill={i % 2 ? '#FFFEFA' : '#F6EFDF'} />
            <T x={40} y={y + 26} anchor="middle" size={14.5} weight={700}>{r.day}</T>
            {Array.from({ length: r.full }, (_, k) => <ClayDoll key={k} x={102 + k * 42} y={y + 21} />)}
            {r.half && <ClayDoll x={102 + r.full * 42} y={y + 21} half />}
            <T x={326} y={y + 28} anchor="middle" size={18} weight={700} color={C.highlight}>{r.total}</T>
          </g>
        );
      })}
      <Takeaway y={336}>ছবি গোনো, 20 দিয়ে গুণ করো</Takeaway>
    </Figure>
  );
}
