import { useSyncExternalStore } from 'react';
import { computeStreak, formatLocalDate } from '../lib/srs';
import {
  BackupSchema,
  StudyEventSchema,
  StudyStateSchema,
  type Backup,
  type QuestionResult,
  type StudyEvent,
  type StudyState,
} from './schema';
import { mostTries, starsForAttempts } from '../lib/stars';

export const STATE_KEY = 'wbbse8_state_v1';
export const EVENTS_KEY = 'wbbse8_events_v1';
export const SAMPLE_LESSON_ID = 'sci-1-1-l1';

type Snapshot = { state: StudyState; events: StudyEvent[]; loadError?: string; saveError?: string };

export function newId(): string {
  return crypto.randomUUID();
}

export function freshState(now = new Date()): StudyState {
  const iso = now.toISOString();
  return {
    version: 1,
    // Nothing studied yet: older than any cloud copy, so a new phone never overwrites it with empty settings.
    updatedAt: new Date(0).toISOString(),
    completedLessons: {},
    viewedCards: {},
    lessonWork: {},
    bookmarks: [],
    notes: {},
    streak: { currentDays: 0, longestDays: 0, lastActiveDate: '', activeDates: [] },
    assignments: [
      {
        id: newId(),
        subjectId: 'science',
        chapterId: '1-1',
        lessonId: SAMPLE_LESSON_ID,
        noteBn: 'আজ বল ও চাপ অধ্যায়ের প্রথম পাঠটা শেষ করো।',
        dueDate: formatLocalDate(now),
        status: 'pending',
        createdAt: iso,
      },
    ],
    preferences: { voiceSpeed: 1 },
  };
}

function quarantine(key: string, raw: string, reason: string): string {
  const backupKey = `${key}_unreadable_${Date.now()}`;
  try {
    localStorage.setItem(backupKey, raw);
  } catch (err) {
    console.error(`Saved progress in ${key} could not be read (${reason}), and there was no room to keep a copy.`, err);
    return 'আগের সেভ করা অগ্রগতি পড়া যায়নি।';
  }
  localStorage.removeItem(key);
  console.error(`Saved progress in ${key} could not be read (${reason}). The original was kept in ${backupKey}.`);
  return 'আগের সেভ করা অগ্রগতি পড়া যায়নি। তার একটা কপি এই ফোনেই রাখা আছে, হারায়নি। দাদাকে জানাও।';
}

function load(stateKey = STATE_KEY, eventsKey = EVENTS_KEY): Snapshot {
  const errors: string[] = [];
  let state = freshState();
  let events: StudyEvent[] = [];

  const rawState = localStorage.getItem(stateKey);
  if (rawState) {
    try {
      const parsed = StudyStateSchema.safeParse(JSON.parse(rawState));
      if (parsed.success) state = parsed.data;
      else errors.push(quarantine(stateKey, rawState, parsed.error.issues[0]?.message ?? 'schema mismatch'));
    } catch (err) {
      errors.push(quarantine(stateKey, rawState, String(err)));
    }
  }

  const rawEvents = localStorage.getItem(eventsKey);
  if (rawEvents) {
    try {
      const parsed = StudyEventSchema.array().safeParse(JSON.parse(rawEvents));
      if (parsed.success) events = parsed.data;
      else errors.push(quarantine(eventsKey, rawEvents, parsed.error.issues[0]?.message ?? 'schema mismatch'));
    } catch (err) {
      errors.push(quarantine(eventsKey, rawEvents, String(err)));
    }
  }

  return { state, events, loadError: errors.length ? errors.join(' ') : undefined };
}

let snapshot: Snapshot = load();
const listeners = new Set<() => void>();

// A second tab of the app saved something: take it over, or this tab's next save would undo it.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if ((e.key !== STATE_KEY && e.key !== EVENTS_KEY) || e.newValue === null) return;
    snapshot = load();
    listeners.forEach((l) => l());
  });
}

// The event log only grows: writing it again on every keystroke of an answer cost more and more as he studied.
let savedState: StudyState | null = null;
let savedEvents: StudyEvent[] | null = null;

