import { useId } from 'react';
import { Chip, Lift, Panel, Person, Solid, T, Wood, handAt } from './art';
import { Arrow, C, Figure } from './kit';

const ROWS = [
  { t: '1 সে', speed: '1 মি/সে', len: 34, y: 54 },
  { t: '2 সে', speed: '2 মি/সে', len: 68, y: 92 },
  { t: '3 সে', speed: '3 মি/সে', len: 102, y: 130 },
];

export default function FigFma() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const hand = handAt({ x: 40, y: 304, h: 80, facing: 1, pose: 'hold' });
  const weightX = 66;
  const weightW = 46;
  const weightCx = weightX + weightW / 2;

  return (
    <Figure
      label="1 কেজি ভরে 1 নিউটন বল দিলে প্রতি সেকেন্ডে বেগ 1 মি/সে করে বাড়ে এবং 1 কেজি বাটখারার ওজন প্রায় 9.8 নিউটন"
      caption="1 কেজি ভরের বস্তুতে 1 নিউটন বল দিলে প্রতি সেকেন্ডে বেগ 1 মি/সে করে বাড়ে — ত্বরণ 1 মি/সে²; হাতে 1 কেজি বাটখারা ধরলে ওজন প্রায় 9.8 নিউটন।"
      viewBox="0 0 360 322"
    >
      <defs>
        <linearGradient id={`wt-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D6D3CD" />
          <stop offset="0.5" stopColor="#A8A39A" />
          <stop offset="1" stopColor="#7C776E" />
        </linearGradient>
      </defs>

      <Panel x={8} y={18} w={344} h={174} />
      <Chip x={20} y={18} anchor="start" color={C.ink} bg={C.paper} border="#D9D2C3" size={13}>
        বল = ভর × ত্বরণ (F = m × a)
      </Chip>

      <T x={74} y={45} anchor="middle" size={13} weight={700} color={C.push}>
        1 নিউটন বল
      </T>
      <T x={212} y={45} anchor="middle" size={13} weight={600} color={C.ink2}>
        বেগ সমান হারে বাড়ছে
      </T>

      {ROWS.map((r) => (
        <g key={r.t}>
          <Chip x={30} y={r.y + 12} color={C.ink2} size={13} pad={5}>
            {r.t}
          </Chip>
          <Arrow x1={54} y1={r.y + 12} x2={94} y2={r.y + 12} color={C.push} width={4.5} />
          <Wood x={94} y={r.y + 24} w={244} h={6} />
          <Solid x={96} y={r.y} w={46} h={24} label="1 কেজি" size={13} />
          <Arrow x1={146} y1={r.y + 12} x2={146 + r.len} y2={r.y + 12} color={C.ink2} width={3.5} dashed />
          <Chip x={152 + r.len} y={r.y + 12} anchor="start" color={C.ink} bg={C.stage} border="#D9D2C3" size={13} pad={5}>
            {r.speed}
          </Chip>
        </g>
      ))}

      <Chip x={180} y={176} size={13} weight={700} color={C.push} bg="#EFF6FF" border={C.push}>
        প্রতি সেকেন্ডে বেগ +1 মি/সে → ত্বরণ = 1 মি/সে²
      </Chip>

      <Panel x={8} y={206} w={344} h={108} />
      <Chip x={20} y={206} anchor="start" color={C.ink} bg={C.paper} border="#D9D2C3" size={13}>
        হাতে 1 কেজি বাটখারা ধরলে
      </Chip>

      <Person x={40} y={304} h={80} facing={1} pose="hold" shirt="#0D9488" />
      <rect x={hand.x - 2} y={hand.y - 2} width={58} height={6} rx={3} fill="#E3A774" stroke="#B67E50" strokeWidth={1} />

      <Lift dy={2} blur={2} opacity={0.2}>
        <rect x={weightX} y={hand.y - 28} width={weightW} height={26} rx={4} fill={`url(#wt-${uid})`} stroke={C.ink2} strokeWidth={1.5} />
        <rect x={weightCx - 7} y={hand.y - 33} width={14} height={6} rx={2} fill="#9A958C" stroke={C.ink2} strokeWidth={1.2} />
        <T x={weightCx} y={hand.y - 10} anchor="middle" size={13} weight={700} color={C.ink}>
          1 কেজি
        </T>
      </Lift>

      <Arrow x1={weightCx} y1={hand.y + 4} x2={weightCx} y2={298} color={C.weight} width={4.5} />
      <Chip x={weightCx + 8} y={280} anchor="start" color={C.weight} bg="#F5F3FF" border={C.weight} size={13} pad={5}>
        ওজন ≈ 9.8 N
      </Chip>

      <Chip x={272} y={238} color={C.push} bg="#EFF6FF" border={C.push} size={13} pad={7}>
        1 N = 1 কেজি × 1 মি/সে²
      </Chip>
      <Chip x={272} y={280} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700} pad={7}>
        1 কেজি বাটখারা ≈ 9.8 N
      </Chip>
    </Figure>
  );
}
