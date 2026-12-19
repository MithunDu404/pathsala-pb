import { neon } from '@neondatabase/serverless';
import { DEEPGRAM_LANGUAGES, HEARING, PROVIDERS, THINKING, VOICE_SPEEDS, type DeepgramLanguage, type Hearing, type Provider, type Thinking, type VoiceSpeed } from './config.js';

export interface Profile {
  id: string;
  role: Role;
  display_name: string;
  username: string | null;
  email: string | null;
  lock_lessons: boolean;
  tutor_enabled: boolean;
  disabled: boolean;
  /** A student's mentor (whose keys pay for him); null for mentors and the admin. */
  mentor_id: string | null;
  created_at: string;
}

/** admin = the owner: a mentor who also manages the other mentors. */
export type Role = 'student' | 'mentor' | 'admin';

/** A mentor (or the admin) as the admin's Mentors page lists him. */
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

/** The Neon Auth user behind a login (schema neon_auth, managed by Neon). */
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string | null;
}

export interface UsageDelta {
  cost?: number;
  tts?: number;
  chat?: number;
  grade?: number;
  stt?: number;
  live?: number;
  decision?: number;
  decisionFailed?: number;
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
  /** Recognises the same answer sent again; absent on old rows. */
  answerHash?: string;
  /** The teacher counted this answer as right; the examiner's own words stay for the record. */
  acceptedByMentor?: boolean;
  /** Keys in answer_photos; fewer than `photos` when saving some failed, absent on old rows. */
  photoPaths?: string[];
}

export interface SubmissionRow {
  user_id: string;
  subject_id: string;
  chapter_id: string;
  lesson_id: string;
  attempt: number;
  lesson_passed: boolean;
  results: StoredResult[];
  model: string;
  cost_usd: number;
}

export interface SavedSubmission {
  id: string;
  attempt: number;
  results: StoredResult[];
}

export interface Submission extends SubmissionRow {
  id: string;
  created_at: string;
}

export interface PassRow {
  user_id: string;
  lesson_id: string;
  subject_id: string;
  chapter_id: string;
  attempts: number;
  stars: 1 | 2 | 3;
}

export interface Pass extends PassRow {
  passed_at: string;
}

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

export interface Task {
  id: string;
  student_id: string;
  kind: 'lesson' | 'chapter' | 'custom';
  subject_id: string | null;
  chapter_id: string | null;
  lesson_id: string | null;
  title_bn: string;
  note_bn: string | null;
  due_date: string | null;
  status: 'pending' | 'done' | 'cancelled';
  done_at: string | null;
  student_note: string | null;
  created_at: string;
  updated_at: string;
}

export type NewTask = Pick<Task, 'student_id' | 'kind' | 'subject_id' | 'chapter_id' | 'lesson_id' | 'title_bn' | 'note_bn' | 'due_date'>;
export type TaskPatch = Partial<Pick<Task, 'title_bn' | 'note_bn' | 'due_date' | 'status' | 'done_at'>>;
export type ProfilePatch = Partial<Pick<Profile, 'display_name' | 'lock_lessons' | 'tutor_enabled' | 'disabled'>>;
export type NewProfile = Pick<Profile, 'id' | 'role' | 'display_name' | 'username' | 'email' | 'mentor_id'>;

export interface SavedProgress {
  state: unknown;
  rev: number;
  updated_at: string;
}

/** Everything the API needs from the database, behind one interface so the rules can be tested without one. */
export interface StoredKeys {
  openrouter_enc: string | null;
  sarvam_enc: string | null;
  deepgram_enc: string | null;
  gemini_enc: string | null;
  photo_check: boolean;
  chat_model: string | null;
  grader_model: string | null;
  chat_provider: Provider;
  grader_provider: Provider;
  gemini_chat_model: string | null;
  gemini_grader_model: string | null;
  grader_thinking: Thinking;
  stt_provider: Hearing;
  voice_speed: VoiceSpeed;
  deepgram_language: DeepgramLanguage;
  talk_enabled: boolean;
  question_help: boolean;
}

/** Real cost of the examiner's gradings, per model. */
export interface GraderCost {
  model: string;
  submissions: number;
  avgUsd: number;
}

