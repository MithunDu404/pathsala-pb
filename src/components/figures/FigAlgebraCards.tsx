import type { ReactNode } from 'react';
import { Chip, Panel, Solid } from './art';
import { C, Figure, T } from './kit';

const BLUE_CARD = '#93C5FD';
const RED_CARD = '#FCA5A5';

function CancelPair({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill="#F8FAFC" stroke={C.muted} strokeWidth={1.2} strokeDasharray="4 3" />
      {children}
      <line x1={x + 6} y1={y + h - 5} x2={x + w - 6} y2={y + 5} stroke={C.ink2} strokeWidth={2.2} strokeLinecap="round" opacity={0.75} />
    </g>
  );
}

export default function FigAlgebraCards() {
  return (
    <Figure
      label="বীজগাণিতিক নীল ও লাল কার্ড, 2x² + 4x − 3-এর প্রকাশ এবং শূন্য জোড়া"
      caption="নীল কার্ড ধনাত্মক (+x², +x, +1) এবং লাল কার্ড ঋণাত্মক (−x², −x, −1); একই মাপের নীল ও লাল কার্ড মিলে 0 হয়।"
      viewBox="0 0 360 364"
    >
      <Panel x={10} y={20} w={165} h={100} tone="#F4F8FF">
        <Chip x={92.5} y={20} size={12.5} weight={700} color={C.push} bg="#F4F8FF" border="#D9D2C3" width={118}>
          ধনাত্মক (+) নীল
        </Chip>

        <Solid x={22} y={38} w={44} h={44} fill={BLUE_CARD} edge={C.push} label="x²" size={15} rx={4} />
        <Chip x={44} y={100} size={13} weight={700} color={C.push} bg={C.paper} width={34}>+x²</Chip>

        <Solid x={86} y={38} w={17} h={44} fill={BLUE_CARD} edge={C.push} label="+x" size={13} rx={3} />
        <Chip x={94.5} y={100} size={13} weight={700} color={C.push} bg={C.paper} width={28}>+x</Chip>

        <Solid x={129} y={62} w={20} h={20} fill={BLUE_CARD} edge={C.push} label="+1" size={13} rx={3} />
        <Chip x={139} y={100} size={13} weight={700} color={C.push} bg={C.paper} width={28}>+1</Chip>
      </Panel>

      <Panel x={185} y={20} w={165} h={100} tone="#FFF5F5">
        <Chip x={267.5} y={20} size={12.5} weight={700} color={C.friction} bg="#FFF5F5" border="#D9D2C3" width={118}>
          ঋণাত্মক (−) লাল
        </Chip>

        <Solid x={197} y={38} w={44} h={44} fill={RED_CARD} edge={C.friction} label="−x²" size={14} rx={4} />
        <Chip x={219} y={100} size={13} weight={700} color={C.friction} bg={C.paper} width={34}>−x²</Chip>

        <Solid x={261} y={38} w={17} h={44} fill={RED_CARD} edge={C.friction} label="−x" size={13} rx={3} />
        <Chip x={269.5} y={100} size={13} weight={700} color={C.friction} bg={C.paper} width={28}>−x</Chip>

        <Solid x={304} y={62} w={20} h={20} fill={RED_CARD} edge={C.friction} label="−1" size={13} rx={3} />
        <Chip x={314} y={100} size={13} weight={700} color={C.friction} bg={C.paper} width={28}>−1</Chip>
      </Panel>

      <Panel x={10} y={138} w={340} h={94}>
        <Chip x={24} y={138} anchor="start" size={12.5} weight={700} color={C.ink} bg={C.paper} border="#D9D2C3" width={144}>
          উদাহরণ: 2x² + 4x − 3
        </Chip>

        {[0, 1].map((i) => (
          <Solid key={`b2-${i}`} x={26 + i * 44} y={155} w={38} h={38} fill={BLUE_CARD} edge={C.push} label="x²" size={14} rx={4} />
        ))}
        <Chip x={67} y={212} size={13} weight={700} color={C.push} width={34}>2x²</Chip>

        <T x={118} y={180} anchor="middle" size={16} weight={700} color={C.ink2}>+</T>

        {[0, 1, 2, 3].map((i) => (
          <Solid key={`bx-${i}`} x={132 + i * 19} y={155} w={14} h={38} fill={BLUE_CARD} edge={C.push} label="x" size={13} rx={2} />
        ))}
        <Chip x={167.5} y={212} size={13} weight={700} color={C.push} width={36}>+4x</Chip>

        <T x={219} y={180} anchor="middle" size={16} weight={700} color={C.ink2}>+</T>

        {[0, 1, 2].map((i) => (
          <Solid key={`r1-${i}`} x={235 + i * 26} y={164} w={20} h={20} fill={RED_CARD} edge={C.friction} label="−1" size={13} rx={3} />
        ))}
        <Chip x={271} y={212} size={13} weight={700} color={C.friction} width={30}>−3</Chip>
      </Panel>

      <Panel x={10} y={250} w={340} h={72}>
        <Chip x={24} y={250} anchor="start" size={12.5} weight={700} color={C.ink2} bg={C.paper} border="#D9D2C3" width={116}>
          শূন্য জোড়া = 0
        </Chip>

        <CancelPair x={24} y={268} w={84} h={40}>
          <Solid x={32} y={273} w={17} h={30} fill={BLUE_CARD} edge={C.push} label="+x" size={13} rx={2} />
          <T x={64} y={293} anchor="middle" size={14} weight={700} color={C.ink2}>+</T>
          <Solid x={79} y={273} w={17} h={30} fill={RED_CARD} edge={C.friction} label="−x" size={13} rx={2} />
        </CancelPair>
        <Chip x={132} y={288} size={13} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={30}>= 0</Chip>

        <CancelPair x={180} y={268} w={88} h={40}>
          <Solid x={189} y={278} w={20} h={20} fill={BLUE_CARD} edge={C.push} label="+1" size={13} rx={3} />
          <T x={222} y={293} anchor="middle" size={14} weight={700} color={C.ink2}>+</T>
          <Solid x={235} y={278} w={20} h={20} fill={RED_CARD} edge={C.friction} label="−1" size={13} rx={3} />
        </CancelPair>
        <Chip x={294} y={288} size={13} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={30}>= 0</Chip>
      </Panel>

      <Chip x={180} y={343} size={14} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={286}>
        একই মাপের নীল (+) ও লাল (−) কার্ড মিলে 0 হয়
      </Chip>
    </Figure>
  );
}
