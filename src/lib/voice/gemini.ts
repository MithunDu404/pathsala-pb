import { apiHeaders } from '../ai/keys';
import { RATE } from './vad';
import { failed } from '../childMessage';

/*
 * Google's Live API from the browser. The server mints a one-use token locked to its own setup (the key and the
 * tutor's rules never come here); this opens the WebSocket with it, sends the setup, then 16 kHz PCM as base64.
 * The CSP allows exactly this one address (wss://generativelanguage.googleapis.com, vercel.json).
 */

export interface GeminiTicket {
  token: string;
  url: string;
  setup: Record<string, unknown>;
}

export const TRANSCRIBE_MODEL = 'gemini-transcribe-live-1';
export const LIVE_MODEL = 'gemini-4-live';

export async function geminiTicket(path: 'gemini-token' | 'gemini-live-token', body: unknown): Promise<GeminiTicket> {
  const r = await fetch(`./api/voice/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(await apiHeaders()) },
    body: JSON.stringify(body),
  });
  const json = (await r.json().catch((err: unknown) => {
    console.error(`${path}: the reply was not JSON.`, err);
    return null;
  })) as (GeminiTicket & { error?: { message?: string } }) | null;
  if (!r.ok || !json?.token) throw failed('এখন শুরু করা গেল না। একটু পরে আবার চেষ্টা করো।', json?.error?.message ?? `HTTP ${r.status}`);
  return json;
}

export function openGemini(t: GeminiTicket): WebSocket {
  const ws = new WebSocket(`${t.url}${t.url.includes('?') ? '&' : '?'}access_token=${encodeURIComponent(t.token)}`);
  // Blob frames would need an await to read, and messages read that way can be handled out of order.
  ws.binaryType = 'arraybuffer';
  ws.onopen = () => ws.send(JSON.stringify({ setup: t.setup }));
  return ws;
}

function base64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** 16 kHz float samples as one realtimeInput message (16-bit little-endian PCM). */
export function audioMessage(samples: Float32Array): string {
  const pcm = new DataView(new ArrayBuffer(samples.length * 2));
  for (let i = 0; i < samples.length; i++) pcm.setInt16(i * 2, Math.round(Math.max(-1, Math.min(1, samples[i])) * 0x7fff), true);
  return JSON.stringify({ realtimeInput: { audio: { data: base64(new Uint8Array(pcm.buffer)), mimeType: `audio/pcm;rate=${RATE}` } } });
}

export const AUDIO_END = JSON.stringify({ realtimeInput: { audioStreamEnd: true } });

export function fromBase64(data: string): Uint8Array {
  const s = atob(data);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

interface ModalityCount {
  modality: string;
  tokenCount: number;
}

export interface GeminiUsage {
  promptTokensDetails?: ModalityCount[];
  responseTokensDetails?: ModalityCount[];
}

/** Google's usageMetadata is a running total for the session: the last one is what the session cost. */
export function reportUsage(model: string, usage: GeminiUsage | null) {
  if (!usage) return;
  const counts = (c?: ModalityCount[]) => (c ?? []).filter((x) => typeof x.modality === 'string' && Number.isInteger(x.tokenCount));
  void apiHeaders()
    .then((h) =>
      fetch('./api/voice/gemini-usage', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...h },
        body: JSON.stringify({ model, prompt: counts(usage.promptTokensDetails), response: counts(usage.responseTokensDetails) }),
        keepalive: true,
      }),
    )
    .then((r) => {
      if (!r.ok) console.error(`Gemini usage was not recorded (HTTP ${r.status}).`);
    })
    .catch((err: unknown) => console.error('Gemini usage was not recorded.', err));
}

export interface GeminiMessage {
  setupComplete?: unknown;
  goAway?: unknown;
  usageMetadata?: GeminiUsage;
  sessionResumptionUpdate?: { newHandle?: string; resumable?: boolean };
  serverContent?: {
    interimInputTranscription?: { text?: string };
    inputTranscription?: { text?: string };
    outputTranscription?: { text?: string };
    modelTurn?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] };
    interrupted?: boolean;
    turnComplete?: boolean;
  };
}

/** Google sends text or binary frames (ArrayBuffer, see openGemini); anything that is not JSON is logged and skipped. */
export function readMessage(data: unknown): GeminiMessage | null {
  const text = typeof data === 'string' ? data : new TextDecoder().decode(data as ArrayBuffer);
  try {
    return JSON.parse(text) as GeminiMessage;
  } catch (err) {
    console.error('Gemini sent a message that is not JSON.', err);
    return null;
  }
}

const HEARING_DOWN = 'কথা শোনা এখন চলছে না। প্রশ্নটা লিখে পাঠাও।';
/** After the end of the audio, Google's last words come within this; then what has come is used. */
const LAST_WORDS_MS = 6000;

export interface Hearing {
  /** One 20 ms frame of 16 kHz audio from the microphone. */
  push(frame: Float32Array): void;
  /** The student paused: the words of everything sent. */
  finish(): Promise<string>;
  cancel(): void;
}

/** Gemini Transcribe Live for one spoken question; frames stream in while he talks. */
export async function geminiHear(terms: string[]): Promise<Hearing> {
  const ws = openGemini(await geminiTicket('gemini-token', { terms }));
  let ready = false;
  let closed = false;
  let failure: Error | null = null;
  let waiting: Float32Array[] = [];
  const finals: string[] = [];
  let interim = '';
  let usage: GeminiUsage | null = null;
  let onDone: (() => void) | null = null;
  let wantEnd = false;
  let endSent = false;

  const flush = () => {
    if (!ready || !waiting.length || ws.readyState !== WebSocket.OPEN) return;
    const all = new Float32Array(waiting.reduce((n, f) => n + f.length, 0));
    let at = 0;
    for (const f of waiting) {
      all.set(f, at);
      at += f.length;
    }
    waiting = [];
    ws.send(audioMessage(all));
  };
  const sendEnd = () => {
    if (!ready || endSent || ws.readyState !== WebSocket.OPEN) return;
    flush();
    ws.send(AUDIO_END);
    endSent = true;
  };
  const close = () => {
    if (closed) return;
    closed = true;
    if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) ws.close();
    reportUsage(TRANSCRIBE_MODEL, usage);
  };

  ws.onmessage = (e) => {
    const m = readMessage(e.data);
    if (!m) return;
    if (m.usageMetadata) usage = m.usageMetadata;
    if (m.setupComplete) {
      ready = true;
      flush();
      if (wantEnd) sendEnd();
    }
    const c = m.serverContent;
    if (c?.inputTranscription?.text) {
      finals.push(c.inputTranscription.text.trim());
      interim = '';
    } else if (c?.interimInputTranscription?.text) interim = c.interimInputTranscription.text.trim();
    if (c?.turnComplete) onDone?.();
  };
  ws.onclose = (e) => {
    if (!closed) {
      failure ??= new Error(HEARING_DOWN);
      console.error(`Gemini hearing closed by Google (${e.code} ${e.reason}).`);
    }
    onDone?.();
  };
  ws.onerror = () => console.error('Gemini hearing WebSocket error.');

  return {
    push(frame) {
      if (closed) return;
      waiting.push(frame);
      // About 0.1 s per message.
      if (waiting.length >= 5) flush();
    },
    async finish() {
      if (failure) {
        close();
        throw failure;
      }
      await new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          console.warn('Gemini hearing: no end of turn after the audio ended; using the words that came.');
          resolve();
        }, LAST_WORDS_MS);
        onDone = () => {
          clearTimeout(timer);
          resolve();
        };
        wantEnd = true;
        sendEnd();
      });
      close();
      if (failure && !finals.length) throw failure;
      return [...finals, interim].filter(Boolean).join(' ').trim();
    },
    cancel: close,
  };
}
