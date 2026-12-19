import { apiHeaders, getKeys } from '../ai/keys';
import { DEFAULT_VAD, FRAME, RATE, rms, toWav, Vad } from './vad';
import { failed } from '../childMessage';

/*
 * One spoken question for the doubt tutor: the mic opens on a tap and closes by itself when the student pauses
 * (~0.8 s), or on a second tap, or after 10 s with no speech. The mic is never open while the tutor talks, so its
 * own voice from the phone speaker can't be heard as a question.
 */

const NO_SPEECH_FRAMES = 10 * 50;
const LEAD_FRAMES = 25;

export class NothingHeardError extends Error {
  constructor() {
    super('কিছু শোনা যায়নি। মাইকের কাছে মুখ এনে আবার বলো।');
  }
}

export interface Listen {
  /** Finish now and use what was said so far. */
  finish: () => void;
  /** Throw everything away. */
  cancel: () => void;
  /** The recorded question as a 16 kHz WAV. Rejects with NothingHeardError, or AbortError on cancel. */
  audio: Promise<Blob>;
}

export interface Mic {
  close(): void;
}

/**
 * Opens the microphone (echo cancellation on) and hands over 20 ms frames of 16 kHz audio. The resampling runs on the
 * page; the worklet is a static file in public/ (the CSP allows no blob: worklets).
 */
export async function openMic(onFrame: (frame: Float32Array) => void): Promise<Mic> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('এই ব্রাউজারে মাইক্রোফোন চালু করা যাচ্ছে না।');
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
  });
  const ctx = new AudioContext();
  let source: MediaStreamAudioSourceNode | null = null;
  let tap: AudioWorkletNode | null = null;
  let closed = false;

  const close = () => {
    if (closed) return;
    closed = true;
    if (tap) tap.port.onmessage = null;
    source?.disconnect();
    tap?.disconnect();
    stream.getTracks().forEach((t) => t.stop());
    if (ctx.state !== 'closed') void ctx.close();
  };

  try {
    if (ctx.state === 'suspended') await ctx.resume();
    await ctx.audioWorklet.addModule('./worklets/tap.js');
    source = ctx.createMediaStreamSource(stream);
    tap = new AudioWorkletNode(ctx, 'pathshala-tap');
    source.connect(tap);
  } catch (err) {
    close();
    throw err;
  }

  const step = ctx.sampleRate / RATE;
  let carry: number[] = [];
  let pos = 0;
  tap.port.onmessage = (e: MessageEvent<Float32Array>) => {
    if (closed) return;
    const input = e.data;
    while (pos < input.length) {
      carry.push(input[Math.floor(pos)]);
      pos += step;
    }
    pos -= input.length;
    while (carry.length >= FRAME && !closed) {
      const frame = Float32Array.from(carry.slice(0, FRAME));
      carry = carry.slice(FRAME);
      onFrame(frame);
    }
  };
  return { close };
}

/** `onFrame` gets every 20 ms, 16 kHz frame as it is heard (Gemini hearing streams them while he talks). */
export async function listenOnce(onLevel: (level: number) => void, onSpeech: (speaking: boolean) => void, onFrame?: (frame: Float32Array) => void): Promise<Listen> {
  const vad = new Vad({ ...DEFAULT_VAD, endFrames: 40 });
  const heard: Float32Array[] = [];
  let speaking = false;
  let silentFrames = 0;
  let done = false;
  let settle!: { resolve: (b: Blob) => void; reject: (e: Error) => void };
  const audio = new Promise<Blob>((resolve, reject) => (settle = { resolve, reject }));
  let mic: Mic | null = null;

  const end = (result: Blob | Error) => {
    if (done) return;
    done = true;
    mic?.close();
    onLevel(0);
    if (result instanceof Blob) settle.resolve(result);
    else settle.reject(result);
  };

  mic = await openMic((frame) => {
    if (done) return;
    onLevel(Math.min(1, rms(frame) * 8));
    const event = vad.push(frame);
    // Always keeps the last moment, so the first sound of a sentence is not lost when the second tap ends it.
    heard.push(frame);
    onFrame?.(frame);
    if (event?.type === 'start') {
      speaking = true;
      heard.splice(0, heard.length - LEAD_FRAMES);
      onSpeech(true);
    }
    if (event?.type === 'drop') {
      speaking = false;
      onSpeech(false);
    }
    if (!speaking) {
      if (heard.length > LEAD_FRAMES) heard.shift();
      if (++silentFrames >= NO_SPEECH_FRAMES) end(new NothingHeardError());
    }
    if (event?.type === 'end') end(toWav(event.audio));
  });
  if (done) mic.close();

  return {
    finish: () => {
      if (!speaking || heard.length < DEFAULT_VAD.minSpeechFrames) return end(new NothingHeardError());
      const all = new Float32Array(heard.length * FRAME);
      heard.forEach((f, i) => all.set(f, i * FRAME));
      end(toWav(all));
    },
    cancel: () => end(new DOMException('cancelled', 'AbortError')),
    audio,
  };
}

export async function transcribe(wav: Blob, signal?: AbortSignal): Promise<string> {
  const r = await fetch('./api/voice/stt', {
    method: 'POST',
    headers: { 'content-type': 'audio/wav', 'x-stt-provider': getKeys().sttProvider, ...(await apiHeaders()) },
    body: wav,
    signal,
  });
  const json = (await r.json().catch(() => null)) as { transcript?: string; error?: { message?: string } } | null;
  if (!r.ok) throw failed('তোমার কথা বোঝা গেল না। আবার বলো, বা লিখে দাও।', json?.error?.message ?? `HTTP ${r.status}`);
  return (json?.transcript ?? '').trim();
}
