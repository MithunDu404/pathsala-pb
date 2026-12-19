import { Beaker, Chip, Solid, T, Wood } from './art';
import { Arrow, C, Figure } from './kit';

export default function FigFloatingForces() {
  const bottom = 226;
  const level = 122;
  const surface = bottom - level;

  return (
    <Figure
      label="জলের পাত্রে A ভাসছে, B জলের মাঝে ভাসছে, C ডুবে গেছে; ভাসমান A ও B-তে ওজন ও প্লবতা সমান"
      caption="A জলের ওপরে (ওজন 10 নিউটন = প্লবতা 10 নিউটন) ও B পুরো ডুবে (15 নিউটন = 15 নিউটন) ভাসছে; C তলায় ডুবে গেছে।"
      viewBox="0 0 360 272"
    >
      <Wood x={10} y={bottom} w={340} h={10} />
      <Beaker x={18} bottom={bottom} w={324} h={148} level={level} />

      <Solid x={50} y={surface - 23} w={56} h={38} />
      <T x={78} y={surface - 4} anchor="middle" size={15} weight={700} color={C.ink}>
        A
      </T>
      <rect x={50} y={surface} width={56} height={15} rx={2} fill="#6FAED8" fillOpacity={0.22} />

      <Arrow x1={78} y1={surface - 23} x2={78} y2={surface - 57} color={C.support} width={4.5} />
      <Chip x={78} y={30} color={C.support} bg="#ECFDF5" border={C.support} size={13} pad={7}>
        প্লবতা 10 N
      </Chip>

      <Arrow x1={78} y1={surface + 15} x2={78} y2={surface + 49} color={C.weight} width={4.5} />
      <Chip x={78} y={172} color={C.weight} bg="#F5F3FF" border={C.weight} size={13} pad={7}>
        ওজন 10 N
      </Chip>

      <Solid x={162} y={surface + 24} w={50} h={36} fill="#C9A26B" edge={C.woodDark} label="B" size={15} />
      <rect x={162} y={surface + 24} width={50} height={36} rx={4} fill="#6FAED8" fillOpacity={0.22} />

      <Arrow x1={187} y1={surface + 24} x2={187} y2={surface - 27} color={C.support} width={4.5} />
      <Chip x={210} y={70} anchor="start" color={C.support} bg="#ECFDF5" border={C.support} size={13} pad={6}>
        প্লবতা 15 N
      </Chip>

      <Arrow x1={187} y1={surface + 60} x2={187} y2={surface + 111} color={C.weight} width={4.5} />
      <Chip x={198} y={202} anchor="start" color={C.weight} bg="#F5F3FF" border={C.weight} size={13} pad={6}>
        ওজন 15 N
      </Chip>

      <Solid x={282} y={bottom - 34} w={44} h={34} fill="#A8A39A" edge={C.ink2} label="C" size={15} />
      <rect x={282} y={bottom - 34} width={44} height={34} rx={4} fill="#6FAED8" fillOpacity={0.22} />
      <Chip x={304} y={172} color={C.ink} bg={C.paper} border="#D9D2C3" size={13} pad={6}>
        ডুবে গেছে
      </Chip>

      <T x={334} y={122} anchor="end" size={13} weight={600} color="#1E40AF" halo="#BFE0F5">
        জল
      </T>

      <Chip x={180} y={254} size={14} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight} pad={12}>
        ভাসমান বস্তুতে প্লবতা = বস্তুর ওজন
      </Chip>
    </Figure>
  );
}
