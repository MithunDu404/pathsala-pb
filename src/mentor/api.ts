import { postApi } from '../lib/cloud/api';
import type { Profile } from '../lib/cloud/session';
import { istToday, type Task } from '../lib/cloud/tasks';
import { StudyStateSchema, type StudyState } from '../state/schema';
import type { GraderCost, ModelInfo, ModelRole } from './models';
import type { DeepgramLanguage, Hearing, Provider, Thinking, VoiceSpeed } from '../../server/config';

export interface Switches {
  talk: boolean;
  questionHelp: boolean;
}

/* Everything goes through /api/mentor; the server checks that the caller is the admin. */

export interface StudySession {
  id: string;
  user_id: string;
  subject_id: string;
  chapter_id: string;
  lesson_id: string;
  started_at: string;
  duration_sec: number;
  completed: boolean;
}

export interface Pass {
  user_id: string;
  lesson_id: string;
  subject_id: string;
  chapter_id: string;
  attempts: number;
  stars: number;
  passed_at: string;
}

export interface StoredResult {
  questionId: string;
  pass: boolean;
  answerText: string;
  photos: number;
  photoIssueBn: string;
  readBn: string;
  goodBn: string;
  mistakesBn: string[];
  feedbackBn: string;
  acceptedByMentor?: boolean;
  /** Absent on submissions from before photos were kept. */
  photoPaths?: string[];
}

export interface Submission {
  id: string;
  user_id: string;
  subject_id: string;
  chapter_id: string;
  lesson_id: string;
  attempt: number;
  lesson_passed: boolean;
  results: StoredResult[];
  model: string;
  cost_usd: number;
  created_at: string;
}

export interface Doubt {
  id: string;
  user_id: string;
  subject_id: string;
  chapter_id: string;
  card_id: string;
  question_text: string;
  topic_summary: string;
  created_at: string;
}

export interface Usage {
  user_id: string;
  day: string;
  cost_usd: number;
  tts_chars: number;
  chat_requests: number;
  grade_requests: number;
  stt_requests: number;
  live_sessions: number;
  decision_requests: number;
  decision_failures: number;
}

export interface Progress {
  user_id: string;
  state: StudyState | null;
  updated_at: string;
}

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

type MentorAction =
  | { action: 'createStudent'; displayName: string; username: string; password: string }
  | { action: 'updateStudent'; id: string; displayName?: string; lockLessons?: boolean; tutorEnabled?: boolean }
  | { action: 'setPassword'; id: string; password: string }
  | { action: 'setDisabled'; id: string; disabled: boolean }
  | { action: 'deleteStudent'; id: string; confirmUsername: string }
  | { action: 'reopenLesson'; id: string; lessonId: string }
  | { action: 'acceptAnswer'; id: string; lessonId: string; questionId: string }
  | { action: 'setKeys'; openrouter?: string | null; sarvam?: string | null; deepgram?: string | null; gemini?: string | null }
  | { action: 'setPhotoCheck'; on: boolean }
  | { action: 'setModels'; provider: Provider; chat?: string | null; grader?: string | null }
  | { action: 'setProvider'; chat?: Provider; grader?: Provider }
  | { action: 'setThinking'; grader: Thinking }
  | { action: 'setVoice'; hearing?: Hearing; speed?: VoiceSpeed; deepgramLanguage?: DeepgramLanguage }
  | { action: 'setSwitches'; talk?: boolean; questionHelp?: boolean }
  | { action: 'setMentorDisabled'; id: string; disabled: boolean }
  | { action: 'deleteMentor'; id: string; confirmEmail: string };

export function mentorAction<T = { ok: true }>(body: MentorAction): Promise<T> {
  return postApi<T>('./api/mentor', body);
}

const read = <T>(body: Record<string, unknown>) => postApi<T>('./api/mentor', body);

export type KeyName = 'openrouter' | 'sarvam' | 'deepgram' | 'gemini';
export interface KeyStatus {
  source: 'page' | 'server' | 'none' | 'unreadable';
  tail: string;
}
export interface ChosenModel {
  id: string;
  default: string;
}
/** A role's provider, and the model chosen at each provider (kept when switching back). */
export interface RoleModels {
  provider: Provider;
  openrouter: ChosenModel;
  gemini: ChosenModel;
}
export const serverKeys = () =>
  read<{ keys: Record<KeyName, KeyStatus>; photoCheck: boolean; models: Record<ModelRole, RoleModels>; thinking: { grader: Thinking }; voice: { hearing: Hearing; speed: VoiceSpeed; deepgramLanguage: DeepgramLanguage }; switches: Switches }>({ action: 'keys' });
export type ServerKeys = Awaited<ReturnType<typeof serverKeys>>;
export const modelList = (provider: Provider, refresh = false) => read<{ models: ModelInfo[]; graderCosts: GraderCost[] }>({ action: 'models', provider, refresh });

export function checkServerKeys(): Promise<Record<string, { ok: boolean; message: string }>> {
  return postApi('./api/check', {});
}

