import { Figure } from './kit';
import { Land, LOOKS, Say, Scene, Someone, Sun, Takeaway } from './scene';
import { OxAndPlough, Word } from './story';

export default function FigCloudsFarmer() {
  return (
    <Figure viewBox="0 0 360 292" label="খেতে লাঙল দিচ্ছেন চাষি, ছেলেটি তাঁকে একই প্রশ্ন করছে" caption="চাষি বলদ নিয়ে খেতে লাঙল দিচ্ছেন। ছেলেটির প্রশ্নের মানে তিনিও বুঝলেন না।">
      <Scene h={252} sky="hot">
        <Sun x={326} y={32} r={16} hot />
        <Land y={150} kind="grass" h={30} />
        <path d="M -5 178 Q 180 164 365 178 V 260 H -5 Z" fill="#B98552" />
        {[192, 208, 224, 240].map((y) => <path key={y} d={`M -5 ${y} Q 180 ${y - 12} 365 ${y}`} stroke="#93633A" strokeWidth={3.5} fill="none" />)}
        <Someone x={58} y={228} s={1.05} mood="happy" look={LOOKS.seeker} front={[30, -76]} />
        <OxAndPlough x={278} y={220} s={1.05} />
        <Someone x={172} y={224} s={1.05} facing={-1} mood="think" look={LOOKS.farmer} front={[8, -50]} back={[-22, -46]} />
        <Say x={84} y={50} lines={['Did the clouds', 'come here?']} tail={[72, 116]} />
        <Say x={212} y={74} lines={['Clouds?']} tail={[178, 100]} />
        <Word x={266} y={130} en="ploughing" bn="লাঙল দেওয়া" />
      </Scene>
      <Takeaway y={272}>একই প্রশ্ন, একই অবাক মুখ</Takeaway>
    </Figure>
  );
}
