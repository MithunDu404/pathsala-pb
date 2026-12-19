import { STT_MAX_SECONDS } from './config';
import { apiHeaders, getKeys, onKeysChange, type SttProvider } from '../ai/keys';
import { isCloud } from '../cloud/client';
import { getSnapshot } from '../../state/store';
import { onAuthChange } from '../cloud/session';
import { childMessage, failed } from '../childMessage';

export type Lang = 'bn-IN' | 'en-IN';

export interface Piece {
  text: string;
  lang: Lang;
}

export class VoiceUnavailableError extends Error {}

export const NO_BENGALI_VOICE = 'বাংলা ভয়েস পাওয়া যায়নি';

export interface ServerStatus {
  chat: boolean;
  grader: boolean;
  graderModel: string;
  voice: boolean;
  deepgram: boolean;
  geminiHearing: boolean;
  /** Talking with the tutor through Gemini Live. */
  geminiTalk: boolean;
  photoCheck: boolean;
  /** The question helper on the assignment page (admin switch). */
  questionHelp: boolean;
  /** Set on the admin page (cloud mode). */
  hearing: SttProvider;
  voiceSpeed: number;
  /** Why the server could not be asked; unset when it answered. */
  error?: string;
}

const NO_SERVER: ServerStatus = { chat: false, grader: false, graderModel: '', voice: false, deepgram: false, geminiHearing: false, geminiTalk: false, photoCheck: false, questionHelp: false, hearing: 'sarvam', voiceSpeed: 1 };

/** In cloud mode the admin chooses; in local mode the phone's own Settings do. */
export const hearingChoice = (s: ServerStatus): SttProvider => (isCloud() ? s.hearing : getKeys().sttProvider);
export const voiceSpeedOf = (s: ServerStatus): number => (isCloud() ? s.voiceSpeed : getSnapshot().state.preferences.voiceSpeed);

let statusPromise: Promise<ServerStatus> | null = null;
onKeysChange(() => (statusPromise = null));
onAuthChange(() => (statusPromise = null));

/** Asks the server again on the next call, instead of repeating its last answer. */
export function forgetServerStatus() {
  statusPromise = null;
}

/** What the server can do for this user. A failed check is logged and retried on the next call. */
export function serverStatus(): Promise<ServerStatus> {
  statusPromise ??= apiHeaders()
    .then((headers) => fetch('./api/status', { method: 'POST', headers, signal: AbortSignal.timeout(15_000) }))
    .then(async (r) => {
      if (!(r.headers.get('content-type') ?? '').includes('json')) throw new Error(`HTTP ${r.status} without JSON`);
      const json = (await r.json()) as ServerStatus & { error?: { message?: string } };
      if (!r.ok) throw new Error(json.error?.message ?? `HTTP ${r.status}`);
      return json;
    })
    .catch((err: unknown) => {
      console.error('Could not reach the AI/voice server.', err);
      statusPromise = null;
      return { ...NO_SERVER, error: childMessage(err) };
    });
  return statusPromise;
}

export async function errorMessage(r: Response): Promise<string> {
  const body = (await r.json().catch(() => null)) as { error?: { message?: string } } | null;
  return body?.error?.message ?? `HTTP ${r.status}`;
}

export function browserVoice(lang: Lang): Promise<SpeechSynthesisVoice | undefined> {
  if (!('speechSynthesis' in window)) return Promise.resolve(undefined);
  const prefix = lang.slice(0, 2);
  const pick = () => speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith(prefix));
  const now = pick();
  if (now || speechSynthesis.getVoices().length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(pick());
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1500);
  });
}

export function speakWithBrowser(text: string, voice: SpeechSynthesisVoice, speed: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = speed;
    const onAbort = () => {
      speechSynthesis.cancel();
      resolve();
    };
    signal.addEventListener('abort', onAbort, { once: true });
    u.onend = () => resolve();
    u.onerror = (e) => (e.error === 'interrupted' || e.error === 'canceled' ? resolve() : reject(new Error(`Speech failed: ${e.error}`)));
    speechSynthesis.speak(u);
  });
}

type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
};

function recognitionCtor(): (new () => Recognition) | undefined {
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export interface Listening {
  stop: () => void;
  result: Promise<string>;
}

export async function listenBengali(): Promise<Listening> {
  const status = await serverStatus();
  if (hearingChoice(status) === 'deepgram' ? status.deepgram : status.voice) {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      throw new VoiceUnavailableError('এই ফোনে মাইক্রোফোন রেকর্ড করা যাচ্ছে না।');
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const stopped = new Promise<void>((resolve) => (recorder.onstop = recorder.onerror = () => resolve()));
    recorder.start();
    const timer = setTimeout(() => recorder.state === 'recording' && recorder.stop(), STT_MAX_SECONDS * 1000);
    const result = stopped.then(async () => {
      clearTimeout(timer);
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: recorder.mimeType });
      const r = await fetch('./api/voice/stt', { method: 'POST', headers: { 'content-type': blob.type || 'audio/webm', 'x-stt-provider': getKeys().sttProvider, ...(await apiHeaders()) }, body: blob });
      if (!r.ok) throw failed('তোমার কথা বোঝা গেল না। আবার বলো, বা লিখে দাও।', await errorMessage(r));
      return ((await r.json()) as { transcript: string }).transcript.trim();
    });
    return { stop: () => recorder.state === 'recording' && recorder.stop(), result };
  }

  const Ctor = recognitionCtor();
  if (!Ctor) throw new VoiceUnavailableError('এই ফোনে বাংলা কথা শোনার ব্যবস্থা পাওয়া যায়নি। প্রশ্নটা লিখে পাঠাও।');
  const rec = new Ctor();
  rec.lang = 'bn-IN';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  const result = new Promise<string>((resolve, reject) => {
    let text = '';
    rec.onresult = (e) => {
      text = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join(' ');
    };
    rec.onerror = (e) =>
      e.error === 'language-not-supported'
        ? reject(new VoiceUnavailableError('এই ফোনে বাংলা কথা শোনার ব্যবস্থা পাওয়া যায়নি। প্রশ্নটা লিখে পাঠাও।'))
        : e.error === 'no-speech' || e.error === 'aborted'
          ? resolve('')
          : reject(new Error(`কথা শোনা যায়নি (${e.error})`));
    rec.onend = () => resolve(text.trim());
  });
  rec.start();
  return { stop: () => rec.stop(), result };
}