export const listStudents = () => read<Profile[]>({ action: 'students' });

/** A mentor (or the admin), for the admin's Mentors page. */
export interface MentorRow {
  id: string;
  role: 'mentor' | 'admin';
  display_name: string;
  email: string | null;
  disabled: boolean;
  created_at: string;
  students: number;
  cost_30d: number;
}
export const listMentors = () => read<MentorRow[]>({ action: 'mentors' });

export const getStudent = (id: string) => read<Profile | null>({ action: 'student', id });

export const sessionsSince = (days: number, studentIds: string[]) => read<StudySession[]>({ action: 'sessions', since: daysAgo(days), ids: studentIds });

export const passes = (studentIds: string[]) => read<Pass[]>({ action: 'passes', ids: studentIds });

/** Who sent work today (India time), without the answers themselves. */
export const submittedToday = (studentIds: string[]) =>
  read<Pick<Submission, 'id' | 'user_id'>[]>({ action: 'submittedSince', since: `${istToday()}T00:00:00+05:30`, ids: studentIds });

export const submissions = (studentId: string, limit = 60) => read<Submission[]>({ action: 'submissions', id: studentId, limit });

/** A blob: URL of one answer photo (the CSP allows blob: images). Revoke it when done. */
export async function answerPhoto(studentId: string, path: string): Promise<string> {
  const { jpeg } = await read<{ jpeg: string }>({ action: 'photo', id: studentId, path });
  const bytes = Uint8Array.from(atob(jpeg), (c) => c.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
}

export const doubts = (studentId?: string, limit = 150) => read<Doubt[]>({ action: 'doubts', id: studentId ?? null, limit });

export const usage = (days: number, studentIds: string[]) => read<Usage[]>({ action: 'usage', sinceDay: daysAgo(days).slice(0, 10), ids: studentIds });

export async function progress(studentId: string): Promise<Progress | null> {
  const r = await read<{ user_id: string; state: unknown; updated_at: string } | null>({ action: 'progress', id: studentId });
  if (!r) return null;
  const parsed = StudyStateSchema.safeParse(r.state);
  if (!parsed.success) console.error(`study_progress of ${r.user_id} does not match the app's schema`, parsed.error.issues[0]);
  return { user_id: r.user_id, state: parsed.success ? parsed.data : null, updated_at: r.updated_at };
}

/** When each student's app last saved, without loading everyone's whole progress. */
export const lastSaved = (studentIds: string[]) => read<Pick<Progress, 'user_id' | 'updated_at'>[]>({ action: 'lastSaved', ids: studentIds });

export const tasks = (studentId: string) => read<Task[]>({ action: 'tasks', id: studentId });

/** Open (pending) tasks of these students, for spotting duplicates before giving new ones. */
export const openTasks = (studentIds: string[]) => read<Task[]>({ action: 'openTasks', ids: studentIds });

export type NewTask = Pick<Task, 'student_id' | 'kind' | 'subject_id' | 'chapter_id' | 'lesson_id' | 'title_bn' | 'note_bn' | 'due_date'>;

export async function addTasks(rows: NewTask[]): Promise<void> {
  await read({ action: 'addTasks', rows });
}

export async function updateTask(id: string, patch: Partial<Pick<Task, 'title_bn' | 'note_bn' | 'due_date' | 'status' | 'done_at'>>): Promise<void> {
  await read({ action: 'updateTask', id, patch });
}

/** One new due date for several tasks: all change together or none. */
export async function setDueDate(ids: string[], due: string): Promise<void> {
  await read({ action: 'setDueDate', ids, due });
}

export async function deleteTask(id: string): Promise<void> {
  await read({ action: 'deleteTask', id });
}

const WORDS = [
  'aam', 'jam', 'kola', 'nodi', 'pakhi', 'phul', 'boi', 'megh', 'tara', 'chand', 'gach', 'dhan', 'mach', 'ghor', 'alo', 'rong',
  'bagh', 'hati', 'ghora', 'nouka', 'pahar', 'bon', 'jol', 'mati', 'brishti', 'rod', 'hawa', 'surjo', 'pata', 'kolom', 'khata', 'ghori',
  'chabi', 'janla', 'dorja', 'chhata', 'bati', 'thala', 'gaan', 'chhobi', 'deyal', 'rasta', 'math', 'pukur', 'shapla', 'shalik', 'koyel', 'tia',
  'moyna', 'beral', 'kukur', 'goru', 'chhagol', 'hans', 'machh', 'dim', 'doi', 'mishti', 'aloo', 'lebu', 'kathal', 'narkel', 'tal', 'bel',
] as const;

/** An easy-to-type password: four simple words and two digits (about 31 bits; Neon Auth rate-limits guessing). */
export function generatePassword(): string {
  const r = new Uint32Array(5);
  crypto.getRandomValues(r);
  const words = Array.from(r.slice(0, 4), (n) => WORDS[n % WORDS.length]);
  return `${words.join('-')}-${String(r[4] % 90 + 10)}`;
}
