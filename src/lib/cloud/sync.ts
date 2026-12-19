import { useSyncExternalStore } from 'react';
import { applySynced, getSnapshot, onLocalChange, switchLocalData } from '../../state/store';
import { StudyStateSchema, type StudyState } from '../../state/schema';
import { postApi } from './api';
import { mergeStates, sameState, type PassRecord, type SubmissionRecord } from './merge';
import { accessToken, getAuth, onAuthChange } from './session';
import { childMessage } from '../childMessage';
import { adoptOldPhotos, movePhotoOwner, setPhotoOwner } from '../photoDrafts';
import { clearTaskCache, refreshTasks } from './tasks';

/*
 * The student's device stays the place he studies (works offline). When signed in and online it:
 * pulls the cloud copy + the examiner's lesson passes, merges, pushes back with a `rev` lock, uploads new study
 * sessions and doubts (idempotent by id), and refreshes his tasks.
 */
const META_KEY = 'wbbse8_sync_v1';

interface Meta {
  userId?: string;
  /** Set once this phone has synced with Neon; before that, its owner id is the old Supabase one. */
  store?: 'neon';
  rev?: number;
  uploaded: string[];
}

export type SyncStatus = { kind: 'idle' | 'syncing' | 'offline'; lastSyncedAt?: string } | { kind: 'error'; message: string; lastSyncedAt?: string };

function readMeta(): Meta {
  const raw = localStorage.getItem(META_KEY);
  if (!raw) return { uploaded: [] };
  try {
    const m = JSON.parse(raw) as Partial<Meta>;
    return { userId: m.userId, store: m.store, rev: m.rev, uploaded: Array.isArray(m.uploaded) ? m.uploaded : [] };
  } catch (err) {
    console.error(`Sync bookkeeping in ${META_KEY} could not be read; starting over (uploads are idempotent).`, err);
    return { uploaded: [] };
  }
}

const writeMeta = (m: Meta) => localStorage.setItem(META_KEY, JSON.stringify(m));

/** Makes this device's data the signed-in student's own, before anything of the previous student is shown or synced. */
let adopted = false;
export async function claimDevice(userId: string): Promise<void> {
  const { userId: owner, store } = readMeta();
  setPhotoOwner(userId);
  if (owner !== userId) {
    if (owner && store === 'neon') switchLocalData(owner, userId);
    // First login after the move from Supabase: the new account is the same student, so the phone keeps his work.
    else if (owner) await movePhotoOwner(owner, userId).catch((err: unknown) => console.error('Saved answer photos could not be moved to the new login.', err));
    if (owner) clearTaskCache();
    writeMeta({ userId, store: 'neon', uploaded: [] });
  }
  if (adopted) return;
  adopted = true;
  await adoptOldPhotos(owner ?? userId).catch((err: unknown) => console.error('Photos from an older version could not be taken over.', err));
}

/** Another student signed in while a sync was waiting for the network: it must not touch the new one's data. */
class StudentChangedError extends Error {}

function mustStillBe(userId: string) {
  const auth = getAuth();
  if (auth.kind !== 'signedIn' || auth.userId !== userId) throw new StudentChangedError('another student signed in');
}

let status: SyncStatus = { kind: 'idle', lastSyncedAt: localStorage.getItem(`${META_KEY}_at`) ?? undefined };
const listeners = new Set<() => void>();
function setStatus(s: SyncStatus) {
  status = s;
  listeners.forEach((l) => l());
}

export const getSyncStatus = (): SyncStatus => status;

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => status,
  );
}

const studentApi = <T>(body: unknown) => postApi<T>('./api/student', body);

async function pushState(state: StudyState, rev: number | undefined): Promise<number | 'conflict'> {
  const r = await studentApi<{ rev?: number; conflict?: true }>({ action: 'push', state, rev });
  if (r.conflict) return 'conflict';
  if (typeof r.rev !== 'number') throw new Error('অগ্রগতি অনলাইনে রাখা গেল না (server sent no rev).');
  return r.rev;
}

interface Pulled {
  progress: { state: unknown; rev: number } | null;
  passes: PassRecord[];
  open: SubmissionRecord[];
}

/** Changes whenever a grading was recorded on this device. */
function gradedMark(): string {
  const { completedLessons, lessonWork } = getSnapshot().state;
  return JSON.stringify([completedLessons, Object.entries(lessonWork).map(([id, w]) => [id, w.attempts])]);
}

