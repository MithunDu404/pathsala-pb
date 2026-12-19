import { useId } from 'react';
import { Beaker, Chip, Liquid, Panel, T, Wood } from './art';
import { Arrow, C, Dim, Figure } from './kit';

export default function FigBarometer() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bottom = 212;
  const surface = 196;
  const waterTop = 50;
  const mercuryTop = 150;

  return (
    <Figure
      label="একই বায়ুমণ্ডলীয় চাপ 10.3 মিটার উঁচু জলস্তম্ভ এবং মাত্র 76 সেমি উঁচু পারদস্তম্ভকে ধরে রাখে"
      caption="পারদের ঘনত্ব জলের 13.6 গুণ বেশি, তাই সমান বায়ুচাপ ধরে রাখতে মাত্র 76 সেমি পারদই 10.3 মিটার জলের সমান চাপ দেয়।"
      viewBox="0 0 360 288"
    >
      <defs>
        <clipPath id={`bar-w-${uid}`}>
          <path d="M 85 44 A 9 9 0 0 1 103 44 V 206 H 85 Z" />
        </clipPath>
        <clipPath id={`bar-m-${uid}`}>
          <path d="M 259 102 A 9 9 0 0 1 277 102 V 206 H 259 Z" />
        </clipPath>
        <linearGradient id={`bar-g-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
          <stop offset="0.3" stopColor="#FFFFFF" stopOpacity={0.05} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.3} />
        </linearGradient>
      </defs>

      <Panel x={8} y={18} w={168} h={232} />
      <Chip x={92} y={18} color={C.push} bg={C.paper} border="#D9D2C3" size={13}>
        জল (1 গ্রাম/ঘন সেমি)
      </Chip>
      <Wood x={18} y={bottom} w={148} h={8} />
      <Beaker x={48} bottom={bottom} w={88} h={26} level={16} />

      <g clipPath={`url(#bar-w-${uid})`}>
        <rect x={85} y={34} width={18} height={172} fill="#EEF6FA" fillOpacity={0.6} />
        <Liquid x={85} y={waterTop} w={18} h={206 - waterTop} />
        <rect x={85} y={34} width={18} height={172} fill={`url(#bar-g-${uid})`} />
      </g>
      <path d="M 85 206 V 44 A 9 9 0 0 1 103 44 V 206" fill="none" stroke="#6B7A86" strokeWidth={2.2} />

      <path d="M 82 118 L 106 112 M 82 125 L 106 119" stroke={C.paper} strokeWidth={4} />
      <path d="M 82 118 L 106 112 M 82 125 L 106 119" stroke="#6B7A86" strokeWidth={1.6} />

      <Dim x1={74} y1={waterTop} x2={74} y2={surface} label="" side="left" color={C.push} />
      <Chip x={42} y={108} color={C.push} bg="#EFF6FF" border={C.push} size={13} pad={6}>
        10.3 মি.
      </Chip>

      <Arrow x1={62} y1={164} x2={62} y2={195} color={C.air} width={4} />
      <Arrow x1={124} y1={164} x2={124} y2={195} color={C.air} width={4} />
      <Chip x={136} y={144} color={C.air} bg="#F0F9FF" border={C.air} size={13} pad={6}>
        বায়ুর চাপ
      </Chip>
      <T x={92} y={238} anchor="middle" size={13} weight={600} color={C.push}>
        বেশি উঁচু জলস্তম্ভ
      </T>

      <Panel x={184} y={18} w={168} h={232} />
      <Chip x={268} y={18} color={C.ink} bg={C.paper} border="#D9D2C3" size={13}>
        পারদ (13.6 গ্রাম/ঘন সেমি)
      </Chip>
      <Wood x={194} y={bottom} w={148} h={8} />
      <Beaker
        x={224}
        bottom={bottom}
        w={88}
        h={26}
        level={16}
        liquid={{ top: '#CED4DC', bottom: '#717B88', surface: '#F1F5F9' }}
      />

      <g clipPath={`url(#bar-m-${uid})`}>
        <rect x={259} y={92} width={18} height={114} fill="#EEF6FA" fillOpacity={0.55} />
        <Liquid x={259} y={mercuryTop} w={18} h={206 - mercuryTop} top="#CED4DC" bottom="#717B88" surface="#F1F5F9" />
        <rect x={259} y={92} width={18} height={114} fill={`url(#bar-g-${uid})`} />
      </g>
      <path d="M 259 206 V 102 A 9 9 0 0 1 277 102 V 206" fill="none" stroke="#6B7A86" strokeWidth={2.2} />

      <Chip x={268} y={54} color={C.ink2} bg={C.stage} border="#D9D2C3" size={13} pad={7}>
        ঘনত্ব 13.6 গুণ বেশি
      </Chip>
      <T x={268} y={80} anchor="middle" size={13} color={C.ink2}>
        তাই অল্প উচ্চতাই যথেষ্ট
      </T>

      <line x1={277} y1={mercuryTop} x2={292} y2={mercuryTop} stroke={C.ink2} strokeWidth={1.2} strokeDasharray="3 2" />
      <Dim x1={288} y1={mercuryTop} x2={288} y2={surface} label="" side="right" color={C.ink} />
      <Chip x={318} y={142} color={C.ink} bg={C.paper} border={C.ink2} size={13} pad={6}>
        76 সেমি
      </Chip>

      <Arrow x1={238} y1={164} x2={238} y2={195} color={C.air} width={4} />
      <Arrow x1={300} y1={164} x2={300} y2={195} color={C.air} width={4} />
      <Chip x={222} y={136} color={C.air} bg="#F0F9FF" border={C.air} size={13} pad={6}>
        বায়ুর চাপ
      </Chip>
      <T x={268} y={238} anchor="middle" size={13} weight={600} color={C.ink}>
        মাত্র 76 সেমি পারদস্তম্ভ
      </T>

      <Chip x={180} y={270} size={13.5} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight} pad={11}>
        দুটোই সমান চাপ: 10.3 মি. জল = 76 সেমি পারদ
      </Chip>
    </Figure>
  );
}
