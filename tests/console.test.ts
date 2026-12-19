import { describe, expect, it } from 'vitest';
import { canReopenTask, questionLabel, stuckLessons } from '../src/mentor/insight';
import { isCents, minutes, toNumber } from '../src/mentor/ui';
import { lessonIdsOf } from '../src/content/registry';

const result = (questionId: string, pass: boolean) => ({ questionId, pass, answerText: '', photos: 0, photoIssueBn: '', readBn: '', goodBn: '', mistakesBn: [], feedbackBn: '' });

describe('teacher and developer pages', () => {
  it('never reads an empty number box as zero', () => {
    expect(toNumber('')).toBeNaN();
    expect(toNumber('  ')).toBeNaN();
    expect(toNumber('0')).toBe(0);
    expect(isCents(0.29)).toBe(true);
    expect(isCents(0.125)).toBe(false);
  });

  it('writes study time without "0 minutes" for a short visit or a full hour', () => {
    expect(minutes(0)).toBe('0 min');
    expect(minutes(20)).toBe('less than 1 min');
    expect(minutes(3600)).toBe('1 h');
    expect(minutes(3700)).toBe('1 h 2 min');
  });

  it('lists only questions whose latest answer is wrong, in lessons not passed yet', () => {
    const subs = [
      { lesson_id: 'b', created_at: '2026-01-03', results: [result('b-q1', true), result('b-q2', false)] },
      { lesson_id: 'b', created_at: '2026-01-02', results: [result('b-q1', false), result('b-q2', false)] },
      { lesson_id: 'a', created_at: '2026-01-01', results: [result('a-q1', false)] },
    ];
    expect(stuckLessons(subs, new Set(['a']))).toEqual([{ lessonId: 'b', questions: [{ id: 'b-q2', fails: 2 }] }]);
    expect(questionLabel('b-q2')).toBe('Question 2');
  });

  it('does not reopen a task the examiner can never finish again', () => {
    const ids = lessonIdsOf('science', '1-1');
    const lesson = { kind: 'lesson' as const, subject_id: 'science', chapter_id: '1-1', lesson_id: ids[0] };
    const chapter = { ...lesson, kind: 'chapter' as const, lesson_id: null };
    expect(canReopenTask(lesson, new Set())).toBe(true);
    expect(canReopenTask(lesson, new Set([ids[0]]))).toBe(false);
    expect(canReopenTask(chapter, new Set([ids[0]]))).toBe(true);
    expect(canReopenTask(chapter, new Set(ids))).toBe(false);
  });
});
