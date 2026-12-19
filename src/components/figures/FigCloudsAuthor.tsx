import { Arrow, C, Figure, T } from './kit';
import { Land, LOOKS, Puff, Scene, Someone, Sun, Takeaway, Think } from './scene';

const BOOKS = [
  { x: 60, fill: '#2F7D6B', name: 'Badal', sub: 'উর্দু', by: 'Intizar Hussain' },
  { x: 180, fill: '#3E6FB5', name: 'Clouds', sub: 'ইংরেজি', by: 'Rakshanda Jalil' },
  { x: 300, fill: '#C8692E', name: 'Clouds', sub: 'ছোটো করা', by: 'তোমার বই' },
];

export default function FigCloudsAuthor() {
  return (
    <Figure viewBox="0 0 360 344" label="উর্দু গল্প Badal থেকে ইংরেজি Clouds, সেখান থেকে তোমার বইয়ের পাঠ" caption="উর্দুতে লেখা ‘বাদল’ ইংরেজিতে হলো ‘Clouds’। তারই সম্পাদিত রূপ তোমার বইয়ে।">
      <Scene h={160} sky="hot">
        <Sun x={318} y={34} r={17} hot />
        <Land y={132} kind="dry" h={40} />
        <Someone x={70} y={146} s={0.98} mood="think" look={LOOKS.seeker} front={[18, -90]} />
        <Think x={194} y={54} w={170} h={78} from={[92, 60]}>
          <Puff x={168} y={56} s={0.72} tone="grey" />
          <Puff x={228} y={50} s={0.6} tone="grey" />
          <T x={194} y={84} anchor="middle" size={14} weight={700}>মেঘ গেল কোথায়?</T>
        </Think>
      </Scene>
      {BOOKS.map((b, i) => (
        <g key={b.x}>
          <rect x={b.x - 40} y={178} width={80} height={96} rx={5} fill={b.fill} />
          <rect x={b.x - 40} y={178} width={9} height={96} rx={3} fill="#000" opacity={0.18} />
          <path d={`M ${b.x - 14} 198 q 2 -12 13 -9 q 12 -4 14 7 q 9 3 3 9 h -28 q -9 -2 -2 -7 Z`} fill="#fff" opacity={0.9} />
          <T x={b.x + 4} y={232} anchor="middle" size={16} weight={700} color="#fff">{b.name}</T>
          <T x={b.x + 4} y={256} anchor="middle" size={14} color="#fff">{b.sub}</T>
          <T x={b.x} y={293} anchor="middle" size={13.5} weight={600} color={C.ink2}>{b.by}</T>
          {i < 2 && <Arrow x1={b.x + 44} y1={226} x2={b.x + 76} y2={226} color={C.highlight} width={4} />}
        </g>
      ))}
      <Takeaway y={322}>এক ছেলের মেঘ খোঁজার গল্প</Takeaway>
    </Figure>
  );
}
