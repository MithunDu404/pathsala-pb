import { useId } from 'react';
import { Chip, Lift, T, Wood } from './art';
import { Arrow, C, Figure } from './kit';

function Brick({ x, y, w, h, dx = 10, dy = -7 }: { x: number; y: number; w: number; h: number; dx?: number; dy?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Lift dy={2} blur={2} opacity={0.18}>
      <defs>
        <linearGradient id={`brk-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E07D5B" />
          <stop offset="1" stopColor="#BC5333" />
        </linearGradient>
      </defs>
      <polygon
        points={`${x},${y} ${x + dx},${y + dy} ${x + w + dx},${y + dy} ${x + w},${y}`}
        fill="#EB9D80"
        stroke="#7C2D12"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <polygon
        points={`${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}`}
        fill="#A44325"
        stroke="#7C2D12"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <rect x={x} y={y} width={w} height={h} fill={`url(#brk-${uid})`} stroke="#7C2D12" strokeWidth={1.6} />
    </Lift>
  );
}

const GRAINS: [number, number][] = [
  [24, 126], [42, 146], [56, 132], [90, 154], [116, 124], [134, 148],
  [162, 156], [208, 142], [228, 122], [250, 152], [312, 146], [332, 128],
  [76, 140], [142, 134], [218, 156], [262, 124], [322, 156], [34, 156],
];

export default function FigBlockFaces() {
  const sandY = 102;

  return (
    <Figure
      label="একই ইটের তিনটি ভিন্ন তল বালির ওপর রাখলে ছোটো তলে বালি সবচেয়ে বেশি বসে যায়"
      caption="একই ইটের ওজন সমান, কিন্তু ছোটো তলে রাখলে ক্ষেত্রফল কম হওয়ায় চাপ বেশি হয় এবং বালি বেশি বসে যায়।"
      viewBox="0 0 360 242"
    >
      <path
        d={`M 14 ${sandY} H 32 V ${sandY + 6} H 98 V ${sandY} H 158 V ${sandY + 15} H 200 V ${sandY} H 279 V ${sandY + 30} H 303 V ${sandY} H 346 V 168 H 14 Z`}
        fill="#EAD4A4"
        stroke="#B69154"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {GRAINS.map(([gx, gy], i) => (
        <circle key={i} cx={gx} cy={gy} r={1.4} fill="#B69154" opacity={0.7} />
      ))}
      <line x1={14} y1={sandY} x2={346} y2={sandY} stroke={C.woodDark} strokeWidth={1.5} strokeDasharray="5 4" />
      <Wood x={10} y={168} w={340} h={10} />
      <T x={22} y={158} size={13} weight={600} color={C.woodDark} halo="#EAD4A4">
        বালি
      </T>

      <Chip x={65} y={32} color={C.ink2} size={13}>
        বড়ো তল
      </Chip>
      <Brick x={32} y={82} w={66} h={26} dx={11} dy={-7} />
      <Arrow x1={65} y1={95} x2={65} y2={135} color={C.weight} width={4.5} />
      <T x={65} y={154} anchor="middle" size={13} weight={700} color={C.weight} halo="#EAD4A4">
        ওজন
      </T>
      <Chip x={65} y={192} color={C.support} bg="#ECFDF5" border={C.support} size={13}>
        চাপ কম
      </Chip>

      <Chip x={179} y={32} color={C.ink2} size={13}>
        মাঝারি তল
      </Chip>
      <Brick x={158} y={75} w={42} h={42} dx={10} dy={-7} />
      <Arrow x1={179} y1={96} x2={179} y2={136} color={C.weight} width={4.5} />
      <T x={179} y={154} anchor="middle" size={13} weight={700} color={C.weight} halo="#EAD4A4">
        ওজন
      </T>
      <Chip x={179} y={192} color={C.ink2} bg={C.paper} border={C.ink2} size={13}>
        মাঝারি চাপ
      </Chip>

      <Chip x={291} y={32} color={C.ink2} size={13}>
        ছোটো তল
      </Chip>
      <Brick x={279} y={66} w={24} h={66} dx={9} dy={-6} />
      <Arrow x1={291} y1={99} x2={291} y2={139} color={C.weight} width={4.5} />
      <T x={291} y={157} anchor="middle" size={13} weight={700} color={C.weight} halo="#EAD4A4">
        ওজন
      </T>
      <Chip x={291} y={192} color={C.friction} bg="#FEF2F2" border={C.friction} size={13} weight={700}>
        চাপ বেশি
      </Chip>

      <Chip x={180} y={224} size={14} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight} pad={12}>
        চাপ = বল ÷ ক্ষেত্রফল  |  ক্ষেত্রফল কম → চাপ বেশি
      </Chip>
    </Figure>
  );
}
