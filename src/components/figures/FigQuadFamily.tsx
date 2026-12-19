import { Chip, Lift } from './art';
import { Arrow, C, Figure, T } from './kit';

type IconKind = 'quad' | 'trap' | 'kite' | 'isotrap' | 'para' | 'rect' | 'rhom' | 'sq';

function ShapeIcon({ kind, x, y }: { kind: IconKind; x: number; y: number }) {
  const pts: Record<IconKind, string> = {
    quad: `${x + 1},${y + 16} ${x + 5},${y + 2} ${x + 19},${y} ${x + 23},${y + 15}`,
    trap: `${x},${y + 16} ${x + 4},${y + 2} ${x + 18},${y + 2} ${x + 24},${y + 16}`,
    kite: `${x + 12},${y} ${x + 21},${y + 6} ${x + 12},${y + 18} ${x + 3},${y + 6}`,
    isotrap: `${x},${y + 16} ${x + 5},${y + 2} ${x + 19},${y + 2} ${x + 24},${y + 16}`,
    para: `${x},${y + 16} ${x + 6},${y + 2} ${x + 24},${y + 2} ${x + 18},${y + 16}`,
    rect: `${x + 1},${y + 15} ${x + 1},${y + 3} ${x + 23},${y + 3} ${x + 23},${y + 15}`,
    rhom: `${x + 12},${y + 1} ${x + 23},${y + 9} ${x + 12},${y + 17} ${x + 1},${y + 9}`,
    sq: `${x + 4},${y + 16} ${x + 4},${y + 2} ${x + 18},${y + 2} ${x + 18},${y + 16}`,
  };
  return (
    <g>
      <polygon points={pts[kind]} fill="#DBEAFE" stroke={C.push} strokeWidth={1.6} strokeLinejoin="round" />
      {(kind === 'trap' || kind === 'isotrap' || kind === 'para') && (
        <g fill="none" stroke={C.push} strokeWidth={1.3}>
          <polyline points={`${x + 10},${y + 0.5} ${x + 13},${y + 2} ${x + 10},${y + 3.5}`} />
          <polyline points={`${x + 10},${y + 14.5} ${x + 13},${y + 16} ${x + 10},${y + 17.5}`} />
        </g>
      )}
      {kind === 'isotrap' && (
        <g stroke={C.friction} strokeWidth={1.5}>
          <line x1={x + 0.5} y1={y + 8} x2={x + 4.5} y2={y + 10} />
          <line x1={x + 23.5} y1={y + 8} x2={x + 19.5} y2={y + 10} />
        </g>
      )}
      {kind === 'kite' && (
        <g stroke={C.friction} strokeWidth={1.4}>
          <line x1={x + 6} y1={y + 1.5} x2={x + 9} y2={y + 4.5} />
          <line x1={x + 18} y1={y + 1.5} x2={x + 15} y2={y + 4.5} />
          <line x1={x + 5.5} y1={y + 12} x2={x + 9} y2={y + 10.5} />
          <line x1={x + 18.5} y1={y + 12} x2={x + 15} y2={y + 10.5} />
        </g>
      )}
      {kind === 'rhom' && (
        <g stroke={C.friction} strokeWidth={1.4}>
          <line x1={x + 5} y1={y + 3.5} x2={x + 8} y2={y + 6.5} />
          <line x1={x + 19} y1={y + 3.5} x2={x + 16} y2={y + 6.5} />
          <line x1={x + 5} y1={y + 14.5} x2={x + 8} y2={y + 11.5} />
          <line x1={x + 19} y1={y + 14.5} x2={x + 16} y2={y + 11.5} />
        </g>
      )}
      {(kind === 'rect' || kind === 'sq') && (
        <polyline
          points={kind === 'rect' ? `${x + 1},${y + 10} ${x + 6},${y + 10} ${x + 6},${y + 15}` : `${x + 4},${y + 11} ${x + 9},${y + 11} ${x + 9},${y + 16}`}
          fill="none"
          stroke={C.friction}
          strokeWidth={1.4}
        />
      )}
      {kind === 'sq' && (
        <g stroke={C.friction} strokeWidth={1.4}>
          <line x1={x + 11} y1={y} x2={x + 11} y2={y + 4} />
          <line x1={x + 16} y1={y + 9} x2={x + 20} y2={y + 9} />
        </g>
      )}
    </g>
  );
}

