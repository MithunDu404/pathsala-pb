import { afterEach, expect, it, vi } from 'vitest';
import { FRAME, RATE } from '../src/lib/voice/vad';

let port: { onmessage: ((e: MessageEvent<Float32Array>) => void) | null };

function fakeMic() {
  const node = { connect: () => undefined, disconnect: () => undefined };
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined });
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [] }) } });
  vi.stubGlobal('AudioContext', class {
    state = 'running';
    sampleRate = RATE;
    audioWorklet = { addModule: async () => undefined };
    createMediaStreamSource = () => node;
    close = async () => undefined;
  });
  vi.stubGlobal('AudioWorkletNode', class {
    port = (port = { onmessage: null });
    connect = node.connect;
    disconnect = node.disconnect;
  });
}

const hear = (frames: number, level: number) => {
  for (let i = 0; i < frames; i++) port.onmessage?.({ data: Float32Array.from({ length: FRAME }, (_, j) => (j % 2 ? level : -level)) } as MessageEvent<Float32Array>);
};

afterEach(() => vi.unstubAllGlobals());

it('a cough does not keep the mic open: it goes back to waiting, then closes by itself', async () => {
  fakeMic();
  const { listenOnce, NothingHeardError } = await import('../src/lib/voice/conversation');
  const states: boolean[] = [];
  const l = await listenOnce(() => undefined, (speaking) => states.push(speaking));
  const result = l.audio.catch((err: unknown) => err);
  hear(20, 0.001);
  hear(8, 0.3);
  hear(60, 0.001);
  expect(states).toEqual([true, false]);
  hear(500, 0.001);
  expect(await result).toBeInstanceOf(NothingHeardError);
});

it('the second tap keeps the very start of what he said', async () => {
  fakeMic();
  const { listenOnce } = await import('../src/lib/voice/conversation');
  const l = await listenOnce(() => undefined, () => undefined);
  hear(50, 0.001);
  hear(60, 0.3);
  l.finish();
  const samples = ((await l.audio).size - 44) / 2;
  expect(samples).toBeGreaterThanOrEqual(60 * FRAME);
});
