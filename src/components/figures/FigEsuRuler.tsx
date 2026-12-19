import { Badge } from './art';
import { Arrow, C, Figure, T } from './kit';
import { Charge, Scene, Takeaway } from './scene';

export default function FigEsuRuler() {
  return (
    <Figure viewBox="0 0 360 340" label="1 ডাইন বল ও 1 ই.এস.ইউ আধান" caption="প্রথমে 1 ডাইন কতটা বল তা ঠিক করি। তারপর সেই বল দিয়েই 1 ই.এস.ইউ আধান চিনি।">
      <Scene h={126} sky="plain">
        <Badge x={22} y={22} n={1} />
        <T x={42} y={28} size={15} weight={700}>1 ডাইন কতটা বল</T>
        <rect x={20} y={94} width={320} height={10} rx={4} fill="#C28F58" />
        <rect x={132} y={60} width={44} height={34} rx={5} fill="#B8C0CC" stroke="#6B7280" />
        <T x={154} y={82} anchor="middle" size={14} weight={700}>1 g</T>
        <Arrow x1={70} y1={78} x2={126} y2={78} color={C.push} width={7} />
        <T x={92} y={62} anchor="middle" size={14} weight={700} color={C.push}>1 ডাইন</T>
        <T x={192} y={76} size={14}>বেগ বাড়ে প্রতি</T><T x={192} y={92} size={14}>সেকেন্ডে 1 cm/s</T>
      </Scene>
      <Scene y={134} h={166} sky="plain">
        <Badge x={22} y={156} n={2} />
        <T x={42} y={162} size={15} weight={700}>শূন্যস্থানে 1 cm দূরে সমান দুই আধান</T>
        <Arrow x1={114} y1={206} x2={52} y2={206} color={C.friction} width={7} />
        <Arrow x1={246} y1={206} x2={308} y2={206} color={C.friction} width={7} />
        <T x={60} y={190} anchor="middle" size={14} weight={700} color={C.friction}>1 ডাইন</T><T x={302} y={190} anchor="middle" size={14} weight={700} color={C.friction}>1 ডাইন</T>
        <Charge x={130} y={206} sign="+" r={15} /><Charge x={230} y={206} sign="+" r={15} />
        <rect x={120} y={234} width={120} height={28} rx={3} fill="#F5D77A" stroke="#B5861F" />
        {Array.from({ length: 11 }, (_, i) => <line key={i} x1={130 + i * 10} x2={130 + i * 10} y1={234} y2={i % 10 ? 242 : 250} stroke="#7A5A12" strokeWidth={1.5} />)}
        <T x={180} y={257} anchor="middle" size={14} weight={700}>1 cm</T>
        <T x={180} y={286} anchor="middle" size={15} weight={700} color={C.highlight}>প্রতিটি আধান = 1 ই.এস.ইউ</T>
      </Scene>
      <Takeaway y={320}>গাউসের উপায়ে শূন্যস্থানে K = 1</Takeaway>
    </Figure>
  );
}
