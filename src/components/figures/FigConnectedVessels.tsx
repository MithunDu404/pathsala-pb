import { useId } from 'react';
import { Chip, Liquid, T, Wood } from './art';
import { Arrow, C, Figure, StageSteps, useStages } from './kit';

const STAGES = ['চাবি বন্ধ', 'চাবি খোলা', 'সমান উচ্চতা', 'নানা আকৃতি'];
const CAPTIONS = [
  'চাবি বন্ধ থাকলে বাঁ দিকের সরু পাত্রে জল কম হলেও উচ্চতা বেশি হওয়ায় সেখানে চাপ বেশি।',
  'চাবি খুলে দিলে বেশি উচ্চতা (বেশি চাপ) থেকে কম উচ্চতার (কম চাপ) দিকে জল বইতে থাকে।',
  'দুই পাত্রে জলের উচ্চতা সমান হলে চাপও সমান হয় এবং জলের প্রবাহ থেমে যায়।',
  'নীচে যুক্ত নানা আকৃতির পাত্রে জলের পরিমাণ আলাদা হলেও সবার উচ্চতা সমান থাকে, কোনো প্রবাহ হয় না।',
];

const RESULTS = [
  'পাত্র A-তে উচ্চতা বেশি → চাপ বেশি',
  'বেশি উচ্চতা থেকে কম উচ্চতায় জল বয়',
  'উচ্চতা সমান → চাপ সমান → প্রবাহ বন্ধ',
  'আকৃতি ও পরিমাণ আলাদা, তবু উচ্চতা সমান',
];