function persist() {
  let saveError: string | undefined;
  try {
    if (snapshot.state !== savedState) {
      localStorage.setItem(STATE_KEY, JSON.stringify(snapshot.state));
      savedState = snapshot.state;
    }
    if (snapshot.events !== savedEvents) {
      localStorage.setItem(EVENTS_KEY, JSON.stringify(snapshot.events));
      savedEvents = snapshot.events;
    }
  } catch (err) {
    console.error('Progress could not be saved on this device.', err);
    saveError = 'ফোনের জায়গা ভরে গেছে, তাই নতুন লেখা সেভ হচ্ছে না। কিছু ছবি বা অ্যাপ মুছে জায়গা করো। তার আগে এই পাতা বন্ধ করো না।';
  }
  if (saveError !== snapshot.saveError) snapshot = { ...snapshot, saveError };
}

const localChangeListeners = new Set<() => void>();

/** Called after the student's own changes (not after changes the cloud sync applies), so sync can push them. */
export function onLocalChange(listener: () => void) {
  localChangeListeners.add(listener);
  return () => localChangeListeners.delete(listener);
}

function commit(next: Partial<Snapshot>, fromSync = false) {
  snapshot = { ...snapshot, ...next };
  persist();
  listeners.forEach((l) => l());
  if (!fromSync) localChangeListeners.forEach((l) => l());
}

/** The child has read the load problem; the copy it mentions stays on the phone. */
export function dismissLoadError() {
  commit({ loadError: undefined }, true);
}

/** Applies what cloud sync merged; does not count as a local change. */
export function applySynced(state: StudyState) {
  commit({ state }, true);
}

/**
 * Another student signed in on this device: the previous one's data is put aside (one copy each) and comes back, with
 * anything not synced yet, when that student signs in again.
 */
export function switchLocalData(fromId: string, toId: string) {
  const keys = (id: string) => [`${STATE_KEY}_of_${id}`, `${EVENTS_KEY}_of_${id}`] as const;
  const [fromState, fromEvents] = keys(fromId);
  localStorage.setItem(fromState, JSON.stringify(snapshot.state));
  localStorage.setItem(fromEvents, JSON.stringify(snapshot.events));
  const [toState, toEvents] = keys(toId);
  const own = localStorage.getItem(toState) !== null;
  commit(own ? load(toState, toEvents) : { state: { ...freshState(), assignments: [] }, events: [], loadError: undefined }, true);
  localStorage.removeItem(toState);
  localStorage.removeItem(toEvents);
}

