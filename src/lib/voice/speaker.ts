import { apiHeaders } from '../ai/keys';
import { TTS_SAMPLE_RATE } from './config';
import { browserVoice, errorMessage, serverStatus, speakWithBrowser, VoiceUnavailableError, NO_BENGALI_VOICE, type Piece } from './speech';
import { failed } from '../childMessage';

/*
 * Speaks a reply while it is still being written. Sentences are pushed as they arrive; with a Sarvam key each one
 * is fetched as streamed PCM (two sentences ahead of the one playing) and scheduled back to back in one
 * AudioContext, so there is no pause between sentences. Without a key the device's own voice reads them in turn.
 */

const AHEAD = 2;

let shared: AudioContext | null = null;

function audioContext(): AudioContext {
  shared ??= new AudioContext();
  if (shared.state === 'suspended') void shared.resume();
  return shared;
}

/** Call from a tap handler: phones only allow sound from an AudioContext that a tap has started. */
export function primeAudio() {
  audioContext();
}

/** Plays 16-bit 24 kHz PCM chunks back to back in the shared AudioContext, so there is no gap between them. */
export class PcmPlayer {
  private readonly sources = new Set<AudioBufferSourceNode>();
  private nextAt = 0;
  private lead = 0.08;

  play(bytes: Uint8Array) {
    if (bytes.length < 2) return;
    const ctx = audioContext();
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
    const samples = new Float32Array(Math.floor(bytes.length / 2));
    for (let j = 0; j < samples.length; j++) samples[j] = view.getInt16(j * 2, true) / 0x8000;
    const buffer = ctx.createBuffer(1, samples.length, TTS_SAMPLE_RATE);
    buffer.copyToChannel(samples, 0);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    const earliest = ctx.currentTime + this.lead;
    // The sound ran dry before this chunk arrived: start a little further ahead from now on, so it does not stutter.
    if (this.nextAt > 0 && earliest > this.nextAt + this.lead) this.lead = Math.min(0.4, this.lead + 0.08);
    const at = Math.max(this.nextAt, earliest);
    src.start(at);
    this.nextAt = at + buffer.duration;
    this.sources.add(src);
    src.onended = () => this.sources.delete(src);
  }

  /** Silences everything scheduled; later chunks start fresh. */
  stop() {
    for (const s of this.sources) s.stop();
    this.sources.clear();
    this.nextAt = 0;
  }

  async drain(stopped: () => boolean) {
    const ctx = audioContext();
    const silent = () => ctx.state !== 'running';
    while (!stopped() && ctx.currentTime < this.nextAt) {
      // The clock stands still when the phone refuses sound; without this the wait would never end.
      if (silent()) {
        await Promise.race([ctx.resume(), new Promise((resolve) => setTimeout(resolve, 1500))]);
        if (silent() && !stopped()) throw new Error('ফোন এখন শব্দ চালু করতে দিচ্ছে না। “শোনো” টিপে আবার শোনো।');
      }
      await new Promise((resolve) => setTimeout(resolve, Math.min(200, (this.nextAt - ctx.currentTime) * 1000 + 20)));
    }
  }
}

export class Speaker {
  readonly done: Promise<void>;
  private pieces: Piece[] = [];
  private ended = false;
  private stopped = false;
  private playing = 0;
  private useServer: boolean | null = null;
  private wake: (() => void) | null = null;
  private readonly ctrl = new AbortController();
  private readonly requests = new Map<number, Promise<Response>>();
  private readonly out = new PcmPlayer();

  constructor(
    private readonly speed: number,
    private readonly onPiece?: (index: number) => void,
  ) {
    this.done = this.run();
  }

  push(...pieces: Piece[]) {
    if (this.stopped || this.ended) return;
    this.pieces.push(...pieces.filter((p) => /[\p{L}\p{N}]/u.test(p.text)));
    this.prefetch();
    this.wake?.();
  }

  /** No more sentences will come; `done` settles once the last one has played. */
  end() {
    this.ended = true;
    this.wake?.();
  }

  stop() {
    if (this.stopped) return;
    this.stopped = true;
    this.ctrl.abort();
    this.out.stop();
    if (this.useServer === false) speechSynthesis.cancel();
    this.wake?.();
  }

  private async run() {
    try {
      this.useServer = (await serverStatus()).voice;
      this.prefetch();
      for (let i = 0; ; i++) {
        const piece = await this.next(i);
        if (!piece) break;
        this.playing = i;
        this.prefetch();
        this.onPiece?.(i);
        if (this.useServer) await this.stream(i);
        else await this.readWithDevice(piece);
        this.playing = i + 1;
      }
      if (this.useServer) await this.out.drain(() => this.stopped);
    } catch (err) {
      if (this.stopped) return;
      this.stop();
      throw err;
    }
  }

  private async next(i: number): Promise<Piece | null> {
    for (;;) {
      if (this.stopped) return null;
      if (i < this.pieces.length) return this.pieces[i];
      if (this.ended) return null;
      await new Promise<void>((resolve) => (this.wake = resolve));
      this.wake = null;
    }
  }

  private request(i: number): Promise<Response> {
    let r = this.requests.get(i);
    if (!r) {
      const { text, lang } = this.pieces[i];
      r = apiHeaders().then((h) =>
        fetch('./api/voice/tts', {
          method: 'POST',
          headers: { 'content-type': 'application/json', ...h },
          body: JSON.stringify({ text, lang, speed: this.speed }),
          signal: this.ctrl.signal,
        }),
      );
      // Settled again by stream(); this only keeps an early failure of a prefetched sentence from being unhandled.
      r.catch(() => undefined);
      this.requests.set(i, r);
    }
    return r;
  }

  private prefetch() {
    if (!this.useServer || this.stopped) return;
    for (let i = this.playing; i < Math.min(this.pieces.length, this.playing + 1 + AHEAD); i++) this.request(i);
  }

  private async stream(i: number) {
    const r = await this.request(i);
    if (!r.ok || !r.body) throw failed('দিদির গলা এখন শোনানো গেল না।', await errorMessage(r));
    const reader = r.body.getReader();
    let odd: number | null = null;
    for (;;) {
      const { value, done } = await reader.read();
      if (done || this.stopped) break;
      let bytes = value;
      if (odd !== null) {
        bytes = new Uint8Array(value.length + 1);
        bytes[0] = odd;
        bytes.set(value, 1);
        odd = null;
      }
      if (bytes.length % 2) {
        odd = bytes[bytes.length - 1];
        bytes = bytes.subarray(0, bytes.length - 1);
      }
      if (bytes.length) this.out.play(bytes);
    }
    this.requests.delete(i);
  }

  private async readWithDevice(piece: Piece) {
    const voice = await browserVoice(piece.lang);
    if (!voice) throw new VoiceUnavailableError(piece.lang === 'bn-IN' ? NO_BENGALI_VOICE : 'ইংরেজি ভয়েস পাওয়া যায়নি');
    await speakWithBrowser(piece.text, voice, this.speed, this.ctrl.signal);
  }
}

/** Reads a finished text (the "শোনো" button, the voice test in Settings). */
export async function speakPieces(pieces: Piece[], speed: number, signal: AbortSignal, onPiece: (index: number) => void) {
  const speaker = new Speaker(speed, onPiece);
  signal.addEventListener('abort', () => speaker.stop(), { once: true });
  speaker.push(...pieces);
  speaker.end();
  await speaker.done;
}
