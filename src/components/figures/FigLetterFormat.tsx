import { Callout, Chip, Lift } from './art';
import { C, Figure, T } from './kit';

export default function FigLetterFormat() {
  return (
    <Figure
      label="বন্ধুকে চিঠি লেখার কাঠামো — উপরে ডানদিকে ঠিকানা ও তারিখ, সম্বোধন, মূল তিন অংশ ও শেষে নাম"
      caption="অনানুষ্ঠানিক চিঠিতে উপরে ডানদিকে ঠিকানা ও তারিখ, বাঁদিকে Dear…, মাঝে তিনটি অংশ এবং শেষে Your loving friend লিখে নাম দিতে হয়।"
      viewBox="0 0 360 344"
    >
      {/* Real letter stationery sheet */}
      <Lift dy={2.5} blur={2.5} opacity={0.18}>
        <path d="M 10 10 H 204 L 220 26 V 298 H 10 Z" fill={C.paper} stroke={C.ink2} strokeWidth={1.6} strokeLinejoin="round" />
      </Lift>
      <path d="M 204 10 V 26 H 220 Z" fill="#E7E0D2" stroke={C.ink2} strokeWidth={1.2} strokeLinejoin="round" />

      {/* Subtle stationery lines */}
      {[128, 154, 180, 206].map((ry) => (
        <line key={ry} x1={22} y1={ry} x2={208} y2={ry} stroke="#E5E7EB" strokeWidth={1} />
      ))}

      {/* 1. Address & Date (top right) */}
      <rect x={98} y={24} width={112} height={42} rx={6} fill="#FEF3C7" stroke={C.highlight} strokeWidth={1.4} />
      <T x={154} y={41} anchor="middle" size={13} weight={600} color={C.ink}>
        12, Station Road
      </T>
      <T x={154} y={58} anchor="middle" size={13} color={C.ink2}>
        10 March 2026
      </T>
      <Callout from={[210, 45]} to={[226, 45]} color={C.highlight} size={13} anchor="start">
        1. ঠিকানা ও তারিখ
      </Callout>

      {/* 2. Greeting (top left) */}
      <rect x={20} y={76} width={96} height={28} rx={6} fill="#EFF6FF" stroke={C.push} strokeWidth={1.4} />
      <T x={68} y={95} anchor="middle" size={13} weight={700} color={C.push}>
        Dear Rina,
      </T>
      <Callout from={[116, 90]} to={[226, 90]} color={C.push} size={13} anchor="start">
        2. সম্বোধন
      </Callout>

      {/* 3. Body (3 short parts) */}
      <rect x={20} y={114} width={190} height={110} rx={7} fill="#FAF7F0" stroke={C.air} strokeWidth={1.4} />
      <T x={28} y={137} size={13} weight={600} color={C.ink}>
        1. খবর (boat ride...)
      </T>
      <T x={28} y={168} size={13} weight={600} color={C.ink}>
        2. অনুভূতি (enjoyed)
      </T>
      <T x={28} y={199} size={13} weight={600} color={C.ink}>
        3. বন্ধুর কথা (write soon)
      </T>
      <Callout from={[210, 169]} to={[226, 169]} color={C.air} size={13} anchor="start">
        3. মূল ৩ অংশ
      </Callout>

      {/* 4. Ending + Name (bottom right) */}
      <rect x={70} y={236} width={140} height={50} rx={6} fill="#ECFDF5" stroke={C.support} strokeWidth={1.4} />
      <T x={140} y={256} anchor="middle" size={13} weight={600} color={C.ink}>
        Your loving friend,
      </T>
      <T x={140} y={276} anchor="middle" size={13} weight={700} color={C.support}>
        Ananya
      </T>
      <Callout from={[210, 261]} to={[226, 261]} color={C.support} size={13} anchor="start">
        4. বিদায় ও নাম
      </Callout>

      <Chip x={180} y={320} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700}>
        বন্ধুকে চিঠি = 4টি অংশ, ওপর থেকে নিচে
      </Chip>
    </Figure>
  );
}
