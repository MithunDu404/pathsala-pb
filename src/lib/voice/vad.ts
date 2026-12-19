/*
 * Finds where the student starts and stops talking in a stream of 20 ms, 16 kHz frames, by loudness against a
 * running estimate of the room's noise. Pure logic (no browser APIs) so it can be unit-tested.
 */
export const RATE = 16000;
export const FRAME = 320;

export interface VadOptions {
  /** Speech frames in a row needed to start a turn. */
  startFrames: number;
  /** Quiet frames in a row that end a turn (≈ 0.9 s). */
  endFrames: number;
  /** Turns shorter than this many speech frames are dropped (coughs, clicks). */
  minSpeechFrames: number;
  /** Audio kept from before the start, so the first syllable is not cut. */
  preRollFrames: number;
  /** A turn is cut here even without a pause. */
  maxFrames: number;
}

export const DEFAULT_VAD: VadOptions = { startFrames: 4, endFrames: 45, minSpeechFrames: 15, preRollFrames: 15, maxFrames: 30 * 50 };

export type VadEvent = { type: 'start' } | { type: 'end'; audio: Float32Array } | { type: 'drop' };

export function rms(frame: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
  return Math.sqrt(sum / frame.length);
}

export class Vad {
  private floor = 0.004;
  private loudRun = 0;
  private quietRun = 0;
  private speechFrames = 0;
  private inTurn = false;
  private pre: Float32Array[] = [];
  private turn: Float32Array[] = [];
  /** Raised while the tutor is speaking, so its own voice leaking into the mic does not count as the student. */
  strict = false;

  constructor(private opts: VadOptions = DEFAULT_VAD) {}

  private threshold() {
    return Math.max(this.strict ? 0.03 : 0.012, this.floor * (this.strict ? 5 : 3));
  }

  push(frame: Float32Array): VadEvent | null {
    const level = rms(frame);
    const loud = level > this.threshold();
    if (!loud && !this.inTurn) this.floor = this.floor * 0.95 + level * 0.05;

    if (!this.inTurn) {
      this.pre.push(frame);
      if (this.pre.length > this.opts.preRollFrames) this.pre.shift();
      this.loudRun = loud ? this.loudRun + 1 : 0;
      if (this.loudRun >= this.opts.startFrames) {
        this.inTurn = true;
        this.turn = [...this.pre];
        this.pre = [];
        this.speechFrames = this.loudRun;
        this.quietRun = 0;
        return { type: 'start' };
      }
      return null;
    }

    this.turn.push(frame);
    if (loud) {
      this.speechFrames += 1;
      this.quietRun = 0;
    } else this.quietRun += 1;

    if (this.quietRun >= this.opts.endFrames || this.turn.length >= this.opts.maxFrames) {
      const enough = this.speechFrames >= this.opts.minSpeechFrames;
      const frames = this.turn;
      this.reset();
      if (!enough) return { type: 'drop' };
      const audio = new Float32Array(frames.length * FRAME);
      frames.forEach((f, i) => audio.set(f, i * FRAME));
      return { type: 'end', audio };
    }
    return null;
  }

  reset() {
    this.inTurn = false;
    this.turn = [];
    this.pre = [];
    this.loudRun = 0;
    this.quietRun = 0;
    this.speechFrames = 0;
  }
}

export function toWav(samples: Float32Array, rate = RATE): Blob {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i])) * 0x7fff, true);
  return new Blob([buf], { type: 'audio/wav' });
}