export default function FigConnectedVessels() {
  const { stage, setStage } = useStages(4);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bottom = 186;
  const levelA = stage === 0 ? 124 : stage === 1 ? 94 : 68;
  const levelB = stage === 0 ? 44 : stage === 1 ? 56 : 68;
  const yA = bottom - levelA;
  const yB = bottom - levelB;
  const tapAngle = stage === 0 ? 0 : 90;

  const vesselsClipD = 'M 36 42 V 186 H 324 V 42 H 204 V 168 H 80 V 42 Z';
  const multiClipD =
    'M 40 42 V 186 H 314 V 116 L 332 42 H 264 L 284 116 V 168 H 222 C 240 128 240 84 222 42 H 194 C 176 84 176 128 194 168 H 130 L 160 42 H 136 L 106 168 H 64 V 42 Z';
  const waterGrad = { top: '#9CD0F0', bottom: '#549AD0', surface: '#E9F6FF' };

  return (
    <Figure
      label="নল ও চাবি দিয়ে যুক্ত পাত্রে জলের উচ্চতা সমান না হওয়া পর্যন্ত জল বয় এবং নানা আকৃতির যুক্ত নলেও উচ্চতা সমান থাকে"
      caption={CAPTIONS[stage]}
      viewBox="0 0 360 250"
      controls={<StageSteps labels={STAGES} stage={stage} onPick={setStage} />}
    >
      <defs>
        <clipPath id={`cv-ab-${uid}`}>
          <path d={vesselsClipD} />
        </clipPath>
        <clipPath id={`cv-multi-${uid}`}>
          <path d={multiClipD} />
        </clipPath>
        <linearGradient id={`cv-g-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.45} />
          <stop offset="0.25" stopColor="#FFFFFF" stopOpacity={0.04} />
          <stop offset="0.85" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.3} />
        </linearGradient>
      </defs>

      <Wood x={16} y={bottom} w={328} h={10} />

      {stage < 3 && (
        <g>
          <g clipPath={`url(#cv-ab-${uid})`}>
            <rect x={36} y={42} width={44} height={144} fill="#EEF6FA" fillOpacity={0.55} />
            <rect x={204} y={42} width={120} height={144} fill="#EEF6FA" fillOpacity={0.55} />
            <rect x={80} y={168} width={124} height={18} fill="#EEF6FA" fillOpacity={0.55} />

            <Liquid x={36} y={yA} w={46} h={levelA} {...waterGrad} />
            <Liquid x={80} y={168} w={126} h={18} top="#82BCE3" bottom="#549AD0" surface="#82BCE3" />
            <Liquid x={204} y={yB} w={120} h={levelB} {...waterGrad} />

            <rect x={36} y={42} width={44} height={144} fill={`url(#cv-g-${uid})`} />
            <rect x={204} y={42} width={120} height={144} fill={`url(#cv-g-${uid})`} />
          </g>

          <path
            d="M 36 42 V 186 H 324 V 42 M 80 42 V 168 H 204 V 42"
            fill="none"
            stroke="#6B7A86"
            strokeWidth={3}
            strokeLinejoin="round"
          />

          {stage === 1 && (
            <g>
              <path d="M 58 177 H 236" fill="none" stroke={C.push} strokeWidth={3.8} strokeLinecap="round" className="fig-flow" />
              <Arrow x1={110} y1={122} x2={176} y2={122} color={C.push} width={4.5} />
              <Chip x={142} y={100} color={C.push} bg="#EFF6FF" border={C.push} size={13}>
                জল প্রবাহ
              </Chip>
            </g>
          )}

          {stage === 2 && (
            <g>
              <line x1={22} y1={yA + 1} x2={338} y2={yA + 1} stroke={C.support} strokeWidth={2} strokeDasharray="5 4" />
              <Chip x={142} y={90} color={C.support} bg="#ECFDF5" border={C.support} size={13}>
                সমান উচ্চতা — প্রবাহ বন্ধ
              </Chip>
            </g>
          )}

          <circle cx={142} cy={177} r={10} fill={C.paper} stroke="#475569" strokeWidth={2.4} />
          <g style={{ transform: `rotate(${tapAngle}deg)`, transformOrigin: '142px 177px' }}>
            <line
              x1={142}
              y1={164}
              x2={142}
              y2={190}
              stroke={stage === 0 ? C.friction : C.support}
              strokeWidth={4}
              strokeLinecap="round"
            />
          </g>

          <Chip
            x={142}
            y={148}
            color={stage === 0 ? C.friction : C.support}
            bg={stage === 0 ? '#FEF2F2' : '#ECFDF5'}
            border={stage === 0 ? C.friction : C.support}
            size={13}
          >
            {stage === 0 ? 'চাবি বন্ধ' : 'চাবি খোলা'}
          </Chip>

          <T x={58} y={211} anchor="middle" size={13} weight={700} color={C.ink}>
            পাত্র A (সরু)
          </T>
          <T x={264} y={211} anchor="middle" size={13} weight={700} color={C.ink}>
            পাত্র B (চওড়া)
          </T>

          {stage === 0 && (
            <g>
              <line x1={82} y1={62} x2={96} y2={62} stroke={C.push} strokeWidth={1.6} />
              <Chip x={96} y={62} anchor="start" color={C.push} bg="#EFF6FF" border={C.push} size={13} pad={6}>
                উচ্চতা বেশি (চাপ বেশি)
              </Chip>
              <Chip x={264} y={118} color={C.ink2} bg={C.paper} border="#D9D2C3" size={13} pad={5}>
                উচ্চতা কম · চাপ কম
              </Chip>
            </g>
          )}
        </g>
      )}

      {stage === 3 && (
        <g>
          <g clipPath={`url(#cv-multi-${uid})`}>
            <rect x={36} y={42} width={300} height={144} fill="#EEF6FA" fillOpacity={0.55} />
            <Liquid x={36} y={88} w={300} h={98} {...waterGrad} />
            <rect x={36} y={42} width={300} height={144} fill={`url(#cv-g-${uid})`} />
          </g>

          <path
            d="M 40 42 V 186 H 314 V 116 L 332 42 M 64 42 V 168 H 106 L 136 42 M 160 42 L 130 168 H 194 C 176 128 176 84 194 42 M 222 42 C 240 84 240 128 222 168 H 284 V 116 L 264 42"
            fill="none"
            stroke="#6B7A86"
            strokeWidth={2.8}
            strokeLinejoin="round"
          />

          <line x1={22} y1={89} x2={342} y2={89} stroke={C.support} strokeWidth={2} strokeDasharray="5 4" />
          <Chip x={180} y={24} color={C.support} bg="#ECFDF5" border={C.support} size={13} pad={9}>
            নানা আকৃতি, তবু সব নলে একই উচ্চতা
          </Chip>
        </g>
      )}

      <Chip x={180} y={234} size={14} weight={700} color={C.ink} bg="#FEF3C7" border={C.highlight} pad={12}>
        {RESULTS[stage]}
      </Chip>
    </Figure>
  );
}