export interface Backend {
  authUser(id: string): Promise<AuthUser | null>;
  profile(id: string): Promise<Profile | null>;
  students(mentorId: string): Promise<Profile[]>;
  mentors(): Promise<MentorRow[]>;
  usernameTaken(username: string): Promise<boolean>;
  insertProfile(p: NewProfile): Promise<void>;
  updateProfile(id: string, patch: ProfilePatch): Promise<void>;
  /** Removes the profile and, through the foreign keys, all its data (a mentor's students must be removed first). */
  deleteProfile(id: string): Promise<void>;

  /** mentorId: whose keys paid. */
  usageAdd(userId: string, mentorId: string | null, delta: UsageDelta): Promise<void>;
  usage(sinceDay: string, userIds: string[]): Promise<Usage[]>;

  submissions(userId: string, lessonId: string): Promise<SavedSubmission[]>;
  recentSubmissions(userId: string, limit: number): Promise<Submission[]>;
  openSubmissions(userId: string, exceptLessons: string[], limit: number): Promise<Pick<Submission, 'lesson_id' | 'created_at' | 'results'>[]>;
  submittedSince(since: string, userIds: string[]): Promise<Pick<Submission, 'id' | 'user_id'>[]>;
  insertSubmission(row: SubmissionRow): Promise<void>;
  updateSubmission(id: string, patch: Pick<SubmissionRow, 'results' | 'lesson_passed'>): Promise<void>;
  /** Saves JPEG data URLs as `<folder>-<n>.jpg` and returns the paths of those that were saved, in order. */
  savePhotos(userId: string, lessonId: string, folder: string, images: string[]): Promise<string[]>;
  /** One photo as base64 JPEG, only when it belongs to this user. */
  photo(userId: string, path: string): Promise<string | null>;

  insertPass(row: PassRow): Promise<void>;
  passes(userIds: string[]): Promise<Pass[]>;
  passedLessons(userId: string, lessonIds: string[]): Promise<string[]>;
  clearLesson(userId: string, lessonId: string): Promise<void>;

  progress(userId: string): Promise<SavedProgress | null>;
  lastSaved(userIds: string[]): Promise<{ user_id: string; updated_at: string }[]>;
  /** Saves when the stored rev is still `rev` (undefined: no row yet); otherwise 'conflict'. */
  putProgress(userId: string, state: unknown, rev: number | undefined): Promise<number | 'conflict'>;

  addSessions(rows: StudySession[]): Promise<void>;
  sessionsSince(since: string, userIds: string[]): Promise<StudySession[]>;
  addDoubts(rows: Doubt[]): Promise<void>;
  doubts(userIds: string[], limit: number): Promise<Doubt[]>;

  tasksOf(studentId: string): Promise<Task[]>;
  openTasks(userIds: string[]): Promise<Task[]>;
  addTasks(rows: NewTask[]): Promise<void>;
  /** Task changes touch only tasks of this mentor's students. */
  updateTask(id: string, patch: TaskPatch, mentorId: string): Promise<boolean>;
  setDueDate(ids: string[], due: string, mentorId: string): Promise<void>;
  deleteTask(id: string, mentorId: string): Promise<void>;
  /** A mentor's keys and choices; defaults when he has saved none yet. */
  settings(mentorId: string): Promise<StoredKeys>;
  updateSettings(mentorId: string, patch: Partial<StoredKeys>): Promise<void>;
  graderCosts(mentorId: string): Promise<GraderCost[]>;
  completeTasks(userId: string, target: { lessonId: string } | { subjectId: string; chapterId: string }): Promise<number>;
  /** The student ticks off a free-text task of their own. False when it is not one. */
  completeCustomTask(userId: string, id: string, note: string | null): Promise<boolean>;
}

type Row = Record<string, unknown>;

const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));
const two = (n: number) => String(n).padStart(2, '0');
/** A Postgres `date` arrives as local midnight: read it back in local time, or the day shifts east of UTC. */
const day = (v: unknown) => (v instanceof Date ? `${v.getFullYear()}-${two(v.getMonth() + 1)}-${two(v.getDate())}` : String(v).slice(0, 10));
const isoOrNull = (v: unknown) => (v === null || v === undefined ? null : iso(v));

