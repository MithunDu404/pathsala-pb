import { Badge } from './art';
import { CHART_COLORS, sectorPath } from './charts';
import { Arrow, C, Figure, RightAngle, T } from './kit';
import { Takeaway } from './scene';
import { Mango } from './things';

export default function FigMoneyToAngle() {
  return (
    <Figure viewBox="0 0 360 330" label="12টি ফলের 3টি আম: 3/12 = 1/4, তাই কোণ 90°" caption="ঝুড়িতে 12টি ফল, তার 3টি আম। তিন ধাপে পাই চিত্রের কোণ বেরিয়ে এল। টাকার হিসাবেও ধাপ একই।">
      <rect x={2} y={2} width={356} height={84} rx={12} fill="#FFF6E0" stroke="#E3CFA0" />
      <Badge x={22} y={22} n={1} />
      <T x={40} y={27} size={15} weight={700}>সব গোনো: মোট 12টি ফল</T>
      {Array.from({ length: 12 }, (_, i) => (i < 3 ? <Mango key={i} x={28 + i * 27.5} y={62} s={0.95} /> : <circle key={i} cx={28 + i * 27.5} cy={62} r={11} fill="#D9534F" />))}
      <rect x={11} y={42} width={88} height={38} rx={10} fill="none" stroke={C.highlight} strokeWidth={2.6} strokeDasharray="6 4" />
      <rect x={2} y={94} width={356} height={84} rx={12} fill="#EAF2FD" stroke="#B7CDEB" />
      <Badge x={22} y={114} n={2} />
      <T x={40} y={119} size={15} weight={700}>অংশ ÷ মোট = ভগ্নাংশ</T>
      <T x={180} y={158} anchor="middle" size={22} weight={700}>3 ÷ 12 = 1/4</T>
      <rect x={2} y={186} width={356} height={98} rx={12} fill="#E6F6EE" stroke="#A9D8C0" />
      <Badge x={22} y={206} n={3} />
      <T x={40} y={211} size={15} weight={700}>ভগ্নাংশ × 360°</T>
      <T x={30} y={256} size={21} weight={700}>1/4 × 360° = 90°</T>
      <Arrow x1={216} y1={248} x2={246} y2={248} color={C.highlight} width={4} />
      <circle cx={302} cy={236} r={40} fill="#E99B94" stroke={C.ink2} strokeWidth={1.6} />
      <path d={sectorPath(302, 236, 40, -90, 90)} fill={CHART_COLORS[2].fill} stroke={C.ink2} strokeWidth={1.6} />
      <RightAngle cx={302} cy={236} ax={302} ay={196} bx={342} by={236} size={9} color={C.ink} />
      <Mango x={318} y={220} s={0.6} />
      <Takeaway y={308}>আগে মোট, তারপর ভগ্নাংশ, শেষে কোণ</Takeaway>
    </Figure>
  );
}
