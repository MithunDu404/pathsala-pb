/** Stars for passing a lesson's assignment: 3 on the first submission, 2 on the second, then 1. */
export function starsForAttempts(attempts: number): 1 | 2 | 3 {
  return attempts <= 1 ? 3 : attempts === 2 ? 2 : 1;
}

/**
 * How many times the most-retried question was sent. Answers may be sent a few at a time, so stars
 * count tries per question, not submissions.
 */
export function mostTries(questionIds: string[], submissions: string[][]): number {
  return Math.max(1, ...questionIds.map((id) => submissions.filter((sent) => sent.includes(id)).length));
}
