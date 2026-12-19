import { useState } from 'react';
import { SUBJECTS } from '../content/catalog';
import { daysLate, dueLabel, sortOpenTasks } from '../components/TaskItem';
import type { Profile } from '../lib/cloud/session';
import { istToday, type Task } from '../lib/cloud/tasks';
import { deleteTask, listStudents, passes, setDueDate, tasks, updateTask } from './api';
import { canReopenTask } from './insight';
import { getLessonRef } from '../content/registry';
import TaskComposer, { addDays } from './TaskComposer';
import { useConfirm } from '../components/ConfirmDialog';
import { btn, btnGhost, btnPrimary, btnSm, btnSmDanger, Empty, ErrorText, Field, input, Loading, useAction, useLoad, useMore, day, when } from './ui';

const row = 'rounded-xl border border-line bg-card p-3';

function TaskRow({ task, canReopen, onChanged }: { task: Task; canReopen: boolean; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title_bn);
  const [note, setNote] = useState(task.note_bn ?? '');
  const [due, setDue] = useState(task.due_date ?? '');
  const act = useAction();
  const [confirm, dialog] = useConfirm();
  const label = dueLabel(task);
  const subject = SUBJECTS.find((s) => s.id === task.subject_id);
  const chapter = subject?.chapters.find((c) => c.id === task.chapter_id);
  const ref = getLessonRef(task.lesson_id ?? undefined);
  const where = ref
    ? `${ref.subject.titleBn} · Chapter ${ref.chapter.numberBn} · Lesson ${ref.index + 1}`
    : task.kind === 'chapter' && chapter
      ? `${subject!.titleBn} · Chapter ${chapter.numberBn} (all lessons in app)`
      : ['Custom task', subject?.titleBn, chapter && `Chapter ${chapter.numberBn}`].filter(Boolean).join(' · ');

  const change = async (patch: Parameters<typeof updateTask>[1]) => {
    const ok = await act.run(() => updateTask(task.id, patch));
    if (ok) onChanged();
    return ok;
  };

  function cancelEdit() {
    setTitle(task.title_bn);
    setNote(task.note_bn ?? '');
    setDue(task.due_date ?? '');
    act.setError('');
    setEditing(false);
  }

  if (editing) {
    return (
      <li className={`${row} space-y-2`}>
        <Field label="Task title">
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className={input} />
        </Field>
        <Field label="Note for student">
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={2} className={`${input} py-2`} />
        </Field>
        <Field label="Due date (leave blank for none)">
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={`${input} max-w-56`} />
        </Field>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={act.busy || !title.trim()}
            onClick={() => void change({ title_bn: title.trim(), note_bn: note.trim() || null, due_date: due || null }).then((ok) => ok && setEditing(false))}
            className={btnPrimary}
          >
            Save
          </button>
          <button type="button" onClick={cancelEdit} className={btnGhost}>
            Cancel
          </button>
        </div>
        <ErrorText error={act.error} />
      </li>
    );
  }

  return (
    <li className={`${row} ${label?.tone === 'late' ? 'border-wrong' : ''}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-semibold">{task.title_bn}</span>
        {label && <span className={`text-[14px] ${label.tone === 'late' ? 'font-semibold text-wrong-ink' : 'text-ink-2'}`}>{label.text}</span>}
        {task.status === 'done' && task.done_at && (
          <span className="text-[14px] text-ok-ink">
            Done: {when(task.done_at)}
            {daysLate(task) > 0 && <span className="ml-1.5 font-semibold text-hint-ink">({daysLate(task)} d late)</span>}
          </span>
        )}
        {task.status === 'cancelled' && <span className="text-[14px] text-ink-3">Cancelled</span>}
      </div>
      <p className="text-[13.5px] text-ink-3">
        {where} · Assigned {day(task.created_at)}
      </p>
      {task.note_bn && <p className="mt-1 text-[14.5px] text-ink-2">{task.note_bn}</p>}
      {task.student_note && <p className="mt-1 text-[14.5px] text-step-ink">Student note: {task.student_note}</p>}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {task.status === 'pending' && (
          <>
            <button type="button" onClick={() => setEditing(true)} className={btnSm}>
              Edit
            </button>
            {task.due_date && (
              <button type="button" disabled={act.busy} onClick={() => void change({ due_date: addDays(task.due_date! < istToday() ? istToday() : task.due_date!, 1) })} className={btnSm} title="Push due date back 1 day">
                +1 day
              </button>
            )}
            <button type="button" disabled={act.busy} onClick={() => void change({ status: 'done', done_at: new Date().toISOString() })} className={btnSm}>
              Mark done
            </button>
            <button type="button" disabled={act.busy} onClick={() => void change({ status: 'cancelled', done_at: null })} className={btnSm}>
              Cancel task
            </button>
          </>
        )}
        {task.status !== 'pending' && !canReopen && <span className="self-center text-[13.5px] text-ink-3">Lesson passed. To redo it, tap “Reopen lesson” in Submitted work.</span>}
        {task.status !== 'pending' && canReopen && (
          <button type="button" disabled={act.busy} onClick={() => void change({ status: 'pending', done_at: null })} className={btnSm}>
            Reopen task
          </button>
        )}
        <button
          type="button"
          disabled={act.busy}
          onClick={async () => {
            const ok = await confirm({
              title: 'Delete this task?',
              body: `“${task.title_bn}” will be permanently removed. Use “Cancel task” if you only want to hide it.`,
              confirm: 'Delete',
              tone: 'danger',
            });
            if (ok && (await act.run(() => deleteTask(task.id)))) onChanged();
          }}
          className={`${btnSmDanger} ml-auto`}
        >
          Delete
        </button>
      </div>
      {dialog}
      <ErrorText error={act.error} />
    </li>
  );
}

/** One tap: every late task gets a new due date, so the list is honest again without editing each one. */
function MoreTime({ late, onChanged }: { late: Task[]; onChanged: () => void }) {
  const act = useAction();
  const give = async (days: number) => {
    const due = addDays(istToday(), days);
    if (await act.run(() => setDueDate(late.map((t) => t.id), due))) onChanged();
  };
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <span className="text-[14px] text-ink-3">Extend all overdue:</span>
      <button type="button" disabled={act.busy} onClick={() => void give(0)} className={btnSm}>
        Today
      </button>
      <button type="button" disabled={act.busy} onClick={() => void give(1)} className={btnSm}>
        Tomorrow
      </button>
      <button type="button" disabled={act.busy} onClick={() => void give(3)} className={btnSm}>
        3 days
      </button>
      {act.error && <ErrorText error={act.error} />}
    </span>
  );
}

type Filter = 'open' | 'done' | 'cancelled';

/** One student's tasks: open first (most urgent on top), finished and cancelled behind a filter. */
function TaskList({ list, passed, onChanged }: { list: Task[]; passed: Set<string>; onChanged: () => void }) {
  const [filter, setFilter] = useState<Filter>('open');
  const open = sortOpenTasks(list);
  const closed = (status: Task['status']) => list.filter((t) => t.status === status).sort((a, b) => (b.done_at ?? b.updated_at).localeCompare(a.done_at ?? a.updated_at));
  const { shown, left, more } = useMore(filter === 'open' ? open : closed(filter), 30, filter);
  const late = open.filter((t) => dueLabel(t)?.tone === 'late').length;
  const tabs: { id: Filter; label: string }[] = [
    { id: 'open', label: `Open (${open.length})` },
    { id: 'done', label: `Done (${closed('done').length})` },
    { id: 'cancelled', label: `Cancelled (${closed('cancelled').length})` },
  ];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={filter === t.id}
            onClick={() => setFilter(t.id)}
            className={`min-h-11 rounded-full border px-3.5 text-[14.5px] font-semibold ${filter === t.id ? 'border-ink bg-ink text-card' : 'border-line-strong bg-card text-ink-2'}`}
          >
            {t.label}
          </button>
        ))}
        {late > 0 && filter === 'open' && <span className="text-[14px] font-semibold text-wrong-ink">{late} overdue</span>}
        {late > 0 && filter === 'open' && <MoreTime late={open.filter((t) => dueLabel(t)?.tone === 'late')} onChanged={onChanged} />}
      </div>
      {shown.length === 0 ? (
        <Empty title={filter === 'open' ? 'No open tasks' : 'Nothing here'}>{filter === 'open' ? 'New tasks you assign will appear here.' : undefined}</Empty>
      ) : (
        <ul className="space-y-2">
          {shown.map((t) => (
            <TaskRow key={`${t.id}-${t.updated_at}`} task={t} canReopen={canReopenTask(t, passed)} onChanged={onChanged} />
          ))}
        </ul>
      )}
      {left > 0 && (
        <button type="button" onClick={more} className={`${btn} w-full`}>
          Show more ({left} left)
        </button>
      )}
    </div>
  );
}

export default function TasksTab({ student }: { student: Profile }) {
  const { data, error, reload } = useLoad(async () => {
    const [t, students, p] = await Promise.all([tasks(student.id), listStudents(), passes([student.id])]);
    return { t, students, passed: new Set(p.map((x) => x.lesson_id)) };
  }, [student.id]);
  // On a phone the form is longer than the screen, so the list comes first and the form opens on a tap.
  const [giving, setGiving] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  if (!data) return error ? <ErrorText error={error} onRetry={reload} /> : <Loading />;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[7fr_5fr]">
      {giving ? (
        <TaskComposer students={data.students} initial={[student.id]} onAdded={reload} />
      ) : (
        <button type="button" onClick={() => setGiving(true)} className={`${btnPrimary} w-full`}>
          + Assign work
        </button>
      )}
      <section className="space-y-3">
        <h2 className="text-lg">{student.display_name}’s tasks</h2>
        <ErrorText error={error} onRetry={reload} />
        <TaskList list={data.t} passed={data.passed} onChanged={reload} />
      </section>
    </div>
  );
}
