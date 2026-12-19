import { CHAT_MODEL, DEFAULT_GRADER_MODEL } from '../src/lib/voice/config.js';

/*
 * cloud: DATABASE_URL + NEON_AUTH_BASE_URL set: login required for every call, keys only from the server environment.
 * local: `npm run dev` without them: no login, keys may come from Settings headers.
 * unconfigured: a deployment without them answers every call with 503 (never runs open).
 */
export type ServerMode = 'cloud' | 'local' | 'unconfigured';

export interface ServerConfig {
  mode: ServerMode;
  databaseUrl: string;
  /** Ends in /auth, e.g. https://ep-x.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth */
  neonAuthUrl: string;
  /**
   * A Neon Auth login with the admin role that only the server uses, to make and manage students for any mentor
   * (mentors themselves never get Neon Auth's admin role: with it they could reach every login).
   */
  serviceEmail: string;
  servicePassword: string;
  openrouter: string;
  sarvam: string;
  deepgram: string;
  /** Google AI Studio (Gemini API). */
  gemini: string;
  /** Gemini Decision looks at answer photos before the examiner (admin page switch, off by default). */
  photoCheck: boolean;
  /** OpenRouter models: the tutor's answers and the examiner. The admin page may choose others. */
  chatModel: string;
  graderModel: string;
  /** Who answers for the tutor and who grades: OpenRouter, or Gemini with the Google AI Studio key. Admin page. */
  chatProvider: Provider;
  graderProvider: Provider;
  geminiChatModel: string;
  geminiGraderModel: string;
  /** How hard the examiner thinks, on either service. Admin page; high = the models' own default. */
  graderThinking: Thinking;
  /** Who turns his speech into text, and how fast the tutor speaks. Set on the admin page; local mode uses the phone's Settings. */
  hearing: Hearing;
  voiceSpeed: VoiceSpeed;
  /** Deepgram hearing: 'multi' (Bengali mixed with English) or 'bn' (Bengali only). Admin page. */
  deepgramLanguage: DeepgramLanguage;
  /** Talking with the tutor (Gemini Live), and the question helper on the assignment page. Admin page switches. */
  talk: boolean;
  questionHelp: boolean;
}

export const GEMINI_DEFAULT_MODEL = 'gemini-4-hydrogen';
export const THINKING = ['low', 'medium', 'high'] as const;
export type Thinking = (typeof THINKING)[number];
export const PROVIDERS = ['openrouter', 'gemini'] as const;
export type Provider = (typeof PROVIDERS)[number];
export const HEARING = ['sarvam', 'deepgram', 'gemini'] as const;
export type Hearing = (typeof HEARING)[number];
export const DEEPGRAM_LANGUAGES = ['multi', 'bn'] as const;
export type DeepgramLanguage = (typeof DEEPGRAM_LANGUAGES)[number];
export const VOICE_SPEEDS = [0.8, 1, 1.2] as const;
export type VoiceSpeed = (typeof VOICE_SPEEDS)[number];

export const USERNAME = /^[a-z0-9_]{3,24}$/;

export function configFromEnv(env: Record<string, string | undefined>, opts: { allowLocal: boolean }): ServerConfig {
  const databaseUrl = (env.DATABASE_URL ?? '').trim();
  const neonAuthUrl = (env.NEON_AUTH_BASE_URL ?? '').trim().replace(/\/+$/, '');
  const cloudReady = Boolean(databaseUrl && neonAuthUrl);
  if (cloudReady && !/^https:\/\//.test(neonAuthUrl)) throw new Error('NEON_AUTH_BASE_URL must start with https://');
  return {
    mode: cloudReady ? 'cloud' : opts.allowLocal ? 'local' : 'unconfigured',
    databaseUrl,
    neonAuthUrl,
    serviceEmail: (env.NEON_AUTH_SERVICE_EMAIL ?? '').trim().toLowerCase(),
    servicePassword: env.NEON_AUTH_SERVICE_PASSWORD ?? '',
    openrouter: (env.OPENROUTER_API_KEY ?? '').trim(),
    sarvam: (env.SARVAM_API_KEY ?? '').trim(),
    deepgram: (env.DEEPGRAM_API_KEY ?? '').trim(),
    gemini: (env.GEMINI_API_KEY ?? '').trim(),
    photoCheck: false,
    chatModel: CHAT_MODEL,
    graderModel: DEFAULT_GRADER_MODEL,
    chatProvider: 'openrouter',
    graderProvider: 'openrouter',
    geminiChatModel: GEMINI_DEFAULT_MODEL,
    geminiGraderModel: GEMINI_DEFAULT_MODEL,
    graderThinking: 'high',
    hearing: 'sarvam',
    voiceSpeed: 1,
    deepgramLanguage: 'multi',
    talk: true,
    questionHelp: true,
  };
}
