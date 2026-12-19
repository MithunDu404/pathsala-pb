import { Chip, Lift } from './art';
import { C, Dim, Figure, T } from './kit';

const CELL = 40;
const COLS = 5;
const ROWS = 4;
const X0 = 96;
const Y0 = 52;
const W = COLS * CELL;
const H = ROWS * CELL;
const WALL = 8;

export default function FigRoomFloor() {
  return (
    <Figure
      label="5 মিটার দৈর্ঘ্য ও 4 মিটার প্রস্থের ঘরের মেঝে 1 বর্গমিটারের 20টি টালিতে ঢাকা"
      caption="প্রতি সারিতে 5টি টালি, এমন 4টি সারি: 5 × 4 = 20টি 1 বর্গমিটারের টালি, তাই মেঝের ক্ষেত্রফল 20 বর্গমি.।"
      viewBox="0 0 360 312"
    >
      <Lift dy={3} blur={3}>
        <rect x={X0 - WALL} y={Y0 - WALL} width={W + WALL * 2} height={H + WALL * 2} rx={3} fill="#8C8577" />
        <rect x={X0} y={Y0} width={W} height={H} fill="#F4E6CC" />
      </Lift>
      {Array.from({ length: ROWS }, (_, r) =>
        Array.from({ length: COLS }, (_, c) => (
          <rect key={`${r}-${c}`} x={X0 + c * CELL + 1.5} y={Y0 + r * CELL + 1.5} width={CELL - 3} height={CELL - 3} rx={3}
            fill={r === 0 && c === 0 ? '#BFDBFE' : r === 0 ? '#E0ECFB' : c === 0 ? '#D8F0E4' : '#F9EFDC'}
            stroke={r === 0 && c === 0 ? C.push : '#D8C3A0'} strokeWidth={r === 0 && c === 0 ? 2 : 1} />
        )),
      )}
      {Array.from({ length: COLS }, (_, c) => (
        <T key={`c${c}`} x={X0 + c * CELL + CELL / 2} y={Y0 + CELL / 2 + 5} anchor="middle" size={14} weight={700} color={C.push}>{String(c + 1)}</T>
      ))}
      {Array.from({ length: ROWS - 1 }, (_, r) => (
        <T key={`r${r}`} x={X0 + CELL / 2} y={Y0 + (r + 1) * CELL + CELL / 2 + 5} anchor="middle" size={14} weight={700} color={C.support}>{String(r + 2)}</T>
      ))}
      <rect x={X0 + W - 64} y={Y0 + H - 1} width={44} height={WALL + 2} fill="#F3EFE6" />
      <path d={`M ${X0 + W - 64} ${Y0 + H} A 44 44 0 0 0 ${X0 + W - 20} ${Y0 + H - 44}`} fill="none" stroke="#8C8577" strokeWidth={1.2} strokeDasharray="3 3" />
      <line x1={X0 + W - 20} y1={Y0 + H} x2={X0 + W - 20} y2={Y0 + H - 44} stroke="#8C8577" strokeWidth={3} strokeLinecap="round" />
      <T x={X0 + W - 42} y={Y0 + H + 26} anchor="middle" size={12.5} color={C.muted}>দরজা</T>

      <Dim x1={X0} y1={Y0 - 20} x2={X0 + W} y2={Y0 - 20} label="দৈর্ঘ্য = 5 মি. (5টি টালি)" side="above" color={C.push} />
      <Dim x1={X0 - 20} y1={Y0} x2={X0 - 20} y2={Y0 + H} label="প্রস্থ = 4 মি." side="left" color={C.support} />
      <T x={X0 - 26} y={Y0 + H / 2 + 22} anchor="end" size={12.5} color={C.support}>(4টি সারি)</T>

      <rect x={58} y={Y0 + H + 34} width={20} height={20} rx={3} fill="#BFDBFE" stroke={C.push} strokeWidth={2} />
      <Chip x={86} y={Y0 + H + 44} anchor="start" color={C.push} size={12.5}>প্রতি টালি = 1 মি. × 1 মি. = 1 বর্গমি.</Chip>
      <Chip x={180} y={Y0 + H + 80} size={15} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7">ক্ষেত্রফল = 5 × 4 = 20 বর্গমি.</Chip>
    </Figure>
  );
}
