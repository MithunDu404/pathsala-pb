import { Badge } from './art';
import { C, Figure, T } from './kit';
import { House, Hut, LeafTree, LOOKS, PersianWheel, Puddle, Scene, Someone, Sun, Takeaway } from './scene';
import { GrassBundle, OxAndPlough } from './story';

const ROAD = 'M 66 352 Q 150 372 196 326 Q 230 286 292 284 Q 344 270 318 214 Q 290 176 210 190 Q 96 208 64 166 Q 40 120 106 98 Q 160 82 236 96';

export default function FigCloudsJourney() {
  return (
    <Figure viewBox="0 0 360 452" label="ছেলেটির যাত্রার মানচিত্র: বাড়ি থেকে রহট, আবার একই পথে বাড়ি" caption="নীল নম্বর 1 থেকে 5: যাওয়ার পথ। সবুজ নম্বর 6 থেকে 8: ফেরার সময় সে যা যা পেল।">
      <Scene h={412} sky="plain">
        <rect width={360} height={412} fill="#EBD9A6" />
        <path d="M 0 262 Q 110 240 180 268 T 360 330 V 412 H 0 Z" fill="#A9CF86" />
        <path d={ROAD} stroke="#B98C50" strokeWidth={25} fill="none" strokeLinecap="round" />
        <path d={ROAD} stroke="#E9CD98" strokeWidth={20} fill="none" strokeLinecap="round" />
        <path d={ROAD} stroke="#B98C50" strokeWidth={2} strokeDasharray="7 7" fill="none" />

        <House x={58} y={338} s={0.78} />
        <LeafTree x={122} y={342} s={0.5} tone="fresh" drops />
        <Badge x={18} y={258} n={1} /><T x={34} y={263} size={14} weight={700}>home</T>
        <Badge x={102} y={274} n={8} color={C.support} /><T x={118} y={279} size={14} weight={700} color={C.support}>jamun tree</T>

        <Hut x={290} y={262} s={0.66} />
        <Badge x={176} y={238} n={2} /><T x={192} y={243} size={14} weight={700}>mud hut</T>
        <Puddle x={300} y={296} w={42} />
        <Badge x={222} y={318} n={6} color={C.support} /><T x={238} y={323} size={14} weight={700} color={C.support}>nip, damp earth</T>

        <Puddle x={160} y={358} w={38} />
        <Badge x={178} y={388} n={7} color={C.support} /><T x={194} y={393} size={14} weight={700} color={C.support}>wet roads</T>

        <Someone x={188} y={198} s={0.5} facing={1} mood="wow" look={LOOKS.grasscutter} front={[13, -118]} back={[-13, -118]} />
        <GrassBundle x={188} y={138} s={0.6} />
        <Badge x={222} y={152} n={3} /><T x={238} y={157} size={14} weight={700}>grass-cutter</T>

        <OxAndPlough x={96} y={148} s={0.48} />
        <Someone x={46} y={152} s={0.46} mood="think" look={LOOKS.farmer} front={[20, -48]} shadow={false} />
        <Badge x={18} y={196} n={4} /><T x={34} y={201} size={14} weight={700}>farmer</T>

        <Sun x={40} y={46} r={17} hot />
        <T x={80} y={51} size={14} weight={600}>কড়া রোদ</T>
        <LeafTree x={298} y={98} s={0.7} />
        <PersianWheel x={256} y={74} r={18} />
        <Someone x={334} y={108} s={0.5} facing={-1} mood="happy" look={LOOKS.elder} />
        <Badge x={156} y={28} n={5} /><T x={172} y={33} size={14} weight={700}>Persian wheel,</T><T x={172} y={50} size={14} weight={700}>old man</T>
        <Someone x={150} y={101} s={0.44} legs="walk" mood="happy" look={LOOKS.seeker} />
      </Scene>
      <Takeaway y={432}>বাড়ি → বহু দূর → আবার বাড়ি</Takeaway>
    </Figure>
  );
}
