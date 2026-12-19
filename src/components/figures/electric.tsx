import { Charge } from './scene';

/** Apparatus of the static-electricity lessons. */
export function Comb({ x, y, rotate = 0, s = 1 }: { x: number; y: number; rotate?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <rect x={-46} y={-9} width={92} height={13} rx={5} fill="#E5484D" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-43 + i * 5.6} y={2} width={3} height={17} rx={1.4} fill="#E5484D" />)}
    </g>
  );
}

/** One kind of charge before (+) and (–) have been taught: a yellow dot or a purple square. */
export function Kind({ x, y, kind }: { x: number; y: number; kind: 'dot' | 'square' }) {
  return kind === 'dot'
    ? <circle cx={x} cy={y} r={6.5} fill="#FFE04A" stroke="#7A5A12" strokeWidth={1.5} />
    : <rect x={x - 6} y={y - 6} width={12} height={12} fill="#6D3FC4" stroke="#fff" strokeWidth={1.5} />;
}

export function Balloon({ x, y, color = '#E0567A', charged, tilt = 0, s = 1 }: { x: number; y: number; color?: string; charged?: boolean; tilt?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <path d="M 0 33 l -5 8 h 10 Z" fill={color} />
      <ellipse rx={26} ry={33} fill={color} />
      <ellipse cx={-10} cy={-14} rx={6} ry={10} fill="#fff" opacity={0.4} transform="rotate(20 -10 -14)" />
      {charged && [[-9, 8], [10, -6], [6, 17]].map(([cx, cy]) => <Kind key={cx} x={cx} y={cy} kind="dot" />)}
    </g>
  );
}

export function PaperBit({ x, y, tilt = 0, s = 1 }: { x: number; y: number; tilt?: number; s?: number }) {
  return <rect x={-8} y={-5} width={16} height={10} rx={1.5} transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} fill="#fff" stroke="#8A8578" strokeWidth={1.2} />;
}

/** The book's kind of atom: nucleus with protons (+) and neutrons, electrons on two rings. `outer` = electrons on the outer ring. */
export function Atom({ x, y, outer, s = 1 }: { x: number; y: number; outer: number; s?: number }) {
  const spots = [0, 180, 90].slice(0, outer);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={62} fill="#EAF1FB" stroke="#8FA7C9" strokeWidth={1.6} strokeDasharray="5 5" />
      <circle r={36} fill="#F7FAFE" stroke="#8FA7C9" strokeWidth={1.6} strokeDasharray="5 5" />
      {[[-9, -7], [9, 8], [-8, 9], [9, -8]].map(([cx, cy]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={7.5} fill="#A3ACBA" />)}
      <Charge x={0} y={-11} sign="+" r={7.5} />
      <Charge x={-10} y={3} sign="+" r={7.5} />
      <Charge x={8} y={3} sign="+" r={7.5} />
      <Charge x={0} y={-36} sign="-" r={7.5} />
      <Charge x={0} y={36} sign="-" r={7.5} />
      {spots.map((a) => <Charge key={a} x={62 * Math.cos((a * Math.PI) / 180)} y={-62 * Math.sin((a * Math.PI) / 180)} sign="-" r={7.5} />)}
    </g>
  );
}

/** A seesaw that tips toward the side with more charges. (x, y) = pivot. */
export function ChargeScale({ x, y, plus, minus }: { x: number; y: number; plus: number; minus: number }) {
  const tip = Math.sign(minus - plus) * 10;
  return (
    <g>
      <path d={`M ${x} ${y} l -13 24 h 26 Z`} fill="#8A8578" />
      <g transform={`rotate(${tip} ${x} ${y})`}>
        <rect x={x - 62} y={y - 3} width={124} height={6} rx={3} fill="#5F5A4F" />
        {Array.from({ length: plus }, (_, i) => <Charge key={i} x={x - 52 + (i % 3) * 18} y={y - 12 - Math.floor(i / 3) * 17} sign="+" />)}
        {Array.from({ length: minus }, (_, i) => <Charge key={i} x={x + 16 + (i % 3) * 18} y={y - 12 - Math.floor(i / 3) * 17} sign="-" />)}
      </g>
    </g>
  );
}
