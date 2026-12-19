import { Chip, Panel, Person, Solid, T, Wood, handAt } from './art';
import { Arrow, C, Figure } from './kit';

function SpringBalanceH({ x, y, pull = 36 }: { x: number; y: number; pull?: number }) {
  return (
    <g>
      <rect x={x} y={y - 11} width={58} height={22} rx={6} fill={C.paper} stroke={C.ink2} strokeWidth={1.8} />
      <line x1={x + 8} y1={y} x2={x + 50} y2={y} stroke="#CBD5E1" strokeWidth={2} strokeLinecap="round" />
      {[12, 22, 32, 42].map((dx) => (
        <line key={dx} x1={x + dx} y1={y - 4} x2={x + dx} y2={y + 4} stroke={C.ink2} strokeWidth={1.2} />
      ))}
      <line x1={x + pull} y1={y - 7} x2={x + pull} y2={y + 7} stroke={C.friction} strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
}

export default function FigContactArea() {
  const hand1 = handAt({ x: 304, y: 118, h: 74, facing: -1, pose: 'pull' });
  const hand2 = handAt({ x: 304, y: 246, h: 74, facing: -1, pose: 'pull' });

  return (
    <Figure
      label="একই বাক্স বড়ো তল ও ছোটো তলে রাখলেও চলার আগের মুহূর্তে স্প্রিং তুলার পাঠ ও সর্বোচ্চ ঘর্ষণ সমান থাকে"
      caption="কাঠের টেবিলে একই বাক্সকে বড়ো বা ছোটো তলে রাখলেও সরার আগের মুহূর্তে স্প্রিং তুলার পাঠ সমান থাকে।"
      viewBox="0 0 360 304"
    >
      <Panel x={8} y={18} w={344} h={110} />
      <Chip x={20} y={18} anchor="start" color={C.ink} bg={C.paper} border="#D9D2C3" size={13}>
        1. বড়ো তলের ওপর (কাঠের টেবিল)
      </Chip>

      <Wood x={18} y={92} w={236} h={10} />
      <rect x={236} y={102} width={8} height={18} fill={C.woodDark} rx={1} />
      <Solid x={68} y={62} w={68} h={30} label="বাক্স" size={13} />
      <line x1={68} y1={92} x2={136} y2={92} stroke={C.highlight} strokeWidth={3.5} />

      <Arrow x1={102} y1={92} x2={52} y2={92} color={C.friction} width={4.5} />
      <Chip x={74} y={114} color={C.friction} bg="#FEF2F2" border={C.friction} size={13} pad={6}>
        সর্বোচ্চ ঘর্ষণ
      </Chip>

      <line x1={136} y1={77} x2={144} y2={77} stroke={C.metal} strokeWidth={2} />
      <line x1={202} y1={77} x2={hand1.x} y2={hand1.y} stroke={C.metal} strokeWidth={2} />
      <SpringBalanceH x={144} y={77} pull={36} />
      <Arrow x1={204} y1={77} x2={252} y2={77} color={C.push} width={4.5} />
      <Chip x={173} y={48} color={C.friction} bg="#FEF2F2" border={C.friction} size={13} pad={6}>
        একই পাঠ
      </Chip>
      <T x={228} y={56} anchor="middle" size={13} weight={700} color={C.push}>
        টান
      </T>

      <Person x={304} y={118} h={74} facing={-1} pose="pull" shirt="#2563EB" />

      <Panel x={8} y={140} w={344} h={122} />
      <Chip x={20} y={140} anchor="start" color={C.ink} bg={C.paper} border="#D9D2C3" size={13}>
        2. ছোটো তলের ওপর (কাঠের টেবিল)
      </Chip>

      <Wood x={18} y={224} w={236} h={10} />
      <rect x={236} y={234} width={8} height={18} fill={C.woodDark} rx={1} />
      <Solid x={87} y={156} w={30} h={68} label="বাক্স" size={13} />
      <line x1={87} y1={224} x2={117} y2={224} stroke={C.highlight} strokeWidth={3.5} />

      <Arrow x1={102} y1={224} x2={52} y2={224} color={C.friction} width={4.5} />
      <Chip x={74} y={246} color={C.friction} bg="#FEF2F2" border={C.friction} size={13} pad={6}>
        সর্বোচ্চ ঘর্ষণ
      </Chip>

      <line x1={117} y1={205} x2={144} y2={205} stroke={C.metal} strokeWidth={2} />
      <line x1={202} y1={205} x2={hand2.x} y2={hand2.y} stroke={C.metal} strokeWidth={2} />
      <SpringBalanceH x={144} y={205} pull={36} />
      <Arrow x1={204} y1={205} x2={252} y2={205} color={C.push} width={4.5} />
      <Chip x={173} y={176} color={C.friction} bg="#FEF2F2" border={C.friction} size={13} pad={6}>
        একই পাঠ
      </Chip>
      <T x={228} y={184} anchor="middle" size={13} weight={700} color={C.push}>
        টান
      </T>

      <Person x={304} y={246} h={74} facing={-1} pose="pull" shirt="#2563EB" />

      <Chip x={180} y={284} size={14} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight} pad={12}>
        স্পর্শতল বদলালেও সর্বোচ্চ ঘর্ষণ একই
      </Chip>
    </Figure>
  );
}
