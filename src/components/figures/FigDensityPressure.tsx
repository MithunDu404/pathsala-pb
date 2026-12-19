import { useId } from 'react';
import { Callout, Chip, Liquid, Panel, T, Wood } from './art';
import { Arrow, C, Figure } from './kit';

function BottleSetup({
  x,
  title,
  titleColor,
  levelLabelColor,
  densityText,
  liquidColors,
  keroseneTopY,
  heightLabel,
  heightColor,
  pressureText,
  pressureAccent,
  showKeroseneCallout,
}: {
  x: number;
  title: string;
  titleColor: string;
  levelLabelColor: string;
  densityText: string;
  liquidColors: { top: string; bottom: string; surface: string };
  keroseneTopY: number;
  heightLabel: string;
  heightColor: string;
  pressureText: string;
  pressureAccent?: boolean;
  showKeroseneCallout?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bx = x + 10;
  const bw = 44;
  const bottom = 196;
  const levelY = 104;
  const holeY = bottom - 12;
  const tubeX = bx + bw + 18;
  const tubeTopY = 50;
  const scaleX = tubeX + 9;
  const bottleD = `M ${bx + 14} 62 H ${bx + bw - 14} V 72 L ${bx + bw} 84 V ${bottom} H ${bx} V 84 L ${bx + 14} 72 Z`;
  const tubeD = `M ${bx + bw} ${holeY} H ${tubeX - 8} Q ${tubeX} ${holeY} ${tubeX} ${holeY - 8} V ${tubeTopY}`;
  const keroseneD = `M ${bx + bw + 8} ${holeY} H ${tubeX - 8} Q ${tubeX} ${holeY} ${tubeX} ${holeY - 8} V ${keroseneTopY}`;

  return (
    <g>
      <defs>
        <clipPath id={`dp-${uid}`}>
          <path d={bottleD} />
        </clipPath>
        <linearGradient id={`dp-g-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} />
          <stop offset="0.2" stopColor="#FFFFFF" stopOpacity={0.05} />
          <stop offset="0.85" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.35} />
        </linearGradient>
        <linearGradient id={`ker-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FCE79C" />
          <stop offset="1" stopColor="#D9A82E" />
        </linearGradient>
      </defs>

      <Panel x={x} y={18} w={168} h={216} />
      <Chip x={x + 84} y={18} color={titleColor} bg={C.paper} border="#D9D2C3" size={13} pad={8}>
        {title}
      </Chip>

      <Wood x={x + 8} y={bottom} w={152} h={8} />

      <g clipPath={`url(#dp-${uid})`}>
        <rect x={bx} y={62} width={bw} height={bottom - 62} fill="#EEF6FA" fillOpacity={0.6} />
        <Liquid x={bx} y={levelY} w={bw} h={bottom - levelY} {...liquidColors} />
        <rect x={bx} y={62} width={bw} height={bottom - 62} fill={`url(#dp-g-${uid})`} />
      </g>
      <path d={bottleD} fill="none" stroke="#6B7A86" strokeWidth={2.5} strokeLinejoin="round" />

      <line x1={bx} y1={levelY} x2={bx + bw} y2={levelY} stroke={levelLabelColor} strokeWidth={1.8} strokeDasharray="4 3" />
      <Chip x={bx + bw / 2 + 4} y={84} color={levelLabelColor} bg={C.paper} border={levelLabelColor} size={13} pad={4}>
        একই উচ্চতা
      </Chip>

      <T x={bx + bw / 2} y={152} anchor="middle" size={13} weight={700} color={C.ink} halo={liquidColors.top}>
        {densityText}
      </T>

      <path d={tubeD} fill="none" stroke="#6B7A86" strokeWidth={9.5} strokeLinejoin="round" />
      <path d={tubeD} fill="none" stroke={C.paper} strokeWidth={6} strokeLinejoin="round" />
      <line x1={bx + bw - 1} y1={holeY} x2={bx + bw + 9} y2={holeY} stroke={liquidColors.bottom} strokeWidth={6} />
      <path d={keroseneD} fill="none" stroke={`url(#ker-${uid})`} strokeWidth={6} strokeLinejoin="round" />
      <line x1={tubeX - 3} y1={keroseneTopY} x2={tubeX + 3} y2={keroseneTopY} stroke="#FFF6D6" strokeWidth={2} />

      <Arrow x1={bx + bw - 18} y1={holeY} x2={bx + bw - 2} y2={holeY} color={pressureAccent ? C.support : C.push} width={3.5} />

      <rect x={scaleX} y={tubeTopY} width={10} height={bottom - tubeTopY} rx={2} fill={C.paper} stroke={C.ink2} strokeWidth={1.3} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ty = tubeTopY + 12 + i * 24;
        return <line key={i} x1={scaleX} y1={ty} x2={scaleX + 6} y2={ty} stroke={C.ink2} strokeWidth={1.1} />;
      })}

      <line x1={tubeX - 4} y1={keroseneTopY} x2={scaleX + 10} y2={keroseneTopY} stroke={C.highlight} strokeWidth={1.8} strokeDasharray="3 2" />
      <Chip x={scaleX + 12} y={keroseneTopY} anchor="start" color={heightColor} bg={C.paper} border={heightColor} size={13} pad={4}>
        {heightLabel}
      </Chip>

      {showKeroseneCallout && (
        <Callout from={[tubeX, 150]} to={[scaleX + 12, 150]} color={C.highlight} size={13} anchor="start">
          কেরোসিন
        </Callout>
      )}

      <Chip
        x={x + 84}
        y={220}
        color={pressureAccent ? C.support : C.ink2}
        bg={pressureAccent ? '#ECFDF5' : C.paper}
        border={pressureAccent ? C.support : '#D9D2C3'}
        size={13}
        weight={pressureAccent ? 700 : 600}
      >
        {pressureText}
      </Chip>
    </g>
  );
}

export default function FigDensityPressure() {
  return (
    <Figure
      label="সমান উচ্চতার জল ও গাঢ় নুনজলের বোতলে সরু নল লাগালে নুনজলের নলে কেরোসিন বেশি উঁচুতে ওঠে"
      caption="দুটি বোতলে তরলের উচ্চতা সমান হলেও গাঢ় নুনজলের ঘনত্ব বেশি বলে একই গভীরতায় এর চাপ বেশি, তাই কেরোসিন স্তম্ভ বেশি উঁচু হয়েছে।"
      viewBox="0 0 360 278"
    >
      <BottleSetup
        x={8}
        title="সাধারণ জল"
        titleColor={C.push}
        levelLabelColor={C.push}
        densityText="ঘনত্ব কম"
        liquidColors={{ top: '#BFE0F5', bottom: '#5FA4D6', surface: '#E9F6FF' }}
        keroseneTopY={108}
        heightLabel="~20 সেমি"
        heightColor={C.ink2}
        pressureText="চাপ কম"
        showKeroseneCallout
      />

      <BottleSetup
        x={184}
        title="গাঢ় নুনজল"
        titleColor={C.support}
        levelLabelColor={C.support}
        densityText="ঘনত্ব বেশি"
        liquidColors={{ top: '#9DD4C9', bottom: '#4E9487', surface: '#DCF5F0' }}
        keroseneTopY={70}
        heightLabel="~25 সেমি"
        heightColor={C.support}
        pressureText="চাপ বেশি"
        pressureAccent
      />

      <Chip x={180} y={258} size={14} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight} pad={12}>
        উচ্চতা সমান হলেও ঘনত্ব বেশি হলে চাপ বেশি
      </Chip>
    </Figure>
  );
}
