import { z } from 'zod';
import { StudyStateSchema } from '../src/state/schema.js';
import { requireStudent } from './auth.js';
import type { Ctx } from './ai.js';
import { HttpError, readJson, send } from './http.js';

const Id = z.string().uuid();
const Session = z.object({
  id: Id,
  subject_id: z.string().max(32),
  chapter_id: z.string().max(32),
  lesson_id: z.string().max(64),
  started_at: z.string().datetime({ offset: true }),
  duration_sec: z.number().int().min(0).max(14400),
  completed: z.boolean(),
});
const Doubt = z.object({
  id: Id,
  subject_id: z.string().max(32),
  chapter_id: z.string().max(32),
  card_id: z.string().max(80),
  question_text: z.string().max(2000),
  topic_summary: z.string().max(300),
  created_at: z.string().datetime({ offset: true }),
});

const Action = z.discriminatedUnion('action', [
  z.object({ action: z.literal('pull') }),
  z.object({ action: z.literal('push'), state: z.unknown(), rev: z.number().int().positive().optional() }),
  z.object({ action: z.literal('events'), sessions: z.array(Session).max(500), doubts: z.array(Doubt).max(500) }),
  z.object({ action: z.literal('tasks') }),
  z.object({ action: z.literal('completeTask'), id: Id, note: z.string().max(500) }),
]);

/** The student's own data: the sync of his progress, study sessions and doubts, and his tasks. */
export async function student(ctx: Ctx) {
  const { req, res, caller, backend } = ctx;
  requireStudent(caller);
  if (!backend) throw new HttpError(503, 'Sync needs the database (cloud mode).');
  const parsed = Action.safeParse(await readJson(req, 1_200_000));
  if (!parsed.success) throw new HttpError(400, `Bad request: ${parsed.error.issues[0]?.path.join('.')} ${parsed.error.issues[0]?.message}`);
  const a = parsed.data;
  const me = caller.userId;

  switch (a.action) {
    case 'pull': {
      const [progress, passes] = await Promise.all([backend.progress(me), backend.passes([me])]);
      const open = await backend.openSubmissions(
        me,
        passes.map((p) => p.lesson_id),
        500,
      );
      return send(res, 200, {
        progress: progress && { state: progress.state, rev: progress.rev },
        passes: passes.map((p) => ({ lesson_id: p.lesson_id, stars: p.stars, passed_at: p.passed_at })),
        open,
      });
    }
    case 'push': {
      const state = StudyStateSchema.safeParse(a.state);
      if (!state.success) throw new HttpError(400, `অগ্রগতি পড়া গেল না (${state.error.issues[0]?.path.join('.')}).`);
      const rev = await backend.putProgress(me, state.data, a.rev);
      return send(res, 200, rev === 'conflict' ? { conflict: true } : { rev });
    }
    case 'events': {
      await Promise.all([backend.addSessions(a.sessions.map((s) => ({ ...s, user_id: me }))), backend.addDoubts(a.doubts.map((d) => ({ ...d, user_id: me })))]);
      return send(res, 200, { ok: true });
    }
    case 'tasks': {
      const all = await backend.tasksOf(me);
      const shown = all
        .filter((t) => t.status !== 'cancelled')
        .sort((x, y) => (x.status === y.status ? y.created_at.localeCompare(x.created_at) : x.status === 'pending' ? -1 : 1))
        .slice(0, 200);
      return send(res, 200, { tasks: shown });
    }
    case 'completeTask': {
      const done = await backend.completeCustomTask(me, a.id, a.note.trim() || null);
      if (!done) throw new HttpError(404, 'এই কাজটা আর নেই, বা এটা নিজে "হয়ে গেছে" করা যায় না।');
      return send(res, 200, { ok: true });
    }
  }
}
