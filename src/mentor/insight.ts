import { getLessonRef, lessonIdsOf } from '../content/registry';
import type { Task } from '../lib/cloud/tasks';
import type { Submission } from './api';

export function lessonName(lessonId: string): string {
  const ref = getLessonRef(lessonId);
  return ref ? `${ref.subject.titleBn} · ${ref.chapter.titleBn} · Lesson ${ref.index + 1}: ${ref.lesson.titleBn}` : lessonId;
}

/** "Question 2" for `sci-1-1-l1-q2`. */
export function questionLabel(questionId: string): string {
  const n = /-q(\d+)$/.exec(questionId)?.[1];
  return n ? `Question ${n}` : questionId;
}

export interface Stuck {
  lessonId: string;
  /** Questions whose latest answer failed, with how many times each has failed. */
  questions: { id: string; fails: number }[];
}

/** Lessons not passed yet where the latest answer to some question was wrong, hardest first. */
export function stuckLessons(subs: Pick<Submission, 'lesson_id' | 'created_at' | 'results'>[], passed: Set<string>): Stuck[] {
  const byLesson = new Map<string, Map<string, { fails: number; pass: boolean }>>();
  for (const s of [...subs].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (passed.has(s.lesson_id)) continue;
    const questions = byLesson.get(s.lesson_id) ?? new Map<string, { fails: number; pass: boolean }>();
    byLesson.set(s.lesson_id, questions);
    for (const r of s.results) questions.set(r.questionId, { pass: r.pass, fails: (questions.get(r.questionId)?.fails ?? 0) + (r.pass ? 0 : 1) });
  }
  const worst = (s: Stuck) => Math.max(...s.questions.map((q) => q.fails));
  return [...byLesson]
    .map(([lessonId, questions]) => ({
      lessonId,
      questions: [...questions].flatMap(([id, q]) => (q.pass ? [] : [{ id, fails: q.fails }])).sort((a, b) => a.id.localeCompare(b.id)),
    }))
    .filter((s) => s.questions.length > 0)
    .sort((a, b) => worst(b) - worst(a));
}

/** Where each question still waiting for a right answer was last refused: `lesson|question` → submission id. */
export function openRefusals(subs: Pick<Submission, 'id' | 'lesson_id' | 'created_at' | 'results'>[], passed: Set<string>): Map<string, string> {
  const last = new Map<string, string | null>();
  for (const s of [...subs].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (passed.has(s.lesson_id)) continue;
    for (const r of s.results) {
      const key = `${s.lesson_id}|${r.questionId}`;
      if (r.pass) last.set(key, null);
      else if (last.get(key) !== null) last.set(key, s.id);
    }
  }
  return new Map([...last].flatMap(([key, id]) => (id ? [[key, id] as const] : [])));
}

/** Lesson tasks finish only when the examiner passes the lesson, so one already passed could never be finished again. */
export function canReopenTask(task: Pick<Task, 'kind' | 'lesson_id' | 'subject_id' | 'chapter_id'>, passed: Set<string>): boolean {
  if (task.kind === 'lesson') return !passed.has(task.lesson_id ?? '');
  if (task.kind === 'chapter') {
    const lessons = lessonIdsOf(task.subject_id ?? '', task.chapter_id ?? '');
    return !lessons.length || lessons.some((id) => !passed.has(id));
  }
  return true;
}
