import { Chip } from './art';
import { Atom, ChargeScale } from './electric';
import { C, Figure, T } from './kit';
import { Scene, Takeaway } from './scene';

export default function FigAtomNeutral() {
  return (
    <Figure viewBox="0 0 360 330" label="পেনসিল থেকে পরমাণু: প্রোটন ও ইলেকট্রনের আধান সমান" caption="পেনসিলের একটা কণা মনে মনে বিশাল বড়ো করে দেখছি। (পরমাণুর ছবি বোঝার জন্য আঁকা, আসল মাপে নয়।)">
      <Scene h={286} sky="plain">
        <g transform="rotate(-38 50 190)">
          <rect x={10} y={180} width={74} height={18} fill="#F0B429" /><path d="M 84 180 L 104 189 L 84 198 Z" fill="#F3D9B1" /><path d="M 97 186 L 104 189 L 97 192 Z" fill="#333" />
          <rect x={0} y={180} width={12} height={18} rx={3} fill="#E0567A" />
        </g>
        <circle cx={92} cy={156} r={6} fill="none" stroke={C.push} strokeWidth={2} />
        <path d="M 92 150 L 190 42 M 96 161 L 190 196" stroke={C.push} strokeWidth={1.5} strokeDasharray="5 4" />
        <Atom x={226} y={118} outer={1} s={1.35} />
        <Chip x={74} y={40} color={C.friction} size={14}>প্রোটন (+) 3টি</Chip>
        <Chip x={74} y={70} color={C.push} size={14}>ইলেকট্রন (–) 3টি</Chip>
        <Chip x={74} y={100} color={C.ink2} size={14}>নিউট্রন: আধান নেই</Chip>
        <ChargeScale x={180} y={250} plus={3} minus={3} />
        <T x={62} y={262} anchor="middle" size={15} weight={700}>সমান সমান!</T>
      </Scene>
      <Takeaway y={308}>(+) আর (–) সমান → নিস্তড়িৎ</Takeaway>
    </Figure>
  );
}