async function syncProgress(userId: string, meta: Meta) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const gradedBefore = gradedMark();
    const pulled = await studentApi<Pulled>({ action: 'pull' });
    mustStillBe(userId);
    let remote: StudyState | null = null;
    if (pulled.progress) {
      const parsed = StudyStateSchema.safeParse(pulled.progress.state);
      if (!parsed.success) throw new Error(`ক্লাউডের অগ্রগতি পড়া গেল না (${parsed.error.issues[0]?.path.join('.')}).`);
      remote = parsed.data;
    }
    const local = getSnapshot().state;
    // Something was graded while these were being read: the lists are already old and would undo it.
    if (gradedMark() !== gradedBefore) continue;
    const merged = mergeStates(local, remote, pulled.passes, pulled.open);
    if (!sameState(merged, local)) applySynced(merged);
    if (remote && pulled.progress && sameState(merged, remote)) {
      meta.rev = pulled.progress.rev;
      return;
    }
    const rev = await pushState(merged, pulled.progress?.rev);
    mustStillBe(userId);
    if (rev !== 'conflict') {
      meta.rev = rev;
      return;
    }
  }
  throw new Error('অন্য ফোন থেকে একই সময়ে সেভ হচ্ছে। একটু পরে আবার চেষ্টা হবে।');
}

async function uploadEvents(meta: Meta) {
  const { events } = getSnapshot();
  const done = new Set(meta.uploaded);
  const sessions = events.flatMap((e) =>
    e.type === 'study_session' && !done.has(e.id)
      ? [{ id: e.id, subject_id: e.subjectId, chapter_id: e.chapterId, lesson_id: e.lessonId, started_at: e.startedAt, duration_sec: e.durationSec, completed: e.completed }]
      : [],
  );
  const doubts = events.flatMap((e) =>
    e.type === 'doubt_log' && !done.has(e.id)
      ? [
          {
            id: e.id,
            subject_id: e.subjectId,
            chapter_id: e.chapterId,
            card_id: e.cardId,
            question_text: e.questionText.slice(0, 2000),
            topic_summary: e.topicSummary.slice(0, 300),
            created_at: e.createdAt,
          },
        ]
      : [],
  );
  for (let i = 0; i < Math.max(sessions.length, doubts.length); i += 500) {
    const part = { sessions: sessions.slice(i, i + 500), doubts: doubts.slice(i, i + 500) };
    await studentApi({ action: 'events', ...part });
    [...part.sessions, ...part.doubts].forEach((r) => done.add(r.id));
  }
  const ids = new Set(events.map((e) => e.id));
  meta.uploaded = [...done].filter((id) => ids.has(id));
}

let running: Promise<void> | null = null;
let next: Promise<void> | null = null;

/** One full sync; calls made while one runs share a single follow-up run, and wait for it. */
export function syncNow(): Promise<void> {
  if (running) {
    next ??= running.then(() => {
      next = null;
      return syncNow();
    });
    return next;
  }
  running = run().finally(() => (running = null));
  return running;
}

async function run() {
  const auth = getAuth();
  if (auth.kind !== 'signedIn' || auth.profile.role !== 'student') return;
  if (!navigator.onLine) return setStatus({ kind: 'offline', lastSyncedAt: status.lastSyncedAt });
  setStatus({ kind: 'syncing', lastSyncedAt: status.lastSyncedAt });
  try {
    if (!(await accessToken())) throw new Error('Login-এর মেয়াদ শেষ। আবার Login করো।');
    mustStillBe(auth.userId);
    await claimDevice(auth.userId);
    mustStillBe(auth.userId);
    const meta = readMeta();
    // Independent requests, sent together: each one is a round trip to the server and the database.
    await Promise.all([syncProgress(auth.userId, meta), uploadEvents(meta), refreshTasks(auth.userId)]);
    mustStillBe(auth.userId);
    writeMeta(meta);
    const at = new Date().toISOString();
    localStorage.setItem(`${META_KEY}_at`, at);
    setStatus({ kind: 'idle', lastSyncedAt: at });
  } catch (err) {
    if (err instanceof StudentChangedError) return setStatus({ kind: 'idle' });
    console.error('Cloud sync failed:', err);
    setStatus({ kind: 'error', message: childMessage(err), lastSyncedAt: status.lastSyncedAt });
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;
let startedSync = false;

/** Syncs after sign-in, 4 s after the student's changes, when the app is hidden, when back online and every 5 min. */
export function startSync() {
  if (startedSync) return;
  startedSync = true;
  const soon = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => void syncNow(), ms);
  };
  onLocalChange(() => soon(4000));
  onAuthChange(() => {
    const a = getAuth();
    if (a.kind === 'signedIn' && a.profile.role === 'student') soon(0);
  });
  window.addEventListener('online', () => soon(0));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void syncNow();
    else soon(500);
  });
  setInterval(() => void syncNow(), 5 * 60 * 1000);
  soon(0);
}
