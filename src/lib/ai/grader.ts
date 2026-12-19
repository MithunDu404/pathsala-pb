import { apiHeaders } from './keys';
import type { GradeResult } from './graderCore';

export { hasAnswer, MAX_IMAGES_PER_QUESTION, type GradeQuestion, type GradeRequest, type GradeResult } from './graderCore';

/** The hosting refuses uploads over 4.5 MB; keep a margin (must match server/ai.ts MAX_GRADE_BYTES). */
export const MAX_GRADE_BYTES = 4_400_000;

export interface GradeAnswer {
  questionId: string;
  text: string;
  /** JPEG data URLs of handwritten work. */
  images: string[];
}

/** What the server decided about the whole lesson after this submission. */
export interface LessonOutcome {
  passed: boolean;
  attempts: number;
  stars?: 1 | 2 | 3;
  passedQuestionIds: string[];
}

/** The answers left this phone but no reply came back: the examiner may still finish, and the server keeps the result. */
export class ReplyLostError extends Error {}

/** A little longer than the server's own limit for one grading (`GRADER_TIMEOUT_MS`). */
const GRADE_WAIT_MS = 280_000;

/** The server grades with its own copy of the questions and key points; only the answers travel. */
export async function gradeAssignment(lessonId: string, answers: GradeAnswer[]): Promise<{ results: GradeResult[]; lesson: LessonOutcome }> {
  const body = JSON.stringify({ lessonId, answers });
  if (body.length > MAX_GRADE_BYTES) {
    throw new Error(`একবারে এত বড় ছবি পাঠানো যাবে না (${(body.length / 1e6).toFixed(1)} MB)। কয়েকটা ছবি কম দাও।`);
  }
  const headers = { 'content-type': 'application/json', ...(await apiHeaders()) };
  let res: Response;
  let raw: string;
  try {
    res = await fetch('./api/ai/grade', { method: 'POST', headers, body, signal: AbortSignal.timeout(GRADE_WAIT_MS) });
    raw = await res.text();
  } catch (err) {
    console.error('No reply from the examiner.', err);
    throw new ReplyLostError('নেট কেটে গেছে, পরীক্ষকের কথা এসে পৌঁছায়নি। তোমার উত্তর রাখা আছে, নেট ঠিক হলে আবার জমা দাও।');
  }
  let json: { results?: GradeResult[]; lesson?: LessonOutcome; error?: { message?: string } };
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error(
      res.status === 504 ? 'পরীক্ষক এবার অনেক সময় নিল, দেখা শেষ করতে পারেনি। তোমার উত্তর রাখা আছে, একটু পরে আবার জমা দাও।' : `পরীক্ষক সাড়া দেয়নি (${res.status})। তোমার উত্তর রাখা আছে, আবার জমা দাও।`,
    );
  }
  if (!res.ok || !json.results || !json.lesson) throw new Error(json.error?.message ?? `পরীক্ষক সাড়া দেয়নি (${res.status})`);
  return { results: json.results, lesson: json.lesson };
}

/** Splits answers into groups that each fit in one upload, in order; a single answer too big stays alone (and is refused). */
export function splitForUpload(lessonId: string, answers: GradeAnswer[]): GradeAnswer[][] {
  const groups: GradeAnswer[][] = [];
  let size = JSON.stringify({ lessonId, answers: [] }).length;
  let group: GradeAnswer[] = [];
  for (const a of answers) {
    const len = JSON.stringify(a).length + 1;
    if (group.length && size + len > MAX_GRADE_BYTES) {
      groups.push(group);
      group = [];
      size = JSON.stringify({ lessonId, answers: [] }).length;
    }
    group.push(a);
    size += len;
  }
  if (group.length) groups.push(group);
  return groups;
}

/** Shrinks a photo so handwriting stays readable but the upload stays small (about 250 KB). */
export async function photoToDataUrl(file: File, maxEdge = 1400): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('ছবি তৈরি করা গেল না (canvas)।');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.8);
}
