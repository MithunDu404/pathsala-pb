import { useId } from 'react';
import { Chip, Lift, Liquid, Panel, Wood } from './art';
import { Arrow, C, Figure, Spring, T } from './kit';

function BottleOnBalance({
  cx,
  springLen,
  liquidTop,
  liquidBottom,
  liquidLabel,
  subLabel,
  weightLen,
  weightText,
  atOneKg,
}: {
  cx: number;
  springLen: number;
  liquidTop: string;
  liquidBottom: string;
  liquidLabel: string;
  subLabel: string;
  weightLen: number;
  weightText: string;
  atOneKg: boolean;
}) {
  const id = `swb${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const bodyTop = 40;
  const pointerY = bodyTop + 10 + springLen;
  const oneKgY = 94;
  const bottleTop = 136;
  const bottleW = 54;
  const bottleH = 68;
  const bx = cx - bottleW / 2;
  const liqH = 44;
  const liqY = bottleTop + bottleH - liqH - 3;
  const arrowEnd = bottleTop + bottleH + 2 + weightLen;

  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F8FAFC" />
          <stop offset="1" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>

      <circle cx={cx} cy={35} r={4.5} fill="none" stroke="#475569" strokeWidth={2} />
      <Lift dy={1.5} blur={1.5} opacity={0.15}>
        <rect x={cx - 18} y={bodyTop} width={44} height={74} rx={6} fill={`url(#${id})`} stroke="#475569" strokeWidth={1.6} />
      </Lift>
      <rect x={cx - 13} y={bodyTop + 6} width={18} height={62} rx={3} fill="#FFFFFF" stroke="#94A3B8" strokeWidth={1} />
      <Spring x={cx - 4} y={bodyTop + 8} length={springLen} width={11} coils={6} color="#475569" />

      <line x1={cx + 6} y1={bodyTop + 16} x2={cx + 16} y2={bodyTop + 16} stroke={C.ink2} strokeWidth={1.3} />
      <T x={cx + 30} y={bodyTop + 20} size={13} color={C.muted}>0</T>
      <line x1={cx + 6} y1={oneKgY} x2={cx + 16} y2={oneKgY} stroke={C.ink2} strokeWidth={1.5} />
      <T x={cx + 30} y={oneKgY + 4} size={13} weight={atOneKg ? 700 : 400} color={C.ink}>1 কেজি</T>

      <line x1={cx - 10} y1={pointerY} x2={cx + 14} y2={pointerY} stroke={C.friction} strokeWidth={2.8} />
      <circle cx={cx + 14} cy={pointerY} r={3} fill={C.friction} />

      <line x1={cx - 4} y1={pointerY} x2={cx - 4} y2={bottleTop - 10} stroke="#475569" strokeWidth={2} />
      <rect x={cx - 10} y={bottleTop - 10} width={12} height={8} rx={2} fill="#93C5FD" stroke="#475569" strokeWidth={1.4} />
      <Lift dy={2} blur={2} opacity={0.14}>
        <rect x={bx} y={bottleTop} width={bottleW} height={bottleH} rx={10} fill="#EEF6FA" stroke="#64748B" strokeWidth={2} />
      </Lift>
      <Liquid x={bx + 2} y={liqY} w={bottleW - 4} h={liqH} top={liquidTop} bottom={liquidBottom} />
      <rect x={bx} y={bottleTop} width={bottleW} height={bottleH} rx={10} fill="none" stroke="#64748B" strokeWidth={2} />
      <T x={cx} y={liqY + 27} anchor="middle" size={13} weight={700} color={C.ink} halo={liquidTop}>{liquidLabel}</T>

      <Arrow x1={cx} y1={bottleTop + bottleH + 2} x2={cx} y2={arrowEnd} color={C.weight} />
      <Chip x={cx} y={arrowEnd + 16} size={13} color={C.weight} border={C.weight} pad={6}>
        {weightText}
      </Chip>
      <T x={cx} y={282} anchor="middle" size={13.5} weight={700} color={C.ink}>{subLabel}</T>
    </g>
  );
}

export default function FigSaltWater() {
  return (
    <Figure
      label="একই মাপের দুটি বোতলে সাধারণ জল ও গাঢ় নুনজল আলাদাভাবে স্প্রিং তুলায় ঝোলালে নুনজলের পাঠ বেশি হয়"
      caption="দুটো বোতলে সমান আয়তনের তরল (1 লিটার) থাকলেও গাঢ় নুনজল বেশি ভারী হওয়ায় স্প্রিং তুলার কাঁটা 1 কেজির নীচে নেমেছে।"
      viewBox="0 0 360 336"
    >
      <Panel x={10} y={14} w={340} h={282} tone="#FAF7F0">
        <Wood x={28} y={20} w={304} h={10} />

        <line x1={52} y1={157} x2={300} y2={157} stroke={C.ink2} strokeWidth={1.3} strokeDasharray="4 3" opacity={0.55} />
        <Chip x={176} y={157} size={13} color={C.ink2} bg="#FAF7F0" pad={5}>সমান আয়তন</Chip>

        <BottleOnBalance
          cx={88}
          springLen={44}
          liquidTop="#BFE0F5"
          liquidBottom="#5FA4D6"
          liquidLabel="জল"
          subLabel="সাধারণ জল (1 লি.)"
          weightLen={22}
          weightText="ওজন 1 কেজি"
          atOneKg
        />

        <BottleOnBalance
          cx={256}
          springLen={56}
          liquidTop="#A5D2C7"
          liquidBottom="#5F9A8D"
          liquidLabel="নুনজল"
          subLabel="গাঢ় নুনজল (1 লি.)"
          weightLen={34}
          weightText="বেশি ওজন"
          atOneKg={false}
        />
      </Panel>

      <Chip x={180} y={316} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" pad={11}>
        সমান আয়তনে গাঢ় নুনজলের ভর ও ঘনত্ব বেশি
      </Chip>
    </Figure>
  );
}
