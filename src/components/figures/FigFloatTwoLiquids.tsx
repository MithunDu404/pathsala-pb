import { Beaker, Chip, Panel, Solid, T, Wood } from './art';
import { Arrow, C, Figure } from './kit';

export default function FigFloatTwoLiquids() {
  const bottom = 210;
  const level = 98;
  const surface = bottom - level;

  return (
    <Figure
      label="একই বস্তু D বেশি ঘনত্বের তরলে অল্প ডুবে ভাসে আর কম ঘনত্বের তরলে পুরো ডুবে ভাসে; দু-ক্ষেত্রেই ওজন ও প্লবতা সমান"
      caption="দুটি তরলেই D ভাসছে, তাই উভয় ক্ষেত্রেই প্লবতা সমান (ওজনের সমান)। কম ঘনত্বের দ্বিতীয় তরলে সমান ওজনের তরল সরাতে পুরো ব্লকটাই ডুবেছে।"
      viewBox="0 0 360 280"
    >
      <Panel x={8} y={18} w={168} h={222} />
      <Chip x={92} y={18} color={C.support} bg={C.paper} border="#D9D2C3" size={13}>
        প্রথম তরল (ঘনত্ব বেশি)
      </Chip>
      <Wood x={16} y={bottom} w={152} h={8} />
      <Beaker
        x={26}
        bottom={bottom}
        w={132}
        h={116}
        level={level}
        liquid={{ top: '#9DD4C9', bottom: '#4E9487', surface: '#DCF5F0' }}
      />

      <Solid x={64} y={surface - 21} w={48} h={34} />
      <T x={88} y={surface - 3} anchor="middle" size={15} weight={700} color={C.ink}>
        D
      </T>
      <rect x={64} y={surface} width={48} height={13} rx={2} fill="#4E9487" fillOpacity={0.22} />
      <rect x={64} y={surface} width={48} height={13} fill="none" stroke={C.highlight} strokeWidth={1.6} strokeDasharray="3 2" />

      <Arrow x1={88} y1={surface - 21} x2={88} y2={surface - 55} color={C.support} width={4.5} />
      <Chip x={122} y={66} color={C.support} bg="#ECFDF5" border={C.support} size={13} pad={6}>
        প্লবতা
      </Chip>

      <Arrow x1={88} y1={surface + 13} x2={88} y2={surface + 47} color={C.weight} width={4.5} />
      <Chip x={122} y={156} color={C.weight} bg="#F5F3FF" border={C.weight} size={13} pad={6}>
        ওজন
      </Chip>

      <T x={92} y={230} anchor="middle" size={13} weight={600} color={C.support}>
        অল্প আয়তন ডুবে ভাসছে
      </T>

      <Panel x={184} y={18} w={168} h={222} />
      <Chip x={268} y={18} color={C.ink2} bg={C.paper} border="#D9D2C3" size={13}>
        দ্বিতীয় তরল (ঘনত্ব কম)
      </Chip>
      <Wood x={192} y={bottom} w={152} h={8} />
      <Beaker
        x={202}
        bottom={bottom}
        w={132}
        h={116}
        level={level}
        liquid={{ top: '#C8E6F9', bottom: '#72B2DC', surface: '#F0F9FF' }}
      />

      <Solid x={240} y={surface + 20} w={48} h={34} label="D" size={15} />
      <rect x={240} y={surface + 20} width={48} height={34} rx={3} fill="#6FAED8" fillOpacity={0.2} />
      <rect x={240} y={surface + 20} width={48} height={34} rx={3} fill="none" stroke={C.highlight} strokeWidth={1.6} strokeDasharray="3 2" />

      <Arrow x1={264} y1={surface + 20} x2={264} y2={surface - 14} color={C.support} width={4.5} />
      <Chip x={298} y={100} color={C.support} bg="#ECFDF5" border={C.support} size={13} pad={6}>
        প্লবতা
      </Chip>

      <Arrow x1={264} y1={surface + 54} x2={264} y2={surface + 88} color={C.weight} width={4.5} />
      <Chip x={298} y={190} color={C.weight} bg="#F5F3FF" border={C.weight} size={13} pad={6}>
        ওজন
      </Chip>

      <T x={268} y={230} anchor="middle" size={13} weight={600} color={C.ink2}>
        পুরো আয়তন ডুবে ভাসছে
      </T>

      <Chip x={180} y={260} size={13.5} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight} pad={11}>
        দুটোতেই ওজন = প্লবতা (আয়তন × ঘনত্ব সমান)
      </Chip>
    </Figure>
  );
}
