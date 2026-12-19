import { Figure } from './kit';
import { House, Land, LeafTree, LOOKS, Puff, Rain, Someone, Sun, Takeaway } from './scene';
import { ComicPanel } from './story';

function Sparrow({ x, y, s = 1, fly, hurt }: { x: number; y: number; s?: number; fly?: boolean; hurt?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {!fly && <path d="M -2 9 v 6 M 4 9 v 6" stroke="#8A5A2B" strokeWidth={1.6} />}
      <path d="M -12 2 L -24 -3 L -21 6 Z" fill="#7B5230" />
      <ellipse cx={0} cy={1} rx={14} ry={9.5} fill="#A9744A" /><ellipse cx={3} cy={5} rx={9} ry={5} fill="#EBD8BC" />
      <circle cx={12} cy={-7} r={7.500} fill="#8F5E38" /><path d="M 19 -8 l 7 2 l -7 3 Z" fill="#E3A02F" /><circle cx={14} cy={-8.500} r={1.5} fill="#1C1B18" />
      {fly ? <path d="M -4 -3 Q -16 -24 -4 -27 Q 8 -18 5 -2 Z" fill="#6E4627" /> : <path d={hurt ? 'M -8 0 Q -6 16 4 15 Q 8 6 4 -2 Z' : 'M -10 -3 Q -8 8 4 6 Q 8 0 2 -5 Z'} fill="#6E4627" />}
    </g>
  );
}

export default function FigStorySteps() {
  return (
    <Figure viewBox="0 0 360 384" label="চার ছবিতে চড়ুইয়ের গল্প: কে কোথায়, সমস্যা, কাজ, শেষ" caption="গল্প লেখার আগে মনে মনে চারটে ছবি আঁকো। প্রতিটি ছবির জন্য এক-দুটি বাক্য, ব্যস!">
      <ComicPanel x={0} y={0} h={168} n={1} title="কে, কোথায়" sky="rain">
        <Puff x={110} y={44} s={0.8} tone="dark" />
        <House x={140} y={138} s={0.62} /><Land w={176} y={138} kind="wet" h={40} />
        <Rain x={4} y={50} w={168} h={90} n={26} color="#2F78B5" />
        <Someone x={36} y={158} s={0.86} mood="wow" look={LOOKS.girl} front={[26, -52]} />
        <Sparrow x={86} y={148} hurt />
      </ComicPanel>
      <ComicPanel x={184} y={0} h={168} n={2} title="কী সমস্যা" sky="day">
        <Land x={184} w={176} y={144} kind="grass" h={30} />
        <LeafTree x={304} y={152} s={1} />
        <path d="M 284 88 q 16 12 32 0 l -4 10 h -24 Z" fill="#A77B3F" stroke="#7B5535" />
        <Sparrow x={222} y={138} hurt />
        <path d="M 232 112 Q 244 92 268 88" stroke="#DC2626" strokeWidth={3} strokeDasharray="6 5" fill="none" />
        <path d="M 238 88 l 14 14 M 252 88 l -14 14" stroke="#DC2626" strokeWidth={4} strokeLinecap="round" />
      </ComicPanel>
      <ComicPanel x={0} y={176} h={168} n={3} title="কী করল" sky="room">
        <rect y={318} width={176} height={30} fill="#D9B17E" />
        <Someone x={50} y={334} s={0.92} mood="happy" look={LOOKS.girl} front={[40, -40]} back={[30, -36]} />
        <path d="M 92 298 H 156 L 148 326 H 100 Z" fill="#C79B4B" stroke="#8A6A33" /><path d="M 96 308 H 152 M 98 317 H 150" stroke="#8A6A33" strokeWidth={1.4} />
        <path d="M 94 299 q 8 -8 16 -2 q 10 -7 18 0 q 12 -7 26 2 Z" fill="#F08FA8" />
        <Sparrow x={122} y={286} />
      </ComicPanel>
      <ComicPanel x={184} y={176} h={168} n={4} title="শেষ ও শিক্ষা" sky="dawn">
        <Sun x={208} y={228} r={11} />
        <Land x={184} w={176} y={318} kind="grass" h={30} />
        <Someone x={258} y={334} s={0.94} mood="glad" look={LOOKS.girl} front={[28, -108]} />
        <Sparrow x={328} y={240} fly s={1.1} />
        <path d="M 296 280 Q 306 268 314 258" stroke="#8A8578" strokeWidth={2} strokeDasharray="4 5" fill="none" />
      </ComicPanel>
      <Takeaway y={364}>চার ছবি = চার ধাপ = একটা গল্প</Takeaway>
    </Figure>
  );
}
