import { C, Figure, T } from './kit';
import { LOOKS, Say, Scene, Someone, Sun, Takeaway } from './scene';

export default function FigCloudsTenYears() {
  return (
    <Figure viewBox="0 0 360 324" label="বৃদ্ধ দশ বছর বৃষ্টি না-হওয়া দেশের কথা বলছেন, ছেলেটি হাঁ" caption="ওপরে সেই দেশ: ফাটা মাটি, শুকনো গাছ, একের পর এক বছর বৃষ্টি ছাড়া।">
      <Scene h={148} sky="hot">
        <Sun x={48} y={40} r={19} hot />
        <path d="M 0 98 Q 90 90 180 98 T 360 98 V 150 H 0 Z" fill="#DDB27A" />
        <path d="M 20 112 l 28 10 l 24 -8 l 30 12 l 34 -8 M 48 122 l -6 22 M 102 126 l 6 20 M 136 118 l 34 12 l 30 -10 l 36 12 l 34 -12 M 170 130 l -4 16 M 236 132 l 8 14 M 270 120 l 30 14 l 40 -10 M 300 134 l -4 14" stroke="#A87B45" strokeWidth={2.4} fill="none" />
        <path d="M 304 104 Q 308 84 304 64 M 305 80 L 284 60 M 305 74 L 326 54 M 304 66 L 300 44 M 290 66 L 278 64 M 318 62 L 332 64" stroke="#7B5535" strokeWidth={4} strokeLinecap="round" fill="none" />
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i} transform={`translate(${104 + (i % 5) * 34} ${18 + Math.floor(i / 5) * 34})`}>
            <rect width={28} height={28} rx={4} fill="#FFFEFA" stroke="#8A8578" />
            <rect width={28} height={7} rx={3} fill="#D9534F" />
            <path d="M 9 13 L 19 23 M 19 13 L 9 23" stroke={C.friction} strokeWidth={2.6} strokeLinecap="round" />
          </g>
        ))}
        <rect x={102} y={90} width={166} height={24} rx={12} fill="#FFFEFA" />
        <T x={185} y={107} anchor="middle" size={14} weight={700}>10 বছর, বৃষ্টি নেই</T>
      </Scene>
      <Scene y={156} h={128} sky="day">
        <rect y={262} width={360} height={30} fill="#8CC36B" />
        <rect x={50} y={240} width={76} height={32} rx={3} fill="#B9815A" />
        <Someone x={84} y={282} s={0.98} legs="sit" mood="think" look={LOOKS.elder} front={[26, -78]} />
        <Someone x={286} y={300} s={1.12} facing={-1} mood="wow" look={LOOKS.seeker} front={[12, -76]} />
        <Say x={206} y={186} lines={['Ten years?']} tail={[262, 200]} />
        <T x={190} y={228} anchor="middle" size={14} weight={700}>open-mouthed</T>
        <T x={190} y={247} anchor="middle" size={14}>অবাক হয়ে হাঁ</T>
      </Scene>
      <Takeaway y={304}>মেঘ আসাই যথেষ্ট নয়, বৃষ্টি চাই</Takeaway>
    </Figure>
  );
}
