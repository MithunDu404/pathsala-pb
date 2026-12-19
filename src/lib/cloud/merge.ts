import { computeStreak } from '../srs';
import type { LessonWork, QuestionResult, StudyState } from '../../state/schema';
import { shownResult, type GradeResult } from '../ai/graderCore';

export interface PassRecord {
  lesson_id: string;
  stars: number;
  passed_at: string;
}

/** One graded submission as the server keeps it (the examiner's word, or the teacher's). */
export interface SubmissionRecord {
  lesson_id: string;
  created_at: string;
  results: (Omit<GradeResult, 'id'> & { questionId: string; answerText: string; photos: number; acceptedByMentor?: boolean })[];
}

const newer = (a: StudyState, b: StudyState) => (a.updatedAt >= b.updatedAt ? a : b);

/**
 * Joins this device's state with the cloud copy. Lesson completion comes only from the server's passes (the
 * examiner's verdict), so a lesson the admin reopened opens again here too. `submissions` (all of every lesson not
 * passed yet) decide the single questions the same way: a reply that never reached this phone, an answer the teacher
 * accepted, or a result wiped by a reopening.
 */
export function mergeStates(local: StudyState, remote: StudyState | null, passes: PassRecord[], submissions?: SubmissionRecord[]): StudyState {
  const completedLessons = Object.fromEntries(
    passes.map((p) => [p.lesson_id, { completedAt: p.passed_at, stars: Math.min(3, Math.max(1, p.stars)) as 1 | 2 | 3 }]),
  );
  // Each side drops a reopened lesson's old work before joining, so it cannot come back into the new tries.
  const current = (s: StudyState): StudyState => ({
    ...s,
    lessonWork: Object.fromEntries(Object.entries(s.lessonWork).filter(([lessonId, work]) => !(work.passedAt && !completedLessons[lessonId]))),
  });
  const merged = { ...(remote ? mergeTwo(current(local), current(remote)) : current(local)), completedLessons };
  return submissions ? { ...merged, lessonWork: gradedByServer(merged, submissions) } : merged;
}

function gradedByServer(state: StudyState, submissions: SubmissionRecord[]): StudyState['lessonWork'] {
  const byLesson = new Map<string, SubmissionRecord[]>();
  for (const s of [...submissions].sort((a, b) => a.created_at.localeCompare(b.created_at))) byLesson.set(s.lesson_id, [...(byLesson.get(s.lesson_id) ?? []), s]);
  const lessonWork = { ...state.lessonWork };
  for (const id of new Set([...Object.keys(lessonWork), ...byLesson.keys()])) {
    if (state.completedLessons[id]) continue;
    const rows = byLesson.get(id) ?? [];
    const results: Record<string, QuestionResult> = {};
    for (const row of rows) {
      for (const r of row.results) {
        if (results[r.questionId]?.pass) continue;
        results[r.questionId] = { ...shownResult(r), gradedAt: row.created_at, sentText: r.answerText.trim() || undefined, sentPhotos: r.photos || undefined };
      }
    }
    lessonWork[id] = { answers: lessonWork[id]?.answers ?? {}, attempts: rows.length, results };
  }
  return lessonWork;
}

/** Both phones' graded questions count: a pass wins, else the newer grading. */
function mergeWork(recent: LessonWork, older: LessonWork): LessonWork {
  const results = { ...older.results };
  for (const [id, r] of Object.entries(recent.results)) {
    const o = results[id];
    if (!o || (r.pass === o.pass ? r.gradedAt >= o.gradedAt : r.pass)) results[id] = r;
  }
  return { attempts: Math.max(recent.attempts, older.attempts), passedAt: recent.passedAt ?? older.passedAt, answers: { ...older.answers, ...recent.answers }, results };
}

function mergeTwo(a: StudyState, b: StudyState): StudyState {
  const recent = newer(a, b);
  const notes = { ...b.notes };
  for (const [k, n] of Object.entries(a.notes)) if (!notes[k] || n.updatedAt > notes[k].updatedAt) notes[k] = n;
  const lessonWork = { ...b.lessonWork };
  for (const [k, w] of Object.entries(a.lessonWork)) {
    const other = lessonWork[k];
    lessonWork[k] = !other ? w : recent === a ? mergeWork(w, other) : mergeWork(other, w);
  }
  const streak = computeStreak([...a.streak.activeDates, ...b.streak.activeDates]);
  return {
    ...recent,
    updatedAt: recent.updatedAt,
    viewedCards: { ...b.viewedCards, ...a.viewedCards },
    notes,
    lessonWork,
    streak: { ...streak, longestDays: Math.max(streak.longestDays, a.streak.longestDays, b.streak.longestDays) },
  };
}

/** Same content, same text: the database returns object keys in its own order. */
const ordered = (value: unknown): string =>
  JSON.stringify(value, (_key, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => (x < y ? -1 : 1))) : v,
  );

/** True when the two states carry the same study data (ignoring when each was last saved). */
export function sameState(a: StudyState, b: StudyState): boolean {
  const { updatedAt: _a, ...x } = a;
  const { updatedAt: _b, ...y } = b;
  return ordered(x) === ordered(y);
}
