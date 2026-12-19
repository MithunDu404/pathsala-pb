import { Arrow, C, Figure, T } from './kit';
import { LOOKS, Takeaway, type Mood } from './scene';
import { FaceDisc } from './story';

const ROWS: { pre: string; word: string; bn: [string, string]; moods: [Mood, Mood]; fill: string }[] = [
  { pre: 'un', word: 'happy', bn: ['খুশি', 'অখুশি'], moods: ['glad', 'sad'], fill: '#4C86CC' },
  { pre: 'dis', word: 'like', bn: ['পছন্দ', 'অপছন্দ'], moods: ['happy', 'cross'], fill: '#CF6A55' },
  { pre: 'im', word: 'patient', bn: ['ধৈর্যশীল', 'অধৈর্য'], moods: ['neutral', 'cross'], fill: '#3D9A6B' },
  { pre: 'il', word: 'legal', bn: ['আইনসম্মত', 'বেআইনি'], moods: ['happy', 'wow'], fill: '#8A63C9' },
];

export default function FigPrefixOpposites() {
  return (
    <Figure viewBox="0 0 360 330" label="শব্দের আগে un, dis, im, il বসালে মানে উলটে যায়" caption="শব্দের মাথায় ছোট্ট একটা টুকরো জুড়তেই মানে উলটে গেল, মুখও বদলে গেল!">
      {ROWS.map((r, i) => {
        const y = 38 + i * 71;
        return (
          <g key={r.pre}>
            <rect x={2} y={y - 33} width={356} height={66} rx={14} fill="#FFFEFA" stroke="#DCD3BF" />
            <FaceDisc x={32} y={y} r={22} mood={r.moods[0]} look={i % 2 ? LOOKS.girl : LOOKS.boy} ring={C.support} bg="#E9F7EC" />
            <T x={62} y={y - 1} size={16} weight={700}>{r.word}</T>
            <T x={62} y={y + 18} size={13.5} color={C.ink2}>{r.bn[0]}</T>
            <Arrow x1={134} y1={y} x2={164} y2={y} color={C.highlight} width={4} />
            <path d={`M 174 ${y - 22} H ${174 + 42} V ${y - 7} a 7 7 0 0 1 0 14 V ${y + 8} H 174 Z`} fill={r.fill} />
            <T x={195} y={y - 1} anchor="middle" size={16} weight={700} color="#fff">{r.pre}</T>
            <T x={226} y={y - 1} size={16} weight={700}>{r.word}</T>
            <T x={226} y={y + 22} size={13.5} color={C.ink2}>{r.bn[1]}</T>
            <FaceDisc x={327} y={y} r={22} mood={r.moods[1]} look={i % 2 ? LOOKS.girl : LOOKS.boy} ring={C.friction} bg="#FDECEA" />
          </g>
        );
      })}
      <Takeaway y={308}>p, m-এর আগে im-; l-এর আগে il-</Takeaway>
    </Figure>
  );
}
