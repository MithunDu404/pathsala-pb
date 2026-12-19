import { Chip, Cloud, Grass, Lift, Panel, Person, Sky } from './art';
import { Arrow, C, Figure, T } from './kit';

export default function FigFarmSea() {
  return (
    <Figure
      label="গল্পের দুই জগৎ — বাঁদিকে খামার ও মায়ের বারণ, ডানদিকে সমুদ্র ও নাবিক হওয়ার ইচ্ছা, মাঝখানে জন"
      caption="জন নাবিক হতে সমুদ্রে যেতে চায়, কিন্তু মায়ের কথায় খামারের কাজই করে যায়।"
      viewBox="0 0 360 280"
    >
      {/* Left world: Farm / Land */}
      <Panel x={8} y={14} w={126} h={212} tone="#FAF4E8" />
      <Chip x={71} y={14} color={C.woodDark} bg="#FAF4E8" border={C.woodDark} size={13} weight={700}>
        খামার · Land
      </Chip>

      <g>
        <Sky x={14} y={29} w={114} h={58} top="#CBE4F5" bottom="#F8F3E8" />
        {/* Warm sun for seasons */}
        <circle cx={28} cy={42} r={6} fill="#FCD34D" />
        {/* Farmhouse with stone wall & red roof */}
        <rect x={84} y={56} width={36} height={24} fill="#D6C7B2" stroke={C.ink2} strokeWidth={1.2} />
        <polygon points="80,57 102,40 124,57" fill="#DC2626" stroke={C.ink} strokeWidth={1.2} />
        <rect x={97} y={67} width={9} height={13} fill={C.woodDark} />
        <rect x={88} y={63} width={6} height={6} fill="#FEF3C7" stroke={C.ink2} strokeWidth={0.8} />
        <Grass x={14} y={79} w={114} h={14} />
        <path d="M 14 89 Q 42 82 70 89 Q 98 95 128 87 L 128 99 L 14 99 Z" fill="#9C7A4F" />
        {/* Wooden plough */}
        <path d="M 24 62 L 38 82 L 66 82 M 38 82 L 32 90 L 56 88" fill="none" stroke="#6B4423" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 24 62 L 18 60" fill="none" stroke="#6B4423" strokeWidth={2.6} strokeLinecap="round" />
        <ellipse cx={45} cy={91} rx={6} ry={3} fill={C.woodDark} />
        {/* Mother by the cottage */}
        <Person x={73} y={84} h={34} facing={1} pose="stand" shirt="#475569" pants="#334155" hair="#5C3A21" />
        <path d="M 67 83 L 70 69 L 76 69 L 79 83 Z" fill="#475569" />
        <path d="M 70 69 L 76 69 L 77 81 L 69 81 Z" fill="#FFFEFA" />
        <path d="M 69 53 Q 73 48 77 53" fill="none" stroke="#F5EFE6" strokeWidth={2.5} />
      </g>

      <T x={71} y={114} anchor="middle" size={13} weight={600} color={C.woodDark}>
        plough · soil
      </T>

      <Lift dy={1.5} blur={1.8} opacity={0.14}>
        <rect x={14} y={124} width={114} height={92} rx={8} fill={C.paper} stroke={C.friction} strokeWidth={1.6} />
      </Lift>
      <T x={71} y={142} anchor="middle" size={13} weight={700} color={C.friction}>
        Mother:
      </T>
      <T x={71} y={162} anchor="middle" size={13} color={C.ink}>
        &quot;You&apos;re a
      </T>
      <T x={71} y={181} anchor="middle" size={13} weight={600} color={C.ink}>
        farmer&apos;s son&quot;
      </T>
      <T x={71} y={201} anchor="middle" size={13} color={C.ink2}>
        know the soil
      </T>

      {/* Right world: Sea */}
      <Panel x={226} y={14} w={126} h={212} tone="#EFF6FF" />
      <Chip x={289} y={14} color={C.air} bg="#EFF6FF" border={C.air} size={13} weight={700}>
        সমুদ্র · Sea
      </Chip>

      <g>
        <Sky x={232} y={29} w={114} h={64} top="#93C5FD" bottom="#E0F2FE" />
        <Cloud x={248} y={44} s={0.55} />
        <Cloud x={306} y={40} s={0.45} />
        {/* Yellow-sailed ship matching book palette */}
        <path d="M 258 80 L 320 80 L 311 91 L 267 91 Z" fill="#1F2937" />
        <path d="M 260 80 L 318 80 L 316 83 L 262 83 Z" fill="#DC2626" />
        <line x1={288} y1={42} x2={288} y2={80} stroke="#78350F" strokeWidth={2.4} />
        <polygon points="289,44 316,74 289,74" fill="#FACC15" stroke="#B45309" strokeWidth={1.2} />
        <polygon points="287,49 266,74 287,74" fill="#FDE047" stroke="#B45309" strokeWidth={1.2} />
        <path d="M 232 90 Q 246 84 260 90 T 288 90 T 316 90 T 346 90 L 346 99 L 232 99 Z" fill={C.air} />
        <path d="M 236 93 Q 250 88 264 93 T 292 93 T 320 93 T 342 93" fill="none" stroke="#E0F2FE" strokeWidth={1.4} />
      </g>

      <T x={289} y={114} anchor="middle" size={13} weight={600} color={C.air}>
        ship · waves
      </T>

      <Lift dy={1.5} blur={1.8} opacity={0.14}>
        <rect x={232} y={124} width={114} height={92} rx={8} fill={C.paper} stroke={C.push} strokeWidth={1.6} />
      </Lift>
      <T x={289} y={144} anchor="middle" size={13} weight={700} color={C.push}>
        নাবিকের স্বপ্ন
      </T>
      <T x={289} y={165} anchor="middle" size={13} color={C.ink}>
        wanted to be
      </T>
      <T x={289} y={185} anchor="middle" size={13} weight={700} color={C.push}>
        a sailor
      </T>
      <T x={289} y={204} anchor="middle" size={13} color={C.ink2}>
        go to the sea
      </T>

      {/* Middle: Jon + opposing arrows */}
      <Chip x={180} y={32} color={C.push} bg="#EFF6FF" border={C.push} size={13} weight={700}>
        ইচ্ছা (wish)
      </Chip>
      <Arrow x1={144} y1={56} x2={216} y2={56} color={C.push} width={3.5} />

      <Person x={180} y={144} h={66} facing={1} pose="stand" shirt="#B99C73" pants="#334155" hair="#5C3A21" />
      <Chip x={180} y={160} color={C.ink} bg={C.paper} border={C.ink2} size={13} weight={700}>
        Jon
      </Chip>

      <Arrow x1={216} y1={186} x2={144} y2={186} color={C.friction} width={3.5} />
      <Chip x={180} y={211} color={C.friction} bg="#FEF2F2" border={C.friction} size={13} weight={700}>
        মায়ের বারণ
      </Chip>

      {/* Key idea chip */}
      <Chip x={180} y={256} color={C.ink} bg="#FEF3C7" border={C.highlight} size={13.5} weight={700}>
        দুই জগৎ: চেনা খামার ↔ অজানা সমুদ্র
      </Chip>
    </Figure>
  );
}
