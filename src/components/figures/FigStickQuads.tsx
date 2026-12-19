import { Chip, Lift, Panel } from './art';
import { C, Figure, RightAngle, T } from './kit';

type Pt = [number, number];

function SideTicks({ a, b, count, color }: { a: Pt; b: Pt; count: 1 | 2; color: string }) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  const nx = -uy * 4.5;
  const ny = ux * 4.5;
  const offs = count === 1 ? [0] : [-2.8, 2.8];
  return (
    <g>
      {offs.map((off, i) => (
        <line
          key={i}
          x1={mx + ux * off - nx}
          y1={my + uy * off - ny}
          x2={mx + ux * off + nx}
          y2={my + uy * off + ny}
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

function StickQuad({ pts, fill = '#F8FAFC' }: { pts: [Pt, Pt, Pt, Pt]; fill?: string }) {
  return (
    <g>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} />
      <Lift dy={1.5} blur={1.5} opacity={0.18}>
        {pts.map((p, i) => {
          const q = pts[(i + 1) % 4];
          return (
            <g key={i}>
              <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.woodDark} strokeWidth={5.2} strokeLinecap="round" />
              <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#D6A874" strokeWidth={2.4} strokeLinecap="round" />
            </g>
          );
        })}
      </Lift>
      <SideTicks a={pts[0]} b={pts[1]} count={1} color={C.push} />
      <SideTicks a={pts[2]} b={pts[3]} count={1} color={C.push} />
      <SideTicks a={pts[1]} b={pts[2]} count={2} color={C.support} />
      <SideTicks a={pts[3]} b={pts[0]} count={2} color={C.support} />
      {pts.map((p, i) => (
        <circle key={`pin${i}`} cx={p[0]} cy={p[1]} r={3.6} fill={C.friction} stroke={C.paper} strokeWidth={1.2} />
      ))}
    </g>
  );
}

function AngleArc({ cx, cy, a1, a2, r, color }: { cx: number; cy: number; a1: number; a2: number; r: number; color: string }) {
  const rad1 = (a1 * Math.PI) / 180;
  const rad2 = (a2 * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad1);
  const y1 = cy - r * Math.sin(rad1);
  const x2 = cx + r * Math.cos(rad2);
  const y2 = cy - r * Math.sin(rad2);
  return <path d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`} fill="none" stroke={color} strokeWidth={2} />;
}

export default function FigStickQuads() {
  const pRight: [Pt, Pt, Pt, Pt] = [
    [71, 68],
    [135, 68],
    [115, 103],
    [51, 103],
  ];
  const pLeft: [Pt, Pt, Pt, Pt] = [
    [225, 68],
    [289, 68],
    [309, 103],
    [245, 103],
  ];
  const pRect: [Pt, Pt, Pt, Pt] = [
    [116, 184],
    [244, 184],
    [244, 264],
    [116, 264],
  ];

  return (
    <Figure
      label="8 সেমি. ও 5 সেমি. কাঠি দিয়ে তৈরি দুটি হেলে থাকা সামান্তরিক এবং 90° কোণ শর্তে নির্দিষ্ট আয়তক্ষেত্র"
      caption="শুধু 8 ও 5 সেমি. চারটি কাঠি দিলে কোণ বদলে নানা সামান্তরিক হয়; একটি কোণ 90° শর্ত দিলে তবেই নির্দিষ্ট আয়তক্ষেত্র মেলে।"
      viewBox="0 0 360 334"
    >
      <Panel x={10} y={20} w={165} h={114}>
        <Chip x={92.5} y={20} size={12.5} weight={700} color={C.ink2} bg={C.paper} border="#D9D2C3" width={132}>
          ডানে হেলে সামান্তরিক
        </Chip>
        <StickQuad pts={pRight} fill="#FEF3C7" />
        <AngleArc cx={51} cy={103} a1={0} a2={60} r={12} color={C.friction} />
        <AngleArc cx={135} cy={68} a1={180} a2={240} r={12} color={C.friction} />
        <T x={103} y={56} anchor="middle" size={13} weight={700} color={C.push} halo>8 সেমি.</T>
        <T x={83} y={122} anchor="middle" size={13} weight={700} color={C.push} halo>8 সেমি.</T>
        <T x={49} y={88} anchor="end" size={13} weight={700} color={C.support} halo>5 সেমি.</T>
        <T x={136} y={93} anchor="start" size={13} weight={700} color={C.support} halo>5 সেমি.</T>
      </Panel>

      <Panel x={185} y={20} w={165} h={114}>
        <Chip x={267.5} y={20} size={12.5} weight={700} color={C.ink2} bg={C.paper} border="#D9D2C3" width={132}>
          বামে হেলে সামান্তরিক
        </Chip>
        <StickQuad pts={pLeft} fill="#FEF3C7" />
        <AngleArc cx={245} cy={103} a1={0} a2={120} r={11} color={C.friction} />
        <AngleArc cx={289} cy={68} a1={180} a2={300} r={11} color={C.friction} />
        <T x={257} y={56} anchor="middle" size={13} weight={700} color={C.push} halo>8 সেমি.</T>
        <T x={277} y={122} anchor="middle" size={13} weight={700} color={C.push} halo>8 সেমি.</T>
        <T x={224} y={93} anchor="end" size={13} weight={700} color={C.support} halo>5 সেমি.</T>
        <T x={311} y={88} anchor="start" size={13} weight={700} color={C.support} halo>5 সেমি.</T>
      </Panel>

      <Panel x={10} y={150} w={340} h={146} tone="#F4F8FF">
        <Chip x={180} y={150} size={12.5} weight={700} color={C.push} bg="#F4F8FF" border="#D9D2C3" width={250}>
          শর্ত: 1টি কোণ 90° → নির্দিষ্ট আয়তক্ষেত্র
        </Chip>
        <StickQuad pts={pRect} fill="#DBEAFE" />
        <RightAngle cx={116} cy={264} ax={116} ay={184} bx={244} by={264} size={13} color={C.friction} width={2.2} />
        <RightAngle cx={244} cy={264} ax={244} ay={184} bx={116} by={264} size={13} color={C.friction} width={2.2} />
        <RightAngle cx={116} cy={184} ax={116} ay={264} bx={244} by={184} size={13} color={C.friction} width={2.2} />
        <RightAngle cx={244} cy={184} ax={244} ay={264} bx={116} by={184} size={13} color={C.friction} width={2.2} />

        <Chip x={152} y={244} size={13} weight={700} color={C.friction} border={C.friction} bg={C.paper} width={34}>90°</Chip>

        <T x={180} y={173} anchor="middle" size={14} weight={700} color={C.push} halo>8 সেমি.</T>
        <T x={180} y={283} anchor="middle" size={14} weight={700} color={C.push} halo>8 সেমি.</T>
        <T x={102} y={228} anchor="end" size={14} weight={700} color={C.support} halo>5 সেমি.</T>
        <T x={258} y={228} anchor="start" size={14} weight={700} color={C.support} halo>5 সেমি.</T>
      </Panel>

      <Chip x={180} y={317} size={14} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={274}>
        4 বাহু + 1 কোণ (90°) = নির্দিষ্ট আয়তক্ষেত্র
      </Chip>
    </Figure>
  );
}
