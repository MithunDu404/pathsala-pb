import type { RecallGrade, SrsRecord } from '../state/schema';

export function formatLocalDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const day = String(dt.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function clampEase(ease: number): number {
  return Math.round(Math.min(2.8, Math.max(1.3, ease)) * 1000) / 1000;
}

export function scheduleNextReview(
  prev: Pick<SrsRecord, 'intervalDays' | 'easeFactor' | 'repetitions'> | undefined,
  grade: RecallGrade,
  today: string = formatLocalDate(),
): SrsRecord {
  const base = prev ?? {
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0,
  };

  let repetitions: number;
  let intervalDays: number;
  let easeFactor: number;

  if (grade === 'missed') {
    repetitions = 0;
    intervalDays = 1;
    easeFactor = clampEase(base.easeFactor - 0.2);
  } else if (grade === 'shaky') {
    repetitions = Math.max(1, base.repetitions);
    intervalDays =
      base.intervalDays <= 1
        ? 1
        : Math.max(2, Math.round(base.intervalDays * 1.2));
    easeFactor = clampEase(base.easeFactor - 0.15);
  } else {
    repetitions = base.repetitions + 1;
    easeFactor = clampEase(base.easeFactor + 0.1);
    if (repetitions === 1) {
      intervalDays = 1;
    } else if (repetitions === 2) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(base.intervalDays * easeFactor);
    }
  }

  return {
    dueDate: addDays(today, intervalDays),
    intervalDays,
    easeFactor,
    repetitions,
    lastGrade: grade,
  };
}

export function isCardDue(record: SrsRecord, today: string = formatLocalDate()): boolean {
  return record.dueDate <= today;
}

export function computeStreak(
  activeDates: string[],
  today: string = formatLocalDate(),
): { currentDays: number; longestDays: number; lastActiveDate: string; activeDates: string[] } {
  const unique = Array.from(new Set(activeDates)).sort();
  if (unique.length === 0) {
    return { currentDays: 0, longestDays: 0, lastActiveDate: '', activeDates: [] };
  }

  let longest = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i++) {
    if (addDays(unique[i - 1], 1) === unique[i]) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const last = unique[unique.length - 1];
  const yesterday = addDays(today, -1);
  let current = 0;
  if (last === today || last === yesterday) {
    current = 1;
    for (let i = unique.length - 2; i >= 0; i--) {
      if (addDays(unique[i], 1) === unique[i + 1]) {
        current += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentDays: current,
    longestDays: longest,
    lastActiveDate: last,
    activeDates: unique,
  };
}
