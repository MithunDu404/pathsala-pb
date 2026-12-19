import { expect, it, vi } from 'vitest';

const saved = vi.hoisted(() => {
  const map = new Map<string, string>();
  globalThis.localStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  } as Storage;
  return map;
});

import { mergeStates } from '../src/lib/cloud/merge';
import { freshState, getSnapshot, importBackup, logDoubt, saveAnswer, switchLocalData } from '../src/state/store';

const doubt = (questionText: string) => logDoubt({ subjectId: 'science', chapterId: '1-1', cardId: 'c', questionText, topicSummary: '' });

it('a new phone takes the cloud copy instead of overwriting it with empty settings', () => {
  const cloud = { ...freshState(), updatedAt: '2026-12-01T10:00:00.000Z', preferences: { voiceSpeed: 0.8 as const }, lastVisited: { lessonId: 'sci-1-1-l1', cardIndex: 3 } };
  const merged = mergeStates(freshState(), cloud, []);
  expect(merged.preferences.voiceSpeed).toBe(0.8);
  expect(merged.lastVisited).toEqual(cloud.lastVisited);
});

it('two students on one phone never see each other\'s work, and get their own back', () => {
  saveAnswer('sci-1-1-l1', 'sci-1-1-l1-q1', 'দাদার উত্তর');
  doubt('দাদার প্রশ্ন');
  switchLocalData('dada', 'bon');
  expect(getSnapshot().state.lessonWork).toEqual({});
  expect(getSnapshot().events).toEqual([]);
  doubt('বোনের প্রশ্ন');
  switchLocalData('bon', 'dada');
  expect(getSnapshot().state.lessonWork['sci-1-1-l1'].answers['sci-1-1-l1-q1']).toBe('দাদার উত্তর');
  expect(getSnapshot().events).toHaveLength(1);
  for (let i = 0; i < 5; i++) {
    switchLocalData('dada', 'bon');
    switchLocalData('bon', 'dada');
  }
  expect([...saved.keys()].filter((k) => k.includes('_of_')).sort()).toEqual(['wbbse8_events_v1_of_bon', 'wbbse8_state_v1_of_bon']);
});

it('keeps working and warns when the phone has no room left', () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const setItem = localStorage.setItem;
  localStorage.setItem = () => {
    throw new DOMException('full', 'QuotaExceededError');
  };
  expect(() => saveAnswer('sci-1-1-l1', 'sci-1-1-l1-q2', 'নতুন লেখা')).not.toThrow();
  expect(getSnapshot().saveError).toContain('জায়গা');
  expect(getSnapshot().state.lessonWork['sci-1-1-l1'].answers['sci-1-1-l1-q2']).toBe('নতুন লেখা');
  localStorage.setItem = setItem;
  saveAnswer('sci-1-1-l1', 'sci-1-1-l1-q2', 'আরও লেখা');
  expect(getSnapshot().saveError).toBeUndefined();
});

it('says in Bengali that a chosen file is not a backup, and changes nothing', () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const before = getSnapshot();
  expect(() => importBackup('not json')).toThrow('ব্যাকআপ নয়');
  expect(getSnapshot()).toBe(before);
});