function toProfile(r: Row): Profile {
  return { ...(r as unknown as Profile), created_at: iso(r.created_at) };
}

function toTask(r: Row): Task {
  return {
    ...(r as unknown as Task),
    due_date: r.due_date === null ? null : day(r.due_date),
    done_at: isoOrNull(r.done_at),
    created_at: iso(r.created_at),
    updated_at: iso(r.updated_at),
  };
}

function toSubmission(r: Row): Submission {
  return { ...(r as unknown as Submission), cost_usd: Number(r.cost_usd), created_at: iso(r.created_at) };
}

const TASK_FIELDS = ['title_bn', 'note_bn', 'due_date', 'status', 'done_at'] as const;
const PROFILE_FIELDS = ['display_name', 'lock_lessons', 'tutor_enabled', 'disabled'] as const;
const SETTING_COLS = ['openrouter_enc', 'sarvam_enc', 'deepgram_enc', 'gemini_enc', 'photo_check', 'chat_model', 'grader_model', 'chat_provider', 'grader_provider', 'gemini_chat_model', 'gemini_grader_model', 'grader_thinking', 'stt_provider', 'voice_speed', 'deepgram_language', 'talk_enabled', 'question_help'] as const;
/** SQL condition: the task's student belongs to the mentor in $2. */
const OF_MENTOR = 'student_id in (select id from profiles where mentor_id = $2)';

