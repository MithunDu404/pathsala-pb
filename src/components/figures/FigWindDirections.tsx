import { Chip, Lift } from './art';
import { Arrow, C, Figure, T } from './kit';

function DirectionTag({ x, y, w, en, bn }: { x: number; y: number; w: number; en: string; bn: string }) {
  return (
    <Lift dy={1.5} blur={1.8} opacity={0.14}>
      <rect x={x} y={y} width={w} height={44} rx={9} fill={C.paper} stroke={C.push} strokeWidth={1.5} />
      <T x={x + w / 2} y={y + 18} anchor="middle" size={13} weight={700} color={C.ink}>
        {en}
      </T>
      <T x={x + w / 2} y={y + 36} anchor="middle" size={13} weight={600} color={C.push}>
        {bn}
      </T>
    </Lift>
  );
}

export default function FigWindDirections() {
  const cx = 180;
  const cy = 148;

  return (
    <Figure
      label="দিকনির্দেশক কম্পাসের মাঝে জনের টুপি এবং চার দিকের হাওয়া — পূর্ব, পশ্চিম, উত্তর ও দক্ষিণ"
      caption="টুপি ঘোরালেই (twist) পূর্ব, পশ্চিম, উত্তর ও দক্ষিণের হাওয়া ডাকা (summon) যেত।"
      viewBox="0 0 360 322"
    >
      {/* Decorative yellow-sailed ship (sailors call for wind) */}
      <g transform="translate(22 22)">
        <path d="M 0 18 L 38 18 L 33 24 L 5 24 Z" fill="#1F2937" />
        <path d="M 1 18 L 37 18 L 36 20 L 2 20 Z" fill="#DC2626" />
        <line x1={19} y1={0} x2={19} y2={18} stroke="#78350F" strokeWidth={1.8} />
        <polygon points="20,1 35,15 20,15" fill="#FACC15" stroke="#B45309" strokeWidth={1} />
        <path d="M -4 25 Q 4 21 12 25 T 28 25 T 42 25" fill="none" stroke={C.air} strokeWidth={2} />
      </g>

      {/* Wooden nautical compass ring */}
      <Lift dy={2.5} blur={2.5} opacity={0.18}>
        <circle cx={cx} cy={cy} r={54} fill="#D6A874" stroke={C.woodDark} strokeWidth={2} />
      </Lift>
      <circle cx={cx} cy={cy} r={45} fill="#EFF6FF" stroke={C.ink2} strokeWidth={1.4} />
      <circle cx={cx} cy={cy} r={39} fill={C.paper} stroke={C.air} strokeWidth={1} strokeDasharray="3 3" />

      {/* Compass cardinal ticks */}
      <line x1={cx} y1={cy - 53} x2={cx} y2={cy - 45} stroke={C.ink} strokeWidth={2} />
      <line x1={cx} y1={cy + 45} x2={cx} y2={cy + 53} stroke={C.ink} strokeWidth={2} />
      <line x1={cx - 53} y1={cy} x2={cx - 45} y2={cy} stroke={C.ink} strokeWidth={2} />
      <line x1={cx + 45} y1={cy} x2={cx + 53} y2={cy} stroke={C.ink} strokeWidth={2} />

      {/* Twist / turn curved arrows */}
      <path d="M 150 132 A 33 33 0 0 1 210 132" fill="none" stroke={C.highlight} strokeWidth={2.4} />
      <polygon points="212,136 205,129 214,127" fill={C.highlight} />
      <path d="M 210 164 A 33 33 0 0 1 150 164" fill="none" stroke={C.highlight} strokeWidth={2.4} />
      <polygon points="148,160 155,167 146,169" fill={C.highlight} />

      {/* Jon's green-white striped cap */}
      <path d="M 160 154 Q 162 132 180 132 Q 198 132 200 154 Z" fill="#15803D" stroke={C.ink} strokeWidth={1.7} />
      <path d="M 170 134 V 154 M 180 132 V 154 M 190 134 V 154" fill="none" stroke={C.paper} strokeWidth={2.8} />
      <path d="M 158 154 Q 180 150 207 155 Q 192 160 158 157 Z" fill="#374151" stroke={C.ink} strokeWidth={1.3} />
      <path d="M 160 150 Q 150 152 148 158" fill="none" stroke="#15803D" strokeWidth={2.6} strokeLinecap="round" />

      {/* Four wind arrows */}
      <Arrow x1={cx} y1={94} x2={cx} y2={58} color={C.push} width={4} />
      <Arrow x1={cx} y1={202} x2={cx} y2={236} color={C.push} width={4} />
      <Arrow x1={126} y1={cy} x2={104} y2={cy} color={C.push} width={4} />
      <Arrow x1={234} y1={cy} x2={256} y2={cy} color={C.push} width={4} />

      {/* Direction tags */}
      <DirectionTag x={115} y={10} w={130} en="North wind" bn="উত্তর হাওয়া" />
      <DirectionTag x={115} y={240} w={130} en="South wind" bn="দক্ষিণ হাওয়া" />
      <DirectionTag x={8} y={126} w={92} en="West wind" bn="পশ্চিম হাওয়া" />
      <DirectionTag x={260} y={126} w={92} en="East wind" bn="পূর্ব হাওয়া" />

      {/* Key idea chip */}
      <Chip x={180} y={304} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700}>
        twist / turn cap → summon 4 winds
      </Chip>
    </Figure>
  );
}
