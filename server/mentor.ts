import { z } from 'zod';
import { loginEmail } from '../src/lib/cloud/studentLogin.js';
import { forgetAccounts, requireAdmin, requireMentor } from './auth.js';
import { outcomeOf, recordPass, type Ctx } from './ai.js';
import type { Backend, Profile, ProfilePatch } from './backend.js';
import { DEEPGRAM_LANGUAGES, GEMINI_DEFAULT_MODEL, HEARING, PROVIDERS, THINKING, USERNAME, VOICE_SPEEDS, type Provider } from './config.js';
import { HttpError, readJson, send } from './http.js';
import { adminCall } from './neonAuth.js';
import { CHAT_MODEL, DEFAULT_GRADER_MODEL } from '../src/lib/voice/config.js';
import { MODEL_ID, openRouterModels, type ModelInfo } from './models.js';
import { GEMINI_ID, geminiModels } from './geminiText.js';
import { encryptKey, forgetSettings, KEY_NAMES, liveSettings } from './settings.js';
import { RUBRICS } from './generated/rubrics.js';

export const Id = z.string().uuid();
const Ids = z.array(Id).max(200);
export const Password = z
  .string()
  .min(10, 'Password needs at least 10 characters.')
  .max(72)
  .refine((p) => /[a-zA-Z]/.test(p) && /[0-9]/.test(p), 'Use both letters and digits in the password.');
const ApiKey = z.string().trim().min(10, 'That key looks too short.').max(400).regex(/^[!-~]*$/, 'A key has no spaces or special characters.');
const ModelId = z.string().trim().max(120).refine((id) => MODEL_ID.test(id) || GEMINI_ID.test(id), 'Not a model id, such as google/gemini-4-hydrogen or gemini-4-hydrogen.');
const ProviderName = z.enum(PROVIDERS);
const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const When = z.string().datetime({ offset: true });
const TaskKind = z.enum(['lesson', 'chapter', 'custom']);
const NewTask = z.object({
  student_id: Id,
  kind: TaskKind,
  subject_id: z.string().max(32).nullable(),
  chapter_id: z.string().max(32).nullable(),
  lesson_id: z.string().max(64).nullable(),
  title_bn: z.string().trim().min(1).max(120),
  note_bn: z.string().max(1000).nullable(),
  due_date: Day.nullable(),
});

