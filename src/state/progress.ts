import { allLessonIds, getLessonRef, lessonIdsOf } from '../content/registry';
export { starsForAttempts } from '../lib/stars';
import type { Assignment, LessonWork, StudyState } from './schema';
import { getAuth } from '../lib/cloud/session';

export function nextLessonId(state: StudyState): string | undefined {
  const last = getLessonRef(state.lastVisited?.lessonId);
  if (last && !state.completedLessons[last.lesson.id] && isLessonUnlocked(state, last.lesson.id)) return last.lesson.id;
  return allLessonIds().find((id) => !state.completedLessons[id] && isLessonUnlocked(state, id));
}

/** Off while the demo chapters are reviewed (user decision 2026-12-08); turn on before building the other chapters. */
export const LOCK_LESSONS = false;

/** Signed in: the mentor's setting for this student. Local dev mode: LOCK_LESSONS. */
export function lessonLockOn(): boolean {
  const auth = getAuth();
  return auth.kind === 'signedIn' ? auth.profile.lock_lessons : LOCK_LESSONS;
}

/** The admin can switch the tutor off for a student. */
export function tutorAllowed(): boolean {
  const auth = getAuth();
  return auth.kind === 'signedIn' ? auth.profile.tutor_enabled : true;
}

/** Lessons open strictly in order within a subject: each one needs the previous lesson's assignment passed. */
export function isLessonUnlocked(state: StudyState, lessonId: string, lock = lessonLockOn()): boolean {
  const ref = getLessonRef(lessonId);
  if (!ref) return false;
  if (!lock || state.completedLessons[lessonId]) return true;
  const ids = lessonIdsOf(ref.subject.id);
  const i = ids.indexOf(lessonId);
  return i <= 0 || Boolean(state.completedLessons[ids[i - 1]]);
}

export function blockingLessonId(state: StudyState, lessonId: string): string | undefined {
  const ref = getLessonRef(lessonId);
  if (!ref) return undefined;
  const ids = lessonIdsOf(ref.subject.id);
  return ids.slice(0, ids.indexOf(lessonId)).find((id) => !state.completedLessons[id]);
}

export function pendingAssignment(state: StudyState): Assignment | undefined {
  return state.assignments
    .filter((a) => a.status === 'pending' && !(a.lessonId && state.completedLessons[a.lessonId]))
    .sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'))[0];
}

export function chapterProgress(state: StudyState, subjectId: string, chapterId: string) {
  const ids = lessonIdsOf(subjectId, chapterId);
  const done = ids.filter((id) => state.completedLessons[id]).length;
  return { done, total: ids.length, ratio: ids.length ? done / ids.length : 0 };
}

export function subjectProgress(state: StudyState, subjectId: string) {
  const ids = lessonIdsOf(subjectId);
  const done = ids.filter((id) => state.completedLessons[id]).length;
  return { done, total: ids.length, ratio: ids.length ? done / ids.length : 0 };
}

/** Answers may be sent a few at a time, so "submitted but not passed" need not mean a mistake. */
export const hasMistakes = (work: LessonWork | undefined): boolean => Object.values(work?.results ?? {}).some((r) => !r.pass);

export function totalStars(state: StudyState): number {
  return Object.values(state.completedLessons).reduce((sum, l) => sum + l.stars, 0);
}