export function neonBackend(databaseUrl: string): Backend {
  const sql = neon(databaseUrl);
  const q = (text: string, params: unknown[] = []) => sql.query(text, params) as Promise<Row[]>;

  return {
    async authUser(id) {
      const rows = await q('select id, email, name, role from neon_auth."user" where id = $1', [id]);
      const r = rows[0];
      return r ? { id: String(r.id), email: String(r.email), name: String(r.name ?? ''), role: (r.role as string | null) ?? null } : null;
    },
    async profile(id) {
      const rows = await q('select * from profiles where id = $1', [id]);
      return rows[0] ? toProfile(rows[0]) : null;
    },
    async students(mentorId) {
      return (await q("select * from profiles where role = 'student' and mentor_id = $1 order by created_at", [mentorId])).map(toProfile);
    },
    async mentors() {
      const rows = await q(
        `select m.id, m.role, m.display_name, m.email, m.disabled, m.created_at,
           (select count(*)::int from profiles s where s.mentor_id = m.id) as students,
           (select coalesce(sum(u.cost_usd), 0)::float8 from ai_usage u where u.mentor_id = m.id and u.day >= ist_today() - 30) as cost_30d
         from profiles m where m.role in ('mentor', 'admin') order by m.created_at`,
      );
      return rows.map((r) => ({ ...(r as unknown as MentorRow), created_at: iso(r.created_at), students: Number(r.students), cost_30d: Number(r.cost_30d) }));
    },
    async usernameTaken(username) {
      return (await q('select 1 from profiles where username = $1', [username])).length > 0;
    },
    async insertProfile(p) {
      await q('insert into profiles (id, role, display_name, username, email, mentor_id) values ($1, $2, $3, $4, $5, $6)', [p.id, p.role, p.display_name, p.username, p.email, p.mentor_id]);
    },
    async updateProfile(id, patch) {
      const keys = PROFILE_FIELDS.filter((k) => patch[k] !== undefined);
      if (!keys.length) return;
      await q(`update profiles set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} where id = $1`, [id, ...keys.map((k) => patch[k])]);
    },
    async deleteProfile(id) {
      await q('delete from profiles where id = $1', [id]);
    },

    async usageAdd(userId, mentorId, d) {
      await q(
        `insert into ai_usage as u (user_id, day, cost_usd, tts_chars, chat_requests, grade_requests, stt_requests, live_sessions, decision_requests, decision_failures, mentor_id)
         values ($1, ist_today(), greatest($2::numeric, 0), $3, $4, $5, $6, $7, $8, $9, $10)
         on conflict (user_id, day) do update set
           cost_usd = greatest(u.cost_usd + $2::numeric, 0),
           tts_chars = u.tts_chars + excluded.tts_chars,
           chat_requests = u.chat_requests + excluded.chat_requests,
           grade_requests = u.grade_requests + excluded.grade_requests,
           stt_requests = u.stt_requests + excluded.stt_requests,
           live_sessions = u.live_sessions + excluded.live_sessions,
           decision_requests = u.decision_requests + excluded.decision_requests,
           decision_failures = u.decision_failures + excluded.decision_failures`,
        [userId, d.cost ?? 0, d.tts ?? 0, d.chat ?? 0, d.grade ?? 0, d.stt ?? 0, d.live ?? 0, d.decision ?? 0, d.decisionFailed ?? 0, mentorId],
      );
    },
    async usage(sinceDay, userIds) {
      const rows = await q('select * from ai_usage where day >= $1 and user_id = any($2::uuid[]) order by day desc, user_id', [sinceDay, userIds]);
      return rows.map((r) => ({ ...(r as unknown as Usage), day: day(r.day), cost_usd: Number(r.cost_usd) }));
    },

    async submissions(userId, lessonId) {
      return (await q('select id, attempt, results from assignment_submissions where user_id = $1 and lesson_id = $2 order by attempt, created_at', [userId, lessonId])) as unknown as SavedSubmission[];
    },
    async recentSubmissions(userId, limit) {
      return (await q('select * from assignment_submissions where user_id = $1 order by created_at desc limit $2', [userId, limit])).map(toSubmission);
    },
    async openSubmissions(userId, exceptLessons, limit) {
      const rows = await q(
        'select lesson_id, created_at, results from assignment_submissions where user_id = $1 and not (lesson_id = any($2::text[])) order by created_at desc limit $3',
        [userId, exceptLessons, limit],
      );
      return rows.map((r) => ({ lesson_id: String(r.lesson_id), created_at: iso(r.created_at), results: r.results as StoredResult[] }));
    },
    async submittedSince(since, userIds) {
      return (await q('select id, user_id from assignment_submissions where created_at >= $1 and user_id = any($2::uuid[])', [since, userIds])) as unknown as Pick<Submission, 'id' | 'user_id'>[];
    },
    async insertSubmission(r) {
      await q(
        `insert into assignment_submissions (user_id, subject_id, chapter_id, lesson_id, attempt, lesson_passed, results, model, cost_usd)
         values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9)`,
        [r.user_id, r.subject_id, r.chapter_id, r.lesson_id, r.attempt, r.lesson_passed, JSON.stringify(r.results), r.model, r.cost_usd],
      );
    },
    async updateSubmission(id, patch) {
      await q('update assignment_submissions set results = $2::jsonb, lesson_passed = $3 where id = $1', [id, JSON.stringify(patch.results), patch.lesson_passed]);
    },
    async savePhotos(userId, lessonId, folder, images) {
      const saved = await Promise.allSettled(
        images.map(async (url, i) => {
          const m = /^data:image\/jpeg;base64,(.+)$/.exec(url);
          if (!m) throw new Error('answer photo is not a JPEG data URL');
          const path = `${userId}/${folder}-${i + 1}.jpg`;
          await q("insert into answer_photos (path, user_id, lesson_id, jpeg) values ($1, $2, $3, decode($4, 'base64'))", [path, userId, lessonId, m[1]]);
          return path;
        }),
      );
      return saved.flatMap((s) => {
        if (s.status === 'fulfilled') return [s.value];
        console.error('[api] one answer photo was not saved:', s.reason);
        return [];
      });
    },
    async photo(userId, path) {
      const rows = await q("select encode(jpeg, 'base64') as b64 from answer_photos where path = $1 and user_id = $2", [path, userId]);
      return rows[0] ? String(rows[0].b64).replace(/\s+/g, '') : null;
    },

    async insertPass(r) {
      await q(
        'insert into lesson_passes (user_id, lesson_id, subject_id, chapter_id, attempts, stars) values ($1, $2, $3, $4, $5, $6) on conflict (user_id, lesson_id) do nothing',
        [r.user_id, r.lesson_id, r.subject_id, r.chapter_id, r.attempts, r.stars],
      );
    },
    async passes(userIds) {
      const rows = await q('select * from lesson_passes where user_id = any($1::uuid[]) order by passed_at desc', [userIds]);
      return rows.map((r) => ({ ...(r as unknown as Pass), passed_at: iso(r.passed_at) }));
    },
    async passedLessons(userId, lessonIds) {
      if (!lessonIds.length) return [];
      const rows = await q('select lesson_id from lesson_passes where user_id = $1 and lesson_id = any($2::text[])', [userId, lessonIds]);
      return rows.map((r) => String(r.lesson_id));
    },
    async clearLesson(userId, lessonId) {
      await sql.transaction((tx) => [
        tx.query('delete from answer_photos where user_id = $1 and lesson_id = $2', [userId, lessonId]),
        tx.query('delete from lesson_passes where user_id = $1 and lesson_id = $2', [userId, lessonId]),
        tx.query('delete from assignment_submissions where user_id = $1 and lesson_id = $2', [userId, lessonId]),
      ]);
    },

    async progress(userId) {
      const r = (await q('select state, rev, updated_at from study_progress where user_id = $1', [userId]))[0];
      return r ? { state: r.state, rev: Number(r.rev), updated_at: iso(r.updated_at) } : null;
    },
    async lastSaved(userIds) {
      const rows = await q('select user_id, updated_at from study_progress where user_id = any($1::uuid[])', [userIds]);
      return rows.map((r) => ({ user_id: String(r.user_id), updated_at: iso(r.updated_at) }));
    },
    async putProgress(userId, state, rev) {
      const json = JSON.stringify(state);
      const rows =
        rev === undefined
          ? await q('insert into study_progress (user_id, state, rev) values ($1, $2::jsonb, 1) on conflict (user_id) do nothing returning rev', [userId, json])
          : await q('update study_progress set state = $2::jsonb, rev = rev + 1, updated_at = now() where user_id = $1 and rev = $3 returning rev', [userId, json, rev]);
      return rows[0] ? Number(rows[0].rev) : 'conflict';
    },

    async addSessions(rows) {
      if (!rows.length) return;
      await q(
        `insert into study_sessions (id, user_id, subject_id, chapter_id, lesson_id, started_at, duration_sec, completed)
         select * from jsonb_to_recordset($1::jsonb) as x(id uuid, user_id uuid, subject_id text, chapter_id text, lesson_id text,
           started_at timestamptz, duration_sec integer, completed boolean)
         on conflict (id) do nothing`,
        [JSON.stringify(rows)],
      );
    },
    async sessionsSince(since, userIds) {
      const rows = await q('select * from study_sessions where started_at >= $1 and user_id = any($2::uuid[]) order by started_at desc', [since, userIds]);
      return rows.map((r) => ({ ...(r as unknown as StudySession), started_at: iso(r.started_at) }));
    },
    async addDoubts(rows) {
      if (!rows.length) return;
      await q(
        `insert into doubt_logs (id, user_id, subject_id, chapter_id, card_id, question_text, topic_summary, created_at)
         select * from jsonb_to_recordset($1::jsonb) as x(id uuid, user_id uuid, subject_id text, chapter_id text, card_id text,
           question_text text, topic_summary text, created_at timestamptz)
         on conflict (id) do nothing`,
        [JSON.stringify(rows)],
      );
    },
    async doubts(userIds, limit) {
      const rows = await q('select * from doubt_logs where user_id = any($1::uuid[]) order by created_at desc limit $2', [userIds, limit]);
      return rows.map((r) => ({ ...(r as unknown as Doubt), created_at: iso(r.created_at) }));
    },

    async tasksOf(studentId) {
      return (await q('select * from tasks where student_id = $1 order by created_at desc', [studentId])).map(toTask);
    },
    async openTasks(userIds) {
      return (await q("select * from tasks where status = 'pending' and student_id = any($1::uuid[])", [userIds])).map(toTask);
    },
    async addTasks(rows) {
      if (!rows.length) return;
      await q(
        `insert into tasks (student_id, kind, subject_id, chapter_id, lesson_id, title_bn, note_bn, due_date)
         select * from jsonb_to_recordset($1::jsonb) as x(student_id uuid, kind text, subject_id text, chapter_id text, lesson_id text,
           title_bn text, note_bn text, due_date date)`,
        [JSON.stringify(rows)],
      );
    },
    async updateTask(id, patch, mentorId) {
      const keys = TASK_FIELDS.filter((k) => patch[k] !== undefined);
      if (!keys.length) return true;
      const rows = await q(`update tasks set ${keys.map((k, i) => `${k} = $${i + 3}`).join(', ')} where id = $1 and ${OF_MENTOR} returning id`, [id, mentorId, ...keys.map((k) => patch[k])]);
      return rows.length > 0;
    },
    async setDueDate(ids, due, mentorId) {
      await q(`update tasks set due_date = $3 where id = any($1::uuid[]) and ${OF_MENTOR}`, [ids, mentorId, due]);
    },
    async settings(mentorId) {
      const [r = {}] = await q(`select ${SETTING_COLS.join(', ')} from mentor_settings where mentor_id = $1`, [mentorId]);
      const text = (v: unknown) => (v as string | null) ?? null;
      return { openrouter_enc: text(r.openrouter_enc), sarvam_enc: text(r.sarvam_enc), deepgram_enc: text(r.deepgram_enc), gemini_enc: text(r.gemini_enc), photo_check: r.photo_check === true, chat_model: text(r.chat_model), grader_model: text(r.grader_model),
        chat_provider: PROVIDERS.find((p) => p === r.chat_provider) ?? 'openrouter',
        grader_provider: PROVIDERS.find((p) => p === r.grader_provider) ?? 'openrouter',
        gemini_chat_model: text(r.gemini_chat_model),
        gemini_grader_model: text(r.gemini_grader_model),
        grader_thinking: THINKING.find((t) => t === r.grader_thinking) ?? 'high',
        stt_provider: HEARING.find((h) => h === r.stt_provider) ?? 'sarvam',
        voice_speed: VOICE_SPEEDS.find((v) => Math.abs(v - Number(r.voice_speed)) < 0.01) ?? 1,
        deepgram_language: DEEPGRAM_LANGUAGES.find((l) => l === r.deepgram_language) ?? 'multi',
        talk_enabled: r.talk_enabled !== false,
        question_help: r.question_help !== false,
      };
    },
    async updateSettings(mentorId, patch) {
      const cols = SETTING_COLS.filter((c) => c in patch);
      if (!cols.length) return;
      await q(
        `insert into mentor_settings (mentor_id, ${cols.join(', ')}) values ($1, ${cols.map((_, i) => `$${i + 2}`).join(', ')})
         on conflict (mentor_id) do update set ${cols.map((c) => `${c} = excluded.${c}`).join(', ')}, updated_at = now()`,
        [mentorId, ...cols.map((c) => patch[c] ?? null)],
      );
    },
    async graderCosts(mentorId) {
      const rows = await q(
        'select s.model, count(*)::int as n, avg(s.cost_usd)::float8 as avg from assignment_submissions s join profiles p on p.id = s.user_id where s.cost_usd > 0 and p.mentor_id = $1 group by s.model',
        [mentorId],
      );
      return rows.map((r) => ({ model: r.model as string, submissions: Number(r.n), avgUsd: Number(r.avg) }));
    },
    async deleteTask(id, mentorId) {
      await q(`delete from tasks where id = $1 and ${OF_MENTOR}`, [id, mentorId]);
    },
    async completeTasks(userId, target) {
      const rows =
        'lessonId' in target
          ? await q("update tasks set status = 'done', done_at = now() where student_id = $1 and status = 'pending' and kind = 'lesson' and lesson_id = $2 returning id", [userId, target.lessonId])
          : await q(
              "update tasks set status = 'done', done_at = now() where student_id = $1 and status = 'pending' and kind = 'chapter' and subject_id = $2 and chapter_id = $3 returning id",
              [userId, target.subjectId, target.chapterId],
            );
      return rows.length;
    },
    async completeCustomTask(userId, id, note) {
      const rows = await q(
        "update tasks set status = 'done', done_at = now(), student_note = $3 where id = $1 and student_id = $2 and kind = 'custom' and status = 'pending' returning id",
        [id, userId, note],
      );
      return rows.length > 0;
    },
  };
}