const Action = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('createStudent'),
    displayName: z.string().trim().min(1).max(60),
    username: z.string().trim().toLowerCase().regex(USERNAME, 'Username: 3–24 small English letters, digits or _'),
    password: Password,
  }),
  z.object({
    action: z.literal('updateStudent'),
    id: Id,
    displayName: z.string().trim().min(1).max(60).optional(),
    lockLessons: z.boolean().optional(),
    tutorEnabled: z.boolean().optional(),
  }),
  z.object({ action: z.literal('setPassword'), id: Id, password: Password }),
  z.object({ action: z.literal('setDisabled'), id: Id, disabled: z.boolean() }),
  z.object({ action: z.literal('deleteStudent'), id: Id, confirmUsername: z.string() }),
  z.object({ action: z.literal('reopenLesson'), id: Id, lessonId: z.string().max(64) }),
  z.object({ action: z.literal('acceptAnswer'), id: Id, lessonId: z.string().max(64), questionId: z.string().max(80) }),

  z.object({ action: z.literal('keys') }),
  z.object({ action: z.literal('setPhotoCheck'), on: z.boolean() }),
  z.object({ action: z.literal('models'), refresh: z.boolean().optional(), provider: ProviderName.default('openrouter') }),
  z.object({ action: z.literal('setThinking'), grader: z.enum(THINKING) }),
  z.object({ action: z.literal('setSwitches'), talk: z.boolean().optional(), questionHelp: z.boolean().optional() }),
  z.object({ action: z.literal('setProvider'), chat: ProviderName.optional(), grader: ProviderName.optional() }),
  z.object({ action: z.literal('setVoice'), hearing: z.enum(HEARING).optional(), deepgramLanguage: z.enum(DEEPGRAM_LANGUAGES).optional(), speed: z.union(VOICE_SPEEDS.map((v) => z.literal(v)) as [z.ZodLiteral<0.8>, z.ZodLiteral<1>, z.ZodLiteral<1.2>]).optional() }),
  z.object({ action: z.literal('setModels'), provider: ProviderName.default('openrouter'), chat: ModelId.nullable().optional(), grader: ModelId.nullable().optional() }),
  z.object({ action: z.literal('setKeys'), openrouter: ApiKey.nullable().optional(), sarvam: ApiKey.nullable().optional(), deepgram: ApiKey.nullable().optional(), gemini: ApiKey.nullable().optional() }),

  z.object({ action: z.literal('students') }),
  z.object({ action: z.literal('mentors') }),
  z.object({ action: z.literal('setMentorDisabled'), id: Id, disabled: z.boolean() }),
  z.object({ action: z.literal('deleteMentor'), id: Id, confirmEmail: z.string() }),
  z.object({ action: z.literal('student'), id: Id }),
  z.object({ action: z.literal('sessions'), since: When, ids: Ids }),
  z.object({ action: z.literal('passes'), ids: Ids }),
  z.object({ action: z.literal('submittedSince'), since: When, ids: Ids }),
  z.object({ action: z.literal('submissions'), id: Id, limit: z.number().int().min(1).max(500) }),
  z.object({ action: z.literal('photo'), id: Id, path: z.string().max(300) }),
  z.object({ action: z.literal('doubts'), id: Id.nullable(), limit: z.number().int().min(1).max(1000) }),
  z.object({ action: z.literal('usage'), sinceDay: Day, ids: Ids }),
  z.object({ action: z.literal('progress'), id: Id }),
  z.object({ action: z.literal('lastSaved'), ids: Ids }),
  z.object({ action: z.literal('tasks'), id: Id }),
  z.object({ action: z.literal('openTasks'), ids: Ids }),
  z.object({ action: z.literal('addTasks'), rows: z.array(NewTask).min(1).max(200) }),
  z.object({
    action: z.literal('updateTask'),
    id: Id,
    patch: z.object({
      title_bn: z.string().trim().min(1).max(120).optional(),
      note_bn: z.string().max(1000).nullable().optional(),
      due_date: Day.nullable().optional(),
      status: z.enum(['pending', 'done', 'cancelled']).optional(),
      done_at: When.nullable().optional(),
    }),
  }),
  z.object({ action: z.literal('setDueDate'), ids: z.array(Id).min(1).max(200), due: Day }),
  z.object({ action: z.literal('deleteTask'), id: Id }),
]);

/** The models a provider offers. Gemini's list needs the Google AI Studio key the server uses now. */
async function modelsOf(ctx: Ctx, provider: Provider, refresh = false): Promise<ModelInfo[]> {
  if (provider === 'openrouter') return openRouterModels(refresh);
  const key = (await liveSettings(ctx.baseCfg, ctx.backend, ctx.caller.userId)).cfg.gemini;
  if (!key) throw new HttpError(400, 'Save the Google AI Studio key first: its model list needs it.');
  return geminiModels(key, refresh);
}

/** One of this mentor's own students; another mentor's student is "not found" too. */
async function aStudent(backend: Backend, id: string, mentorId: string): Promise<Profile> {
  const p = await backend.profile(id);
  if (!p || p.role !== 'student' || p.mentor_id !== mentorId) throw new HttpError(404, 'Student not found.');
  return p;
}

/** The ids that are this mentor's own students (others are dropped). */
async function ownIds(backend: Backend, mentorId: string, ids: string[]): Promise<string[]> {
  if (!ids.length) return [];
  const own = new Set((await backend.students(mentorId)).map((p) => p.id));
  return ids.filter((id) => own.has(id));
}

/** Another mentor, for the admin. The admin can't turn off or remove himself or another admin. */
async function aMentor(backend: Backend, id: string): Promise<Profile> {
  const p = await backend.profile(id);
  if (!p || p.role !== 'mentor') throw new HttpError(404, 'Mentor not found.');
  return p;
}

/**
 * A mentor (the admin is one too): his own students' accounts (through Neon Auth with the server's own admin login),
 * tasks, everything they did, and his AI keys. The admin also manages the mentors.
 */
