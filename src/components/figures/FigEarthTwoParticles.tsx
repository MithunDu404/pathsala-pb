import { Chip } from './art';
import { Arrow, C, Dim, Figure, T } from './kit';
import { Globe, Scene, Takeaway } from './scene';

function Kilo({ x, y, name }: { x: number; y: number; name: string }) {
  return (
    <g>
      <path d={`M ${x - 7} ${y - 32} q 7 -9 14 0`} fill="none" stroke="#4B5563" strokeWidth={5} />
      <path d={`M ${x - 14} ${y - 30} H ${x + 14} L ${x + 20} ${y} H ${x - 20} Z`} fill="#6B7280" />
      <T x={x} y={y - 9} anchor="middle" size={14} weight={700} color="#fff">1 kg</T>
      <T x={x} y={y - 46} anchor="middle" size={16} weight={700}>{name}</T>
    </g>
  );
}

export default function FigEarthTwoParticles() {
  return (
    <Figure viewBox="0 0 360 336" label="দুটি 1 কেজি বস্তুর নিজেদের টান খুব ছোটো, পৃথিবীর টান অনেক বড়ো" caption="দুই বাটখারা একে অন্যকে টানছে প্রায় চুলের মতো সরু টানে (F₁)। আর পৃথিবী প্রতিটিকে টানছে মোটা বেগুনি তীরের মতো জোরে (F₂)।">
      <Scene h={292} sky="day">
        <Globe x={180} y={352} r={210} />
        <Kilo x={96} y={166} name="A" />
        <Kilo x={264} y={166} name="B" />
        <line x1={120} y1={152} x2={240} y2={152} stroke="#DC2626" strokeWidth={1.4} strokeDasharray="3 3" />
        <Arrow x1={118} y1={152} x2={132} y2={152} color="#DC2626" width={1.4} />
        <Arrow x1={242} y1={152} x2={228} y2={152} color="#DC2626" width={1.4} />
        <line x1={180} y1={50} x2={180} y2={146} stroke={C.friction} strokeWidth={1.3} strokeDasharray="2 3" />
        <Dim x1={96} y1={84} x2={264} y2={84} label="" side="above" size={15} />
        <Chip x={180} y={36} color={C.friction} size={14}>F₁ = 0.0000000000667 N</Chip>
        <Chip x={180} y={84} size={14}>1 m</Chip>
        <Arrow x1={96} y1={170} x2={120} y2={250} color="#E3D4FF" width={13} />
        <Arrow x1={264} y1={170} x2={240} y2={250} color="#E3D4FF" width={13} />
        <T x={180} y={206} anchor="middle" size={15} weight={700} color="#fff">F₂ = 9.797 N</T>
        <T x={180} y={226} anchor="middle" size={13.5} color="#fff">(প্রতিটিকে)</T>
        <T x={180} y={278} anchor="middle" size={14} weight={700} color="#fff">পৃথিবীর কেন্দ্র 6370 km নীচে ↓</T>
      </Scene>
      <Takeaway y={314}>পৃথিবীর টান ≫ নিজেদের টান</Takeaway>
    </Figure>
  );
}