function updateState(fn: (s: StudyState) => StudyState) {
  const next = fn(snapshot.state);
  commit({ state: { ...next, updatedAt: new Date().toISOString() } });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStore(): Snapshot {
  return useSyncExternalStore(subscribe, () => snapshot);
}

export function getSnapshot(): Snapshot {
  return snapshot;
}

export function markActiveToday(today = formatLocalDate()) {
  if (snapshot.state.streak.activeDates.includes(today)) return;
  updateState((s) => ({ ...s, streak: computeStreak([...s.streak.activeDates, today], today) }));
}

export function markCardViewed(lessonId: string, cardIndex: number, cardId: string) {
  markActiveToday();
  updateState((s) => ({
    ...s,
    lastVisited: { lessonId, cardIndex },
    viewedCards: s.viewedCards[cardId] ? s.viewedCards : { ...s.viewedCards, [cardId]: true },
  }));
}

export function saveAnswer(lessonId: string, questionId: string, text: string) {
  updateState((s) => {
    const work = s.lessonWork[lessonId] ?? { attempts: 0, answers: {}, results: {} };
    return { ...s, lessonWork: { ...s.lessonWork, [lessonId]: { ...work, answers: { ...work.answers, [questionId]: text } } } };
  });
}

/** Stores one graded submission. The lesson is passed only when every question of the assignment has passed. */
export function recordSubmission(args: {
  subjectId: string;
  chapterId: string;
  lessonId: string;
  questionIds: string[];
  results: Record<string, QuestionResult>;
  submitted: { questionId: string; answerText: string; photos: number }[];
  /** In cloud mode the server's verdict (it knows every earlier submission, also from other devices). */
  server?: { passed: boolean; attempts: number; stars?: 1 | 2 | 3 };
}) {
  const now = new Date().toISOString();
  const prev = snapshot.state.lessonWork[args.lessonId] ?? { attempts: 0, answers: {}, results: {} };
  const attempts = args.server?.attempts ?? prev.attempts + 1;
  const results = { ...prev.results, ...args.results };
  const passed = args.server?.passed ?? args.questionIds.every((id) => results[id]?.pass);
  const event: StudyEvent = {
    type: 'assignment_submission',
    id: newId(),
    subjectId: args.subjectId,
    chapterId: args.chapterId,
    lessonId: args.lessonId,
    attemptNumber: attempts,
    passed,
    results: args.submitted.map((s) => ({ ...s, pass: Boolean(args.results[s.questionId]?.pass) })),
    createdAt: now,
  };
  snapshot = { ...snapshot, events: [...snapshot.events, event] };
  markActiveToday();
  updateState((s) => ({
    ...s,
    lessonWork: { ...s.lessonWork, [args.lessonId]: { ...prev, attempts, results, passedAt: passed ? (prev.passedAt ?? now) : prev.passedAt } },
  }));
  if (passed) {
    const sentIn = snapshot.events.flatMap((e) => (e.type === 'assignment_submission' && e.lessonId === args.lessonId ? [e.results.map((r) => r.questionId)] : []));
    completeLesson(args.lessonId, args.server?.stars ?? starsForAttempts(mostTries(args.questionIds, sentIn)));
  }
  return { passed, attempts };
}

function completeLesson(lessonId: string, stars: 1 | 2 | 3) {
  const now = new Date().toISOString();
  updateState((s) => {
    const prev = s.completedLessons[lessonId];
    return {
      ...s,
      completedLessons: { ...s.completedLessons, [lessonId]: { completedAt: now, stars: Math.max(prev?.stars ?? 0, stars) as 1 | 2 | 3 } },
      assignments: s.assignments.map((a) =>
        a.status === 'pending' && a.lessonId === lessonId ? { ...a, status: 'completed' as const, completedAt: now } : a,
      ),
    };
  });
}

export function logSession(args: { subjectId: string; chapterId: string; lessonId: string; startedAt: Date; completed: boolean }) {
  const durationSec = Math.min(14400, Math.max(0, Math.round((Date.now() - args.startedAt.getTime()) / 1000)));
  if (durationSec < 5) return;
  const event: StudyEvent = {
    type: 'study_session',
    id: newId(),
    subjectId: args.subjectId,
    chapterId: args.chapterId,
    lessonId: args.lessonId,
    startedAt: args.startedAt.toISOString(),
    durationSec,
    completed: args.completed,
  };
  commit({ events: [...snapshot.events, event] });
}

export function logDoubt(args: { subjectId: string; chapterId: string; cardId: string; questionText: string; topicSummary: string }) {
  const event: StudyEvent = { type: 'doubt_log', id: newId(), createdAt: new Date().toISOString(), ...args };
  commit({ events: [...snapshot.events, event] });
}

export function toggleBookmark(cardId: string) {
  updateState((s) => ({
    ...s,
    bookmarks: s.bookmarks.includes(cardId) ? s.bookmarks.filter((b) => b !== cardId) : [...s.bookmarks, cardId],
  }));
}

export function setVoiceSpeed(voiceSpeed: StudyState['preferences']['voiceSpeed']) {
  updateState((s) => ({ ...s, preferences: { ...s.preferences, voiceSpeed } }));
}

export function exportBackup(): Backup {
  return { app: 'pathshala-8', exportedAt: new Date().toISOString(), state: snapshot.state, events: snapshot.events };
}

export function importBackup(json: string): void {
  let content: unknown;
  try {
    content = JSON.parse(json);
  } catch (err) {
    console.error('The chosen backup file is not JSON.', err);
    throw new Error('এই ফাইলটা পাঠশালা ৮-এর ব্যাকআপ নয়, বা ফাইলটা নষ্ট হয়ে গেছে।');
  }
  const parsed = BackupSchema.safeParse(content);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    console.error(`The chosen file is not a backup: ${issue?.path.join('.')}: ${issue?.message}`);
    throw new Error('এই ফাইলটা পাঠশালা ৮-এর ব্যাকআপ নয়, বা ফাইলটা নষ্ট হয়ে গেছে।');
  }
  commit({ state: parsed.data.state, events: parsed.data.events, loadError: undefined });
}

export function resetAll() {
  commit({ state: freshState(), events: [], loadError: undefined });
}