function NodeBox({ x, y, w, h = 40, title, title2, icon, fill = C.paper, border = C.ink }: {
  x: number; y: number; w: number; h?: number; title: string; title2?: string; icon: IconKind; fill?: string; border?: string;
}) {
  return (
    <Lift dy={2} blur={2} opacity={0.14}>
      <rect x={x} y={y} width={w} height={h} rx={9} fill={fill} stroke={border} strokeWidth={1.8} />
      <ShapeIcon kind={icon} x={x + 8} y={y + (h - 18) / 2} />
      {title2 ? (
        <g>
          <T x={x + 37} y={y + 18} size={13} weight={700} color={C.ink}>{title}</T>
          <T x={x + 37} y={y + 34} size={13} weight={700} color={C.ink}>{title2}</T>
        </g>
      ) : (
        <T x={x + 37} y={y + h / 2 + 5} size={14} weight={700} color={C.ink}>{title}</T>
      )}
    </Lift>
  );
}

function CondChip({ x, y, l1, l2, w }: { x: number; y: number; l1: string; l2?: string; w: number }) {
  const h = l2 ? 36 : 22;
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={10} fill={C.paper} stroke="#D9D2C3" strokeWidth={1.2} />
      <T x={x} y={l2 ? y - 3 : y + 4.5} anchor="middle" size={13} weight={600} color={C.ink2}>{l1}</T>
      {l2 && <T x={x} y={y + 13} anchor="middle" size={13} weight={600} color={C.ink2}>{l2}</T>}
    </g>
  );
}

export default function FigQuadFamily() {
  return (
    <Figure
      label="চতুর্ভুজের শ্রেণিবিভাগ — চতুর্ভুজ থেকে ট্রাপিজিয়াম, কাইট, সামান্তরিক, আয়তক্ষেত্র, রম্বস ও বর্গক্ষেত্র"
      caption="শর্ত যোগ হতে হতে সাধারণ চতুর্ভুজ থেকে ট্রাপিজিয়াম, কাইট, সামান্তরিক, আয়তক্ষেত্র, রম্বস এবং শেষে বর্গক্ষেত্র পাওয়া যায়।"
      viewBox="0 0 360 576"
    >
      <Arrow x1={154} y1={52} x2={92} y2={116} color={C.ink2} width={2} />
      <Arrow x1={206} y1={52} x2={290} y2={116} color={C.ink2} width={2} />

      <Arrow x1={74} y1={160} x2={64} y2={236} color={C.ink2} width={2} />
      <Arrow x1={116} y1={160} x2={192} y2={236} color={C.ink2} width={2} />

      <Arrow x1={182} y1={280} x2={92} y2={360} color={C.ink2} width={2} />
      <Arrow x1={216} y1={280} x2={258} y2={360} color={C.ink2} width={2} />
      <Arrow x1={314} y1={160} x2={314} y2={360} color={C.ink2} width={2} />

      <Arrow x1={92} y1={404} x2={156} y2={486} color={C.ink2} width={2} />
      <Arrow x1={266} y1={404} x2={204} y2={486} color={C.ink2} width={2} />

      <NodeBox x={116} y={12} w={128} title="চতুর্ভুজ" icon="quad" fill={C.stage} />

      <NodeBox x={18} y={118} w={138} title="ট্রাপিজিয়াম" icon="trap" />
      <NodeBox x={242} y={118} w={106} title="কাইট" icon="kite" />

      <NodeBox x={8} y={238} w={128} h={44} title="সমদ্বিবাহু" title2="ট্রাপিজিয়াম" icon="isotrap" />
      <NodeBox x={144} y={238} w={118} title="সামান্তরিক" icon="para" />

      <NodeBox x={22} y={362} w={138} title="আয়তক্ষেত্র" icon="rect" />
      <NodeBox x={220} y={362} w={124} title="রম্বস" icon="rhom" />

      <NodeBox x={114} y={488} w={132} h={42} title="বর্গক্ষেত্র" icon="sq" fill="#FEF3C7" border={C.highlight} />

      <CondChip x={94} y={82} l1="1 জোড়া বিপরীত" l2="বাহু সমান্তরাল" w={120} />
      <CondChip x={274} y={82} l1="সন্নিহিত বাহু" l2="জোড়ায় সমান" w={112} />
      <CondChip x={56} y={198} l1="তির্যক বাহু" l2="সমান" w={86} />
      <CondChip x={184} y={198} l1="তির্যক বাহু" l2="সমান্তরাল" w={94} />
      <CondChip x={114} y={320} l1="1টি কোণ" l2="সমকোণ" w={86} />
      <CondChip x={222} y={320} l1="সন্নিহিত" l2="বাহু সমান" w={90} />
      <CondChip x={312} y={260} l1="4টি বাহুই" l2="সমান" w={82} />
      <CondChip x={106} y={444} l1="সন্নিহিত" l2="বাহু সমান" w={90} />
      <CondChip x={254} y={444} l1="1টি কোণ" l2="সমকোণ" w={86} />

      <Chip x={180} y={554} size={13.5} weight={700} color={C.ink} border={C.highlight} bg="#FEF3C7" width={274}>
        বর্গক্ষেত্র = আয়তক্ষেত্র ও রম্বস উভয় শর্তই মানে
      </Chip>
    </Figure>
  );
}
