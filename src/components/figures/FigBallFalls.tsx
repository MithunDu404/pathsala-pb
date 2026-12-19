import { Arrow, C, Figure, T } from './kit';
import { Ball, Land, LOOKS, Puff, Scene, Someone, Takeaway } from './scene';

const DROPS = [
  { y: 66, v: 0, t: 'বেগ 0' },
  { y: 88, v: 16, t: 'একটু বেগ' },
  { y: 154, v: 32, t: 'আরও বেগ' },
  { y: 264, v: 48, t: 'সবচেয়ে বেশি' },
];

export default function FigBallFalls() {
  return (
    <Figure viewBox="0 0 360 376" label="ছাদ থেকে ছাড়া বলের বেগ সময়ের সঙ্গে বাড়ছে" caption="সমান সময় পরপর বলের ছবি। নীল তীর = বেগ। বল যত নামে তীর তত লম্বা, আর এক ছবি থেকে পরের ছবির ফাঁকও তত বড়ো।">
      <Scene h={334} sky="day">
        <Puff x={280} y={40} s={0.9} />
        <Land y={310} />
        <rect x={0} y={104} width={112} height={212} fill="#F0D3A4" />
        <rect x={0} y={98} width={128} height={11} fill="#C65B3D" />
        {[136, 206].map((y) => <rect key={y} x={26} y={y} width={34} height={40} rx={3} fill="#7FB9C9" stroke="#8A6240" strokeWidth={3} />)}
        <Someone x={86} y={98} s={0.82} mood="happy" look={LOOKS.boy} front={[66, -44]} />
        {DROPS.map((d) => (
          <g key={d.y}>
            <Ball x={156} y={d.y} r={10} ghost={d.y !== 264} />
            {d.v > 0 && <Arrow x1={178} y1={d.y - 4} x2={178} y2={d.y - 4 + d.v} color={C.push} width={6} />}
            <T x={196} y={d.y + (d.v ? 12 : 5)} size={15} weight={700} color={C.push}>{d.t}</T>
          </g>
        ))}
        <Arrow x1={324} y1={110} x2={324} y2={180} color={C.weight} width={9} />
        <T x={324} y={204} anchor="middle" size={14} weight={700} color={C.weight}>পৃথিবীর</T>
        <T x={324} y={222} anchor="middle" size={14} weight={700} color={C.weight}>টান</T>
      </Scene>
      <Takeaway y={355}>বেগ বাড়ছে = অভিকর্ষজ ত্বরণ</Takeaway>
    </Figure>
  );
}
