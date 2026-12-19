/** Small everyday things that stand for the data in the maths charts. Each is centred on (x, y) and about 40 wide at s = 1. */
const DARK = '#3A3F4A';

function Wheels({ at, y = 10, r = 5 }: { at: number[]; y?: number; r?: number }) {
  return <g>{at.map((cx) => <g key={cx}><circle cx={cx} cy={y} r={r} fill={DARK} /><circle cx={cx} cy={y} r={r * 0.4} fill="#D5DBE2" /></g>)}</g>;
}

export type VehicleKind = 'bus' | 'bike' | 'taxi' | 'lorry' | 'cycle';

export function Vehicle({ x, y, kind, s = 1, color = '#D9482F' }: { x: number; y: number; kind: VehicleKind; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {kind === 'bus' && <g><rect x={-24} y={-14} width={48} height={24} rx={4} fill={color} />{[-19, -8, 3, 14].map((wx) => <rect key={wx} x={wx} y={-10} width={8} height={8} rx={1} fill="#DDF1FB" />)}<rect x={-24} y={2} width={48} height={3} fill="#FFE9A8" /><Wheels at={[-13, 13]} /></g>}
      {kind === 'taxi' && <g><path d="M -22 8 V 0 Q -22 -3 -17 -3 L -10 -12 H 8 L 15 -3 Q 22 -3 22 2 V 8 Z" fill="#F5B921" stroke="#A87400" /><path d="M -8 -10 H -1 V -3 H -13 Z M 2 -10 H 7 L 12 -3 H 2 Z" fill="#DDF1FB" /><rect x={-5} y={-16} width={10} height={4} rx={1} fill={DARK} /><Wheels at={[-12, 12]} y={8} /></g>}
      {kind === 'lorry' && <g><rect x={-25} y={-12} width={32} height={20} rx={2} fill="#7A5FC0" /><path d="M 9 -6 H 18 L 25 2 V 8 H 9 Z" fill="#B59EE0" /><path d="M 12 -3 H 17 L 21 2 H 12 Z" fill="#DDF1FB" /><Wheels at={[-16, -4, 17]} y={9} /></g>}
      {kind === 'bike' && <g><path d="M -13 6 L -5 -5 H 8 L 14 6" fill="none" stroke="#2F9A6A" strokeWidth={5} strokeLinejoin="round" /><path d="M -14 -7 H -1" stroke={DARK} strokeWidth={4} strokeLinecap="round" /><path d="M 8 -5 L 5 -13 H 12" fill="none" stroke={DARK} strokeWidth={2.5} /><Wheels at={[-14, 15]} y={7} r={7} /></g>}
      {kind === 'cycle' && <g fill="none" stroke="#2563EB" strokeWidth={2.5}><circle cx={-13} cy={5} r={9} stroke={DARK} /><circle cx={14} cy={5} r={9} stroke={DARK} /><path d="M -13 5 L -5 -8 H 9 L 0 5 H -13 M -5 -8 L 0 5 M 9 -8 L 14 5 M 9 -8 L 7 -14 H 13 M -9 -10 H -2" /></g>}
    </g>
  );
}

export type GoodsKind = 'loaf' | 'slice' | 'cake' | 'biscuit';

export function Goods({ x, y, kind, s = 1 }: { x: number; y: number; kind: GoodsKind; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {kind === 'loaf' && <g><path d="M -22 10 V -4 Q -22 -13 -11 -12 H 11 Q 22 -13 22 -4 V 10 Z" fill="#C98544" stroke="#8A5523" /><path d="M -10 -10 l 4 8 M 0 -10 l 4 8 M 10 -10 l 4 8" stroke="#F3D6A8" strokeWidth={2.4} /></g>}
      {kind === 'slice' && <g>{[-9, 0, 9].map((dx) => <path key={dx} d={`M ${dx - 10} 11 V -3 Q ${dx - 14} -12 ${dx} -12 Q ${dx + 14} -12 ${dx + 10} -3 V 11 Z`} fill="#F9E7C4" stroke="#B5762F" strokeWidth={2} />)}</g>}
      {kind === 'cake' && <g><path d="M -18 11 V -2 H 18 V 11 Z" fill="#F3BFD4" stroke="#B2557F" /><path d="M -18 -2 q 4 7 9 0 t 9 0 t 9 0 t 9 0" fill="#fff" /><path d="M -18 -2 Q 0 -10 18 -2" fill="#fff" stroke="#B2557F" /><circle cy={-9} r={4} fill="#E5484D" /></g>}
      {kind === 'biscuit' && <g>{[[-9, 3], [9, 4], [0, -6]].map(([cx, cy]) => <g key={cx}><circle cx={cx} cy={cy} r={10} fill="#DDA45A" stroke="#94622A" /><circle cx={cx - 3} cy={cy - 2} r={1.6} fill="#6B4317" /><circle cx={cx + 3} cy={cy + 2} r={1.6} fill="#6B4317" /></g>)}</g>}
    </g>
  );
}

export type SportKind = 'cricket' | 'football' | 'badminton';

export function Sport({ x, y, kind, s = 1 }: { x: number; y: number; kind: SportKind; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {kind === 'cricket' && <g><g transform="rotate(40)"><rect x={-4.5} y={-8} width={9} height={24} rx={2.5} fill="#E9C58B" stroke="#8A5523" /><rect x={-2} y={-19} width={4} height={12} rx={2} fill={DARK} /></g><circle cx={13} cy={9} r={5} fill="#D9363B" /></g>}
      {kind === 'football' && <g><circle r={12} fill="#fff" stroke={DARK} strokeWidth={1.6} /><path d="M 0 -5 L 5 -1 L 3 5 H -3 L -5 -1 Z" fill={DARK} /><path d="M 0 -5 V -12 M 5 -1 L 11 -4 M 3 5 L 7 10 M -3 5 L -7 10 M -5 -1 L -11 -4" stroke={DARK} strokeWidth={1.4} /></g>}
      {kind === 'badminton' && <g><path d="M -9 -12 L -4 5 H 4 L 9 -12 Q 0 -8 -9 -12 Z" fill="#fff" stroke="#5F6B7A" strokeWidth={1.4} /><path d="M -3 -9 L -1 5 M 3 -9 L 1 5" stroke="#9AA3AF" /><path d="M -4.5 5 H 4.5 V 8 Q 0 15 -4.5 8 Z" fill="#E5484D" /></g>}
    </g>
  );
}

export function Mango({ x, y, s = 1, color = '#F5A72E' }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -11 0 Q -12 -14 2 -13 Q 15 -10 11 4 Q 4 14 -5 10 Q -11 7 -11 0 Z" fill={color} />
      <path d="M 2 -13 q 6 -10 15 -6 q -5 7 -15 6" fill="#4E9A4A" />
    </g>
  );
}