export async function mentor(ctx: Ctx) {
  const { req, res, cfg, caller, backend } = ctx;
  requireMentor(caller);
  const me = caller.userId;
  if (cfg.mode !== 'cloud' || !backend) throw new HttpError(503, 'The admin page needs the database (cloud mode).');
  const parsed = Action.safeParse(await readJson(req, 64 * 1024));
  if (!parsed.success) throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Bad request.');
  const a = parsed.data;
  const ok = () => send(res, 200, { ok: true });

  switch (a.action) {
    case 'createStudent': {
      if (await backend.usernameTaken(a.username)) throw new HttpError(409, `The username "${a.username}" is taken. Pick another one.`);
      const made = await adminCall<{ user?: { id?: string } }>(cfg, req, 'create-user', { email: loginEmail(a.username), password: a.password, name: a.displayName, role: 'user' });
      const id = made.user?.id;
      if (!id) throw new Error('Neon Auth create-user returned no user id');
      try {
        await backend.insertProfile({ id, role: 'student', display_name: a.displayName, username: a.username, email: null, mentor_id: me });
      } catch (err) {
        await adminCall(cfg, req, 'remove-user', { userId: id });
        throw err;
      }
      return send(res, 200, { id });
    }
    case 'updateStudent': {
      await aStudent(backend, a.id, me);
      const patch: ProfilePatch = {};
      if (a.displayName !== undefined) patch.display_name = a.displayName;
      if (a.lockLessons !== undefined) patch.lock_lessons = a.lockLessons;
      if (a.tutorEnabled !== undefined) patch.tutor_enabled = a.tutorEnabled;
      if (!Object.keys(patch).length) throw new HttpError(400, 'Nothing to change.');
      await backend.updateProfile(a.id, patch);
      forgetAccounts();
      return ok();
    }
    case 'setPassword': {
      await aStudent(backend, a.id, me);
      await adminCall(cfg, req, 'set-user-password', { userId: a.id, newPassword: a.password });
      await adminCall(cfg, req, 'revoke-user-sessions', { userId: a.id });
      return ok();
    }
    case 'setDisabled': {
      await aStudent(backend, a.id, me);
      if (a.disabled) {
        await adminCall(cfg, req, 'ban-user', { userId: a.id, banReason: 'Turned off by the admin' });
        await adminCall(cfg, req, 'revoke-user-sessions', { userId: a.id });
      } else {
        await adminCall(cfg, req, 'unban-user', { userId: a.id });
      }
      await backend.updateProfile(a.id, { disabled: a.disabled });
      forgetAccounts();
      return ok();
    }
    case 'deleteStudent': {
      const p = await aStudent(backend, a.id, me);
      if (a.confirmUsername !== p.username) throw new HttpError(400, 'Type the exact username to delete.');
      await adminCall(cfg, req, 'remove-user', { userId: a.id });
      await backend.deleteProfile(a.id);
      forgetAccounts();
      return ok();
    }
    case 'reopenLesson': {
      await aStudent(backend, a.id, me);
      if (!RUBRICS.lessons[a.lessonId]) throw new HttpError(404, `No lesson ${a.lessonId}.`);
      await backend.clearLesson(a.id, a.lessonId);
      return ok();
    }
    case 'acceptAnswer': {
      await aStudent(backend, a.id, me);
      const lesson = RUBRICS.lessons[a.lessonId];
      if (!lesson) throw new HttpError(404, `No lesson ${a.lessonId}.`);
      const subs = await backend.submissions(a.id, a.lessonId);
      const sub = subs.findLast((s) => s.results.some((r) => r.questionId === a.questionId));
      if (!sub) throw new HttpError(404, 'This question has no submission any more. Reload the page.');
      sub.results = sub.results.map((r) => (r.questionId === a.questionId && !r.pass ? { ...r, pass: true, acceptedByMentor: true } : r));
      const outcome = outcomeOf(lesson.questions.map((q) => q.id), subs);
      await backend.updateSubmission(sub.id, { results: sub.results, lesson_passed: outcome.passed });
      await recordPass(backend, a.id, a.lessonId, outcome);
      return send(res, 200, { passed: outcome.passed });
    }

    case 'mentors':
      requireAdmin(caller);
      return send(res, 200, await backend.mentors());
    case 'setMentorDisabled': {
      requireAdmin(caller);
      await aMentor(backend, a.id);
      if (a.disabled) {
        await adminCall(cfg, req, 'ban-user', { userId: a.id, banReason: 'Turned off by the admin' });
        await adminCall(cfg, req, 'revoke-user-sessions', { userId: a.id });
      } else {
        await adminCall(cfg, req, 'unban-user', { userId: a.id });
      }
      await backend.updateProfile(a.id, { disabled: a.disabled });
      forgetAccounts();
      return ok();
    }
    case 'deleteMentor': {
      requireAdmin(caller);
      const p = await aMentor(backend, a.id);
      if (a.confirmEmail.trim().toLowerCase() !== p.email) throw new HttpError(400, "Type the mentor's exact email to remove him.");
      for (const s of await backend.students(a.id)) {
        await adminCall(cfg, req, 'remove-user', { userId: s.id });
        await backend.deleteProfile(s.id);
      }
      await adminCall(cfg, req, 'remove-user', { userId: a.id });
      await backend.deleteProfile(a.id);
      forgetAccounts();
      forgetSettings(a.id);
      return ok();
    }

    case 'students':
      return send(res, 200, await backend.students(me));
    case 'student': {
      const p = await backend.profile(a.id);
      return send(res, 200, p?.role === 'student' && p.mentor_id === me ? p : null);
    }
    case 'sessions': {
      const ids = await ownIds(backend, me, a.ids);
      return send(res, 200, ids.length ? await backend.sessionsSince(a.since, ids) : []);
    }
    case 'passes': {
      const ids = await ownIds(backend, me, a.ids);
      return send(res, 200, ids.length ? await backend.passes(ids) : []);
    }
    case 'submittedSince': {
      const ids = await ownIds(backend, me, a.ids);
      return send(res, 200, ids.length ? await backend.submittedSince(a.since, ids) : []);
    }
    case 'submissions':
      await aStudent(backend, a.id, me);
      return send(res, 200, await backend.recentSubmissions(a.id, a.limit));
    case 'photo': {
      await aStudent(backend, a.id, me);
      const b64 = await backend.photo(a.id, a.path);
      if (!b64) throw new HttpError(404, 'Photo not found.');
      return send(res, 200, { jpeg: b64 });
    }
    case 'doubts': {
      if (a.id) await aStudent(backend, a.id, me);
      const ids = a.id ? [a.id] : (await backend.students(me)).map((p) => p.id);
      return send(res, 200, ids.length ? await backend.doubts(ids, a.limit) : []);
    }
    case 'keys': {
      forgetSettings(me);
      const live = await liveSettings(ctx.baseCfg, backend, me);
      return send(res, 200, {
        keys: live.keys,
        photoCheck: live.cfg.photoCheck,
        models: {
          chat: {
            provider: live.cfg.chatProvider,
            openrouter: { id: live.cfg.chatModel, default: CHAT_MODEL },
            gemini: { id: live.cfg.geminiChatModel, default: GEMINI_DEFAULT_MODEL },
          },
          grader: {
            provider: live.cfg.graderProvider,
            openrouter: { id: live.cfg.graderModel, default: DEFAULT_GRADER_MODEL },
            gemini: { id: live.cfg.geminiGraderModel, default: GEMINI_DEFAULT_MODEL },
          },
        },
        thinking: { grader: live.cfg.graderThinking },
        voice: { hearing: live.cfg.hearing, speed: live.cfg.voiceSpeed, deepgramLanguage: live.cfg.deepgramLanguage },
        switches: { talk: live.cfg.talk, questionHelp: live.cfg.questionHelp },
      });
    }
    case 'setVoice': {
      if (a.hearing === undefined && a.speed === undefined && a.deepgramLanguage === undefined) throw new HttpError(400, 'Nothing to change.');
      await backend.updateSettings(me, {
        ...(a.hearing ? { stt_provider: a.hearing } : {}),
        ...(a.speed ? { voice_speed: a.speed } : {}),
        ...(a.deepgramLanguage ? { deepgram_language: a.deepgramLanguage } : {}),
      });
      forgetSettings(me);
      return ok();
    }
    case 'models': {
      const [models, costs] = await Promise.all([modelsOf(ctx, a.provider, a.refresh), backend.graderCosts(me)]);
      return send(res, 200, { models, graderCosts: costs });
    }
    case 'setSwitches': {
      if (a.talk === undefined && a.questionHelp === undefined) throw new HttpError(400, 'Nothing to change.');
      await backend.updateSettings(me, { ...(a.talk !== undefined ? { talk_enabled: a.talk } : {}), ...(a.questionHelp !== undefined ? { question_help: a.questionHelp } : {}) });
      forgetSettings(me);
      return ok();
    }
    case 'setThinking': {
      await backend.updateSettings(me, { grader_thinking: a.grader });
      forgetSettings(me);
      return ok();
    }
    case 'setProvider': {
      if (a.chat === undefined && a.grader === undefined) throw new HttpError(400, 'Nothing to change.');
      await backend.updateSettings(me, { ...(a.chat ? { chat_provider: a.chat } : {}), ...(a.grader ? { grader_provider: a.grader } : {}) });
      forgetSettings(me);
      return ok();
    }
    case 'setModels': {
      if (a.chat === undefined && a.grader === undefined) throw new HttpError(400, 'Nothing to change.');
      const gemini = a.provider === 'gemini';
      const name = gemini ? 'Google AI Studio' : 'OpenRouter';
      const known = new Map((await modelsOf(ctx, a.provider)).map((m) => [m.id, m]));
      for (const id of [a.chat, a.grader]) if (id && !known.has(id)) throw new HttpError(400, `${name} doesn't list ${id}.`);
      if (a.grader && !known.get(a.grader)?.images) throw new HttpError(400, `${a.grader} can't read photos, and the examiner must read answer photos.`);
      if (a.chat && known.get(a.chat)?.agent) throw new HttpError(400, "The Antigravity agent is too slow for the tutor's spoken answers: it can only be the examiner.");
      const [chatDefault, graderDefault] = gemini ? [GEMINI_DEFAULT_MODEL, GEMINI_DEFAULT_MODEL] : [CHAT_MODEL, DEFAULT_GRADER_MODEL];
      const patch: Record<string, string | null> = {};
      if (a.chat !== undefined) patch[gemini ? 'gemini_chat_model' : 'chat_model'] = a.chat === chatDefault ? null : a.chat;
      if (a.grader !== undefined) patch[gemini ? 'gemini_grader_model' : 'grader_model'] = a.grader === graderDefault ? null : a.grader;
      await backend.updateSettings(me, patch);
      forgetSettings(me);
      return ok();
    }
    case 'setPhotoCheck': {
      await backend.updateSettings(me, { photo_check: a.on });
      forgetSettings(me);
      return ok();
    }
    case 'setKeys': {
      const patch: Partial<Record<`${(typeof KEY_NAMES)[number]}_enc`, string | null>> = {};
      for (const name of KEY_NAMES) {
        const v = a[name];
        if (v !== undefined) patch[`${name}_enc`] = v === null ? null : encryptKey(v, cfg.databaseUrl);
      }
      if (!Object.keys(patch).length) throw new HttpError(400, 'Nothing to change.');
      await backend.updateSettings(me, patch);
      forgetSettings(me);
      return ok();
    }
    case 'usage': {
      const ids = await ownIds(backend, me, a.ids);
      return send(res, 200, ids.length ? await backend.usage(a.sinceDay, ids) : []);
    }
    case 'progress': {
      await aStudent(backend, a.id, me);
      const p = await backend.progress(a.id);
      return send(res, 200, p && { user_id: a.id, state: p.state, updated_at: p.updated_at });
    }
    case 'lastSaved': {
      const ids = await ownIds(backend, me, a.ids);
      return send(res, 200, ids.length ? await backend.lastSaved(ids) : []);
    }
    case 'tasks':
      await aStudent(backend, a.id, me);
      return send(res, 200, await backend.tasksOf(a.id));
    case 'openTasks': {
      const ids = await ownIds(backend, me, a.ids);
      return send(res, 200, ids.length ? await backend.openTasks(ids) : []);
    }
    case 'addTasks': {
      const own = new Set(await ownIds(backend, me, a.rows.map((t) => t.student_id)));
      if (a.rows.some((t) => !own.has(t.student_id))) throw new HttpError(404, 'Student not found.');
      await backend.addTasks(a.rows);
      return ok();
    }
    case 'updateTask':
      if (!(await backend.updateTask(a.id, a.patch, me))) throw new HttpError(404, 'This task is gone (maybe deleted already). Reload the page.');
      return ok();
    case 'setDueDate':
      await backend.setDueDate(a.ids, a.due, me);
      return ok();
    case 'deleteTask':
      await backend.deleteTask(a.id, me);
      return ok();
  }
}
