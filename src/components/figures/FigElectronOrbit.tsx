import { Arrow, Figure, T } from './kit';
import { Charge, Globe, Scene, Stars, Sun, Takeaway } from './scene';

const R = 64;

export default function FigElectronOrbit() {
  return (
    <Figure viewBox="0 0 360 322" label="ইলেকট্রন নিউক্লিয়াসকে আর গ্রহ সূর্যকে ঘিরে ঘোরে" caption="দুটি ছবিতে গল্প একটাই: নীল বেগ সামনে নিতে চায়, কেন্দ্রের টান পথ বাঁকিয়ে দেয়। শুধু টানের নাম আলাদা। (মাপ মেনে আঁকা নয়।)">
      {[90, 270].map((cx, i) => (
        <Scene key={cx} x={i * 184} w={176} h={280} sky="space">
          <Stars x={i * 184} w={176} h={280} n={24} />
          <T x={cx} y={28} anchor="middle" size={17} weight={700} color="#fff">{i ? 'সৌরজগতে' : 'পরমাণুতে'}</T>
          <circle cx={cx} cy={134} r={R} fill="none" stroke="#FFE9A8" strokeWidth={2} strokeDasharray="6 5" />
          {i ? <Sun x={cx} y={134} r={15} /> : <Charge x={cx} y={134} sign="+" r={19} />}
          <Arrow x1={cx + R} y1={134} x2={cx + 28} y2={134} color={i ? '#C4A5FF' : '#FF8A80'} width={6} />
          <Arrow x1={cx + R} y1={134} x2={cx + R} y2={186} color="#6FB1FF" width={6} />
          <Arrow x1={cx - R} y1={134} x2={cx - 28} y2={134} color={i ? '#C4A5FF' : '#FF8A80'} width={6} />
          <Arrow x1={cx - R} y1={134} x2={cx - R} y2={82} color="#6FB1FF" width={6} />
          {[cx + R, cx - R].map((x, j) => (i ? <Globe key={x} x={x} y={134} r={j ? 6 : 11} /> : <Charge key={x} x={x} y={134} sign="-" r={j ? 6 : 10} />))}
          <T x={cx + R - 8} y={204} anchor="middle" size={14.5} weight={700} color="#8FC2FF">বেগ</T>
          <T x={cx} y={228} anchor="middle" size={14} color="#fff">{i ? 'সূর্য ও গ্রহ' : 'নিউক্লিয়াস ও ইলেকট্রন'}</T>
          <T x={cx} y={256} anchor="middle" size={16.5} weight={700} color={i ? '#D3BCFF' : '#FFA9A1'}>{i ? 'মহাকর্ষ টান' : 'তড়িৎ টান'}</T>
        </Scene>
      ))}
      <Takeaway y={301}>কেন্দ্রের দিকে টান → ঘোরা</Takeaway>
    </Figure>
  );
}
