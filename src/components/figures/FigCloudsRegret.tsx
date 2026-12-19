import { C, Figure, T } from './kit';
import { Bolt, Land, LOOKS, Puff, Rain, Scene, Someone, Takeaway } from './scene';
import { Bed } from './story';

export default function FigCloudsRegret() {
  return (
    <Figure viewBox="0 0 360 290" label="যা হয়েছিল আর ছেলেটি যা ভাবছে" caption="বাঁ দিকে সত্যি যা হয়েছিল, ডান দিকে তার কল্পনা। ‘perhaps’ মানে ‘হয়তো’, সে নিশ্চিত নয়।">
      <Scene w={176} h={250} sky="night">
        <T x={88} y={26} anchor="middle" size={15} weight={700} color="#fff">যা হয়েছিল</T>
        <Puff x={60} y={74} s={0.9} tone="grey" face="sleep" />
        <Puff x={136} y={62} s={0.7} tone="grey" />
        <path d="M 96 100 H 150 M 142 94 l 9 6 l -9 6" stroke="#C9D6F0" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <T x={88} y={128} anchor="middle" size={14} color="#fff">মেঘ চলে যাচ্ছে…</T>
        <rect y={222} width={176} height={30} fill="#54463A" />
        <Bed x={88} y={234} s={0.98} />
      </Scene>
      <Scene x={184} w={176} h={250} sky="rain">
        <Puff x={226} y={60} s={1} tone="dark" face="happy" />
        <Puff x={316} y={56} s={1} tone="dark" />
        <Bolt x={274} y={66} s={0.9} />
        <Rain x={190} y={78} w={166} h={120} n={42} color="#2F78B5" />
        <Land x={184} w={176} y={218} kind="wet" h={40} />
        <Someone x={270} y={240} s={1.02} mood="glad" look={LOOKS.seeker} front={[32, -100]} back={[-32, -100]} />
        <rect x={184} width={176} height={38} fill="#FFFEFA" opacity={0.9} />
        <T x={272} y={26} anchor="middle" size={15} weight={700} color={C.push}>যদি জেগে থাকত…</T>
      </Scene>
      <Takeaway y={270}>“জেগে থাকলে হয়তো মেঘ থেকে যেত”</Takeaway>
    </Figure>
  );
}
