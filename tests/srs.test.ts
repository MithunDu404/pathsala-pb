import { describe, expect, it } from 'vitest';
import { addDays, computeStreak, isCardDue, scheduleNextReview } from '../src/lib/srs';

describe('Exact SM-2 Spaced Repetition Scheduler', () => {
  const today = '2026-11-23';

  it('follows exact solid progression: 1d -> 6d -> round(interval * ease)', () => {
    const r1 = scheduleNextReview(undefined, 'solid', today);
    expect(r1.repetitions).toBe(1);
    expect(r1.intervalDays).toBe(1);
    expect(r1.easeFactor).toBe(2.6);
    expect(r1.dueDate).toBe('2026-11-24');

    const r2 = scheduleNextReview(r1, 'solid', r1.dueDate);
    expect(r2.repetitions).toBe(2);
    expect(r2.intervalDays).toBe(6);
    expect(r2.easeFactor).toBe(2.7);
    expect(r2.dueDate).toBe('2026-11-30');

    const r3 = scheduleNextReview(r2, 'solid', r2.dueDate);
    expect(r3.repetitions).toBe(3);
    expect(r3.easeFactor).toBe(2.8);
    expect(r3.intervalDays).toBe(Math.round(6 * 2.8)); // 17
    expect(r3.dueDate).toBe(addDays('2026-11-30', 17));

    // Ease factor stays clamped at 2.8
    const r4 = scheduleNextReview(r3, 'solid', r3.dueDate);
    expect(r4.easeFactor).toBe(2.8);
  });

  it('resets repetitions to 0 and interval to 1d on missed, clamping ease >= 1.3', () => {
    let rec = scheduleNextReview(undefined, 'solid', today);
    rec = scheduleNextReview(rec, 'solid', today);
    expect(rec.intervalDays).toBe(6);

    const missed = scheduleNextReview(rec, 'missed', today);
    expect(missed.repetitions).toBe(0);
    expect(missed.intervalDays).toBe(1);
    expect(missed.easeFactor).toBe(2.5);
    expect(missed.dueDate).toBe('2026-11-24');

    // Repeated misses clamp ease at 1.3
    let low = missed;
    for (let i = 0; i < 10; i++) {
      low = scheduleNextReview(low, 'missed', today);
    }
    expect(low.easeFactor).toBe(1.3);
  });

  it('applies gentle repeat/1.2x growth on shaky', () => {
    const first = scheduleNextReview(undefined, 'shaky', today);
    expect(first.repetitions).toBe(1);
    expect(first.intervalDays).toBe(1);
    expect(first.easeFactor).toBe(2.35);

    const fromSix = scheduleNextReview(
      { intervalDays: 6, easeFactor: 2.5, repetitions: 2 },
      'shaky',
      today,
    );
    expect(fromSix.intervalDays).toBe(7); // max(2, round(6 * 1.2))
    expect(fromSix.easeFactor).toBe(2.35);
  });

  it('accurately determines due status by YYYY-MM-DD comparison', () => {
    const rec = scheduleNextReview(undefined, 'solid', '2026-11-23');
    expect(isCardDue(rec, '2026-11-23')).toBe(false);
    expect(isCardDue(rec, '2026-11-24')).toBe(true);
    expect(isCardDue(rec, '2026-11-26')).toBe(true);
  });

  it('computes active and broken streaks accurately', () => {
    expect(computeStreak(['2026-11-21', '2026-11-22', '2026-11-23'], '2026-11-23')).toEqual({
      currentDays: 3,
      longestDays: 3,
      lastActiveDate: '2026-11-23',
      activeDates: ['2026-11-21', '2026-11-22', '2026-11-23'],
    });

    // Missed 2 days -> currentDays resets to 0 while longestDays stays 3
    expect(computeStreak(['2026-11-21', '2026-11-22', '2026-11-23'], '2026-11-25')).toEqual({
      currentDays: 0,
      longestDays: 3,
      lastActiveDate: '2026-11-23',
      activeDates: ['2026-11-21', '2026-11-22', '2026-11-23'],
    });
  });
});
