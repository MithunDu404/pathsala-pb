import { C, Figure, T } from './kit';
import { House, Land, LeafTree, LOOKS, Someone, Takeaway, Think } from './scene';
import { ComicPanel } from './story';
import { Vehicle } from './things';

export default function FigWaitingSteps() {
  return (
    <Figure viewBox="0 0 360 384" label="চার ছবিতে বাসের অপেক্ষা" caption="পিকনিকের বাসের অপেক্ষা, চার ছবিতে। চারটি প্রশ্নের উত্তর জুড়লেই অনুচ্ছেদ তৈরি।">
      <ComicPanel x={0} y={0} h={168} n={1} title="কিসের অপেক্ষা" sky="day">
        <Land w={176} y={138} kind="grass" h={40} />
        <path d="M 130 142 V 92 M 168 142 V 92 M 130 104 H 168 M 130 120 H 168" stroke="#8A6240" strokeWidth={5} />
        <Someone x={46} y={160} s={0.9} mood="think" look={LOOKS.boy} front={[20, -70]} />
        <Think x={122} y={56} w={92} h={44} from={[64, 70]}><Vehicle x={122} y={58} kind="bus" color="#F2B632" s={1.1} /></Think>
      </ComicPanel>
      <ComicPanel x={184} y={0} h={168} n={2} title="কী করলে" sky="day">
        <Land x={184} w={176} y={138} kind="grass" h={40} />
        <Someone x={232} y={160} s={0.82} mood="happy" look={LOOKS.boy} front={[26, -50]} />
        <rect x={252} y={108} width={26} height={30} rx={6} fill="#C43D3D" /><rect x={256} y={120} width={18} height={12} rx={3} fill="#8E2B2B" />
        <Someone x={316} y={160} s={0.82} facing={-1} mood="glad" look={LOOKS.girl} front={[18, -66]} />
        <T x={272} y={48} anchor="middle" size={14} weight={600}>ব্যাগ দেখা, গল্প</T>
      </ComicPanel>
      <ComicPanel x={0} y={176} h={168} n={3} title="কী ঘটল" sky="day">
        <LeafTree x={30} y={294} s={0.6} /><House x={130} y={294} s={0.6} />
        <rect y={292} width={176} height={54} fill="#6B7280" /><path d="M 0 320 H 176" stroke="#fff" strokeWidth={3} strokeDasharray="14 10" />
        <Vehicle x={96} y={298} kind="bus" color="#F2B632" s={2.1} />
        <path d="M 8 290 H 30 M 4 304 H 32" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      </ComicPanel>
      <ComicPanel x={184} y={176} h={168} n={4} title="কেমন লাগল" sky="day">
        <rect x={190} y={216} width={164} height={108} rx={12} fill="#F2B632" stroke="#B57F0E" strokeWidth={2} />
        <rect x={200} y={228} width={68} height={60} rx={6} fill="#DDF1FB" /><rect x={276} y={228} width={68} height={60} rx={6} fill="#DDF1FB" />
        <svg x={200} y={228} width={68} height={60}><Someone x={32} y={118} s={1} mood="glad" look={LOOKS.boy} front={[24, -100]} shadow={false} /></svg>
        <svg x={276} y={228} width={68} height={60}><Someone x={34} y={118} s={1} facing={-1} mood="glad" look={LOOKS.girl} front={[24, -100]} shadow={false} /></svg>
        <T x={272} y={311} anchor="middle" size={14.5} weight={700}>thrilled!</T>
        <circle cx={222} cy={326} r={12} fill={C.ink} /><circle cx={322} cy={326} r={12} fill={C.ink} />
      </ComicPanel>
      <Takeaway y={364}>চারটি উত্তর জুড়লেই অনুচ্ছেদ</Takeaway>
    </Figure>
  );
}
