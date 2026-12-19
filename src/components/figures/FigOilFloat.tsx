import { useId } from 'react';
import { Beaker, Chip, Lift, Liquid, Panel, Wood } from './art';
import { Arrow, C, Figure, T } from './kit';

function LiquidDrop({ cx, cy, r, light, dark, stroke }: { cx: number; cy: number; r: number; light: string; dark: string; stroke: string }) {
  const id = `drp${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Lift dy={2} blur={2} opacity={0.18}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} stroke={stroke} strokeWidth={1.6} />
      <ellipse cx={cx - r * 0.3} cy={cy - r * 0.32} rx={r * 0.24} ry={r * 0.14} transform={`rotate(-30 ${cx - r * 0.3} ${cy - r * 0.32})`} fill="#FFFFFF" fillOpacity={0.7} />
    </Lift>
  );
}

export default function FigOilFloat() {
  const glassId = `oilgl${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const bottom = 196;
  const bx = 36;
  const bw = 110;
  const bh = 136;

  return (
    <Figure
      label="সরষের তেল জলের ওপর ভাসে কারণ সমান আয়তনের তেল জলের চেয়ে হালকা"
      caption="সরষের তেলের ঘনত্ব জলের চেয়ে কম ও সমান আয়তনের তেল জলের চেয়ে হালকা, তাই তেল জলের ওপরে ভাসে।"
      viewBox="0 0 360 284"
    >
      <defs>
        <linearGradient id={glassId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} />
          <stop offset="0.18" stopColor="#FFFFFF" stopOpacity={0.05} />
          <stop offset="0.85" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.3} />
        </linearGradient>
      </defs>

      <Panel x={10} y={16} w={162} h={224} tone="#FAF7F0" title="তেল জলে ভাসে" titleColor={C.ink}>
        <Wood x={22} y={bottom + 4} w={138} h={8} />
        <Beaker x={bx} bottom={bottom} w={bw} h={bh} level={84} />
        <Liquid x={bx} y={bottom - 84 - 34} w={bw} h={34} top="#F6D56E" bottom="#D9A82C" surface="#FFF5C4" />
        <rect x={bx} y={bottom - bh} width={bw} height={bh} fill={`url(#${glassId})`} />
        <path d={`M ${bx - 3} ${bottom - bh} V ${bottom + 2} Q ${bx - 3} ${bottom + 4} ${bx} ${bottom + 4} H ${bx + bw} Q ${bx + bw + 3} ${bottom + 4} ${bx + bw + 3} ${bottom + 2} V ${bottom - bh}`} fill="none" stroke="#6B7A86" strokeWidth={3} strokeLinejoin="round" />

        <T x={bx + bw / 2} y={bottom - 84 - 12} anchor="middle" size={13} weight={700} color={C.ink} halo="#F4CD5C">সরষের তেল</T>
        <T x={bx + bw / 2} y={bottom - 38} anchor="middle" size={14} weight={700} color={C.ink} halo="#8EC3E6">জল</T>
        <T x={bx + bw / 2} y={226} anchor="middle" size={13} weight={600} color={C.ink2}>কম ঘনত্ব ওপরে থাকে</T>
      </Panel>

      <Panel x={182} y={16} w={168} h={224} tone="#FAF7F0" title="সমান আয়তনের ফোঁটা" titleColor={C.ink}>
        <T x={224} y={54} anchor="middle" size={13} weight={700} color={C.ink}>সরষের তেল</T>
        <LiquidDrop cx={224} cy={84} r={19} light="#FBE082" dark="#D9A82C" stroke="#A17218" />
        <Arrow x1={224} y1={105} x2={224} y2={133} color={C.weight} width={4.5} />
        <Chip x={224} y={152} size={13} color={C.weight} border={C.weight} pad={5}>কম ওজন</Chip>
        <T x={224} y={177} anchor="middle" size={13} color={C.weight}>(হালকা)</T>

        <T x={266} y={90} anchor="middle" size={18} weight={700} color={C.ink2}>&lt;</T>

        <T x={308} y={54} anchor="middle" size={13} weight={700} color={C.ink}>জল</T>
        <LiquidDrop cx={308} cy={84} r={19} light="#D8EEFA" dark="#5FA4D6" stroke="#3E769E" />
        <Arrow x1={308} y1={105} x2={308} y2={161} color={C.weight} width={4.5} />
        <Chip x={308} y={180} size={13} color={C.weight} border={C.weight} pad={5}>বেশি ওজন</Chip>
        <T x={308} y={206} anchor="middle" size={13} color={C.weight}>(ভারী)</T>
      </Panel>

      <Chip x={180} y={262} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        সরষের তেলের ঘনত্ব জলের চেয়ে কম
      </Chip>
    </Figure>
  );
}
