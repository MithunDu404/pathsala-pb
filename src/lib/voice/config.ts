export const CHAT_MODEL = 'deepseek/deepseek-v4.1-flash';
/** The examiner: reads Bengali handwriting in photos. */
export const DEFAULT_GRADER_MODEL = 'google/gemini-4-hydrogen';
export const SARVAM_TTS_MODEL = 'bulbul:v4-flash';
export const SARVAM_STT_MODEL = 'saaras:v4';
export const DEEPGRAM_STT_MODEL = 'nova-3';
export const SPEAKERS = { 'bn-IN': 'roopa_bn_conversational', 'en-IN': 'ritu_en_edtech' } as const;
export const TTS_SAMPLE_RATE = 24000;
export const TTS_MAX_CHARS = 600;
export const STT_MAX_SECONDS = 30;
