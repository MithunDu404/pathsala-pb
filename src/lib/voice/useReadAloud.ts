import { useCallback, useEffect, useRef, useState } from 'react';
import { getSnapshot } from '../../state/store';
import type { Piece } from './speech';
import { primeAudio, speakPieces } from './speaker';
import { childMessage } from '../childMessage';

export type ReadAloudState = { status: 'idle' } | { status: 'playing'; index: number; total: number } | { status: 'error'; message: string };

export function useReadAloud() {
  const [state, setState] = useState<ReadAloudState>({ status: 'idle' });
  const ctrl = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    ctrl.current?.abort();
    ctrl.current = null;
    setState({ status: 'idle' });
  }, []);

  const play = useCallback(async (pieces: Piece[]) => {
    ctrl.current?.abort();
    primeAudio();
    const c = new AbortController();
    ctrl.current = c;
    setState({ status: 'playing', index: 0, total: pieces.length });
    try {
      await speakPieces(pieces, getSnapshot().state.preferences.voiceSpeed, c.signal, (index) => setState({ status: 'playing', index, total: pieces.length }));
      if (!c.signal.aborted) setState({ status: 'idle' });
    } catch (err) {
      if (c.signal.aborted) return;
      console.error('Read aloud failed.', err);
      setState({ status: 'error', message: childMessage(err) });
    }
  }, []);

  useEffect(() => () => ctrl.current?.abort(), []);

  return { state, play, stop };
}
