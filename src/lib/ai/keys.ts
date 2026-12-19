import { useSyncExternalStore } from 'react';
import { isCloud } from '../cloud/client';
import { accessToken } from '../cloud/session';

/*
 * API keys typed into Settings. Kept apart from study progress so they never land in a backup file and a progress
 * reset does not wipe them. Sent with each request to the local proxy, which prefers them over its own .env keys.
 */
export type SttProvider = 'sarvam' | 'deepgram' | 'gemini';

export interface ApiKeys {
  openrouter: string;
  sarvam: string;
  deepgram: string;
  gemini: string;
  sttProvider: SttProvider;
}

export const KEYS_KEY = 'wbbse8_keys_v1';
const EMPTY: ApiKeys = { openrouter: '', sarvam: '', deepgram: '', gemini: '', sttProvider: 'sarvam' };

function read(): ApiKeys {
  const raw = localStorage.getItem(KEYS_KEY);
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw) as Partial<ApiKeys>;
    return {
      openrouter: typeof v.openrouter === 'string' ? v.openrouter : '',
      sarvam: typeof v.sarvam === 'string' ? v.sarvam : '',
      deepgram: typeof v.deepgram === 'string' ? v.deepgram : '',
      gemini: typeof v.gemini === 'string' ? v.gemini : '',
      sttProvider: v.sttProvider === 'deepgram' || v.sttProvider === 'gemini' ? v.sttProvider : 'sarvam',
    };
  } catch (err) {
    console.error(`Saved API keys in ${KEYS_KEY} could not be read; starting empty.`, err);
    return EMPTY;
  }
}

let current: ApiKeys | null = null;
const listeners = new Set<() => void>();

export function getKeys(): ApiKeys {
  current ??= read();
  return current;
}

export function setKeys(patch: Partial<ApiKeys>) {
  current = { ...getKeys(), ...patch };
  localStorage.setItem(KEYS_KEY, JSON.stringify(current));
  listeners.forEach((l) => l());
}

export function onKeysChange(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useKeys(): ApiKeys {
  return useSyncExternalStore(onKeysChange, getKeys);
}

/** Headers carrying the keys typed into Settings; empty ones are left out so the server's own keys apply. */
export function keyHeaders(): Record<string, string> {
  const k = getKeys();
  const h: Record<string, string> = {};
  if (k.openrouter.trim()) h['x-openrouter-key'] = k.openrouter.trim();
  if (k.sarvam.trim()) h['x-sarvam-key'] = k.sarvam.trim();
  if (k.deepgram.trim()) h['x-deepgram-key'] = k.deepgram.trim();
  if (k.gemini.trim()) h['x-gemini-key'] = k.gemini.trim();
  return h;
}

/** Headers for every /api call: the login token in cloud mode, the Settings keys in local mode. */
export async function apiHeaders(): Promise<Record<string, string>> {
  if (!isCloud()) return keyHeaders();
  const token = await accessToken();
  if (!token) throw new Error('আগে Login করো।');
  return { authorization: `Bearer ${token}` };
}
