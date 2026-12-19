import { Badge } from './art';
import { C, Figure, T } from './kit';
import { Land, LeafTree, LOOKS, Puff, Rain, Scene, Someone, Takeaway } from './scene';
import { Word } from './story';

const STEPS = [['চোখে কী দেখছ', C.push], ['শব্দ বা গন্ধ', C.weight], ['কে কী করছে', C.support], ['কেমন লাগছে', C.highlight]] as const;

export default function FigRainyVillage() {
  return (
    <Figure viewBox="0 0 360 358" label="বৃষ্টির গ্রাম: মেঘ, টিনের চাল, কাগজের নৌকা, ছাতা" caption="ছবির নম্বরগুলো ধরে চলো: প্রতিটি নম্বরের জন্য একটি করে ইংরেজি বাক্য।">
      <Scene h={260} sky="rain">
        <Puff x={60} y={30} s={1.2} tone="dark" /><Puff x={170} y={26} s={1.3} tone="dark" /><Puff x={290} y={30} s={1.3} tone="dark" />
        <Land y={152} kind="wet" h={120} />
        <LeafTree x={168} y={160} s={0.62} tone="fresh" />
        <rect x={34} y={104} width={88} height={56} fill="#E3BE8C" /><rect x={68} y={124} width={22} height={36} fill="#6B4528" />
        <path d="M 22 106 L 40 72 H 118 L 136 106 Z" fill="#8FA3B3" stroke="#5F7383" strokeWidth={1.6} />
        <path d="M 52 72 L 42 106 M 68 72 L 62 106 M 84 72 L 84 106 M 100 72 L 106 106" stroke="#5F7383" strokeWidth={1.6} />
        <path d="M 128 196 Q 180 176 260 186 Q 340 190 364 214 V 262 H 150 Q 110 226 128 196 Z" fill="#7DB8DD" />
        <Rain x={4} y={50} w={352} h={140} n={64} color="#2F78B5" />
        <Someone x={96} y={240} s={0.82} mood="glad" look={LOOKS.girl} front={[36, -32]} />
        <path d="M 160 226 h 40 l -8 12 h -24 Z M 180 206 v 20 l -14 0 Z" fill="#fff" stroke="#8A8578" strokeWidth={1.4} strokeLinejoin="round" />
        <path d="M 226 240 h 34 l -7 11 h -20 Z M 243 222 v 18 l -12 0 Z" fill="#FBE08A" stroke="#8A8578" strokeWidth={1.4} strokeLinejoin="round" />
        <Someone x={252} y={184} s={0.72} facing={-1} mood="neutral" look={LOOKS.elder} front={[28, -66]} />
        <path d="M 232 140 V 94" stroke="#4D4A42" strokeWidth={2.6} /><path transform="translate(-5 -4)" d="M 208 106 Q 214 72 244 70 Q 274 72 280 106 Q 268 98 256 106 Q 244 98 232 106 Q 220 98 208 106 Z" fill="#33415C" />
        <Badge x={118} y={52} n={1} color={C.push} r={10} /><Word x={134} y={52} en="dark grey clouds" anchor="start" />
        <Badge x={20} y={88} n={2} color={C.weight} r={10} /><Word x={35} y={88} en="tin roof" anchor="start" />
        <Badge x={214} y={206} n={3} color={C.support} r={10} /><Word x={230} y={206} en="paper boats" anchor="start" />
        <path d="M 292 88 H 276" stroke="#4D4A42" strokeWidth={1.6} /><Word x={322} y={88} en="umbrella" />
        <Badge x={22} y={242} n={4} color={C.highlight} r={10} />
      </Scene>
      {STEPS.map(([name, color], i) => {
        const x = 8 + (i % 2) * 178;
        const y = 280 + Math.floor(i / 2) * 24;
        return <g key={name}><Badge x={x + 8} y={y} n={i + 1} color={color} r={9} /><T x={x + 24} y={y + 5} size={14} weight={600}>{name}</T></g>;
      })}
      <Takeaway y={338}>চার নম্বর = চারটি বাক্য</Takeaway>
    </Figure>
  );
}
