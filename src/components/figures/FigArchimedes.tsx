import { useId } from 'react';
import { Beaker, Chip, Lift, Panel, T, Wood } from './art';
import { Arrow, C, Figure, Spring } from './kit';

function Stone({ cx, cy, uid }: { cx: number; cy: number; uid: string }) {
  return (
    <Lift dy={2} blur={2} opacity={0.2}>
      <defs>
        <linearGradient id={`st-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8A847A" />
          <stop offset="1" stopColor="#524E47" />
        </linearGradient>
      </defs>
      <polygon
        points={`${cx - 14},${cy - 12} ${cx + 12},${cy - 15} ${cx + 17},${cy + 4} ${cx + 3},${cy + 14} ${cx - 16},${cy + 5}`}
        fill={`url(#st-${uid})`}
        stroke={C.ink}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Lift>
  );
}

function MiniScale({ x, y, pointerY }: { x: number; y: number; pointerY: number }) {
  return (
    <g>
      <rect x={x} y={y} width={16} height={60} rx={3} fill={C.paper} stroke={C.ink2} strokeWidth={1.5} />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={x} y1={y + 8 + i * 11} x2={x + 8} y2={y + 8 + i * 11} stroke={C.ink2} strokeWidth={1.2} />
      ))}
      <line x1={x - 10} y1={pointerY} x2={x + 12} y2={pointerY} stroke={C.friction} strokeWidth={2.8} strokeLinecap="round" />
      <circle cx={x + 12} cy={pointerY} r={2.5} fill={C.friction} />
    </g>
  );
}

export default function FigArchimedes() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bottom = 212;
  const surfaceY = 136;

  return (
    <Figure
      label="স্প্রিং তুলায় ঝোলানো পাথরের পাঠ বাতাসের চেয়ে জলে ডোবানো অবস্থায় কম হয় এবং সরে যাওয়া জল পাশের পাত্রে জমা হয়"
      caption="পাথরটিকে জলে ডোবালে উপরের প্লবতার কারণে স্প্রিং তুলার পাঠ কমে যায়, আর এই কমে যাওয়া পাঠ সরে যাওয়া জলের ওজনের সমান।"
      viewBox="0 0 360 278"
    >
      <Panel x={8} y={18} w={118} h={222} />
      <Chip x={67} y={18} color={C.ink} bg={C.paper} border="#D9D2C3" size={13}>
        1. বাতাসে
      </Chip>
      <Wood x={16} y={32} w={102} h={7} />
      <Wood x={16} y={bottom} w={102} h={8} />

      <Spring x={32} y={39} length={58} coils={6} />
      <MiniScale x={44} y={42} pointerY={97} />
      <Chip x={96} y={96} color={C.weight} bg="#F5F3FF" border={C.weight} size={13} pad={5}>
        বেশি পাঠ
      </Chip>

      <line x1={32} y1={97} x2={32} y2={132} stroke={C.metal} strokeWidth={2} />
      <Stone cx={32} cy={146} uid={`a-${uid}`} />
      <Arrow x1={32} y1={160} x2={32} y2={198} color={C.weight} width={4.5} />
      <Chip x={80} y={180} color={C.weight} bg="#F5F3FF" border={C.weight} size={13} pad={6}>
        ওজন
      </Chip>

      <Panel x={132} y={18} w={220} h={222} />
      <Chip x={242} y={18} color={C.ink} bg={C.paper} border="#D9D2C3" size={13}>
        2. জলে ডোবানো
      </Chip>
      <Wood x={140} y={32} w={116} h={7} />
      <Wood x={140} y={bottom} w={204} h={8} />

      <Spring x={198} y={39} length={38} coils={5} />
      <MiniScale x={212} y={42} pointerY={77} />
      <Chip x={268} y={76} color={C.support} bg="#ECFDF5" border={C.support} size={13} pad={6}>
        কম পাঠ
      </Chip>

      <Beaker x={144} bottom={bottom} w={102} h={92} level={76} />
      <line x1={198} y1={77} x2={198} y2={140} stroke={C.metal} strokeWidth={2} />
      <Stone cx={198} cy={154} uid={`b-${uid}`} />

      <Arrow x1={174} y1={166} x2={174} y2={138} color={C.support} width={4} />
      <Chip x={162} y={110} color={C.support} bg="#ECFDF5" border={C.support} size={13} pad={5}>
        প্লবতা
      </Chip>

      <Arrow x1={198} y1={168} x2={198} y2={206} color={C.weight} width={4.5} />
      <T x={208} y={194} size={13} weight={700} color={C.weight} halo="#9CC9E8">
        ওজন
      </T>

      <path d={`M 246 ${surfaceY} L 266 ${surfaceY + 12}`} fill="none" stroke="#6B7A86" strokeWidth={4} strokeLinecap="round" />
      <path d={`M 246 ${surfaceY} L 266 ${surfaceY + 12}`} fill="none" stroke="#BFE0F5" strokeWidth={2} strokeLinecap="round" />
      <path d={`M 266 ${surfaceY + 12} Q 296 ${surfaceY + 18} 302 186`} fill="none" stroke="#9CC9E8" strokeWidth={5} strokeLinecap="round" opacity={0.45} />
      <path d={`M 266 ${surfaceY + 12} Q 296 ${surfaceY + 18} 302 186`} fill="none" stroke={C.push} strokeWidth={2.8} strokeLinecap="round" className="fig-flow" />

      <Beaker x={276} bottom={bottom} w={58} h={56} level={26} />
      <Chip x={305} y={128} color={C.push} bg="#EFF6FF" border={C.push} size={13} pad={5}>
        সরে যাওয়া জল
      </Chip>

      <Chip x={180} y={260} size={13.5} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight} pad={11}>
        পাঠ কমেছে = প্লবতা = সরে যাওয়া জলের ওজন
      </Chip>
    </Figure>
  );
}
