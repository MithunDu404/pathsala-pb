import { useState } from 'react';
import { Link } from 'react-router';
import { getSubject } from '../content/catalog';
import { allLessonIds, getLessonRef, lessonIdsOf } from '../content/registry';
import { completeCustomTask, istToday, timingOf, type Task } from '../lib/cloud/tasks';
import { childMessage } from '../lib/childMessage';
import { toBnDigits } from '../lib/bn';
import { subjectStyle } from '../lib/subjectTheme';
import { hasMistakes } from '../state/progress';
import { useStore } from '../state/store';
import Icon from './Icon';
import Notice from './Notice';

const dateFmt = new Intl.DateTimeFormat('bn-IN', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });

export function formatDay(isoDate: string): string {
  return dateFmt.format(new Date(`${isoDate}T12:00:00+05:30`));
}

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

/** Days a finished task was late (0 if on time or no due date). */
export function daysLate(task: Pick<Task, 'due_date' | 'done_at'>): number {
  if (!task.due_date || !task.done_at) return 0;
  return Math.max(0, daysBetween(task.due_date, istToday(new Date(task.done_at))));
}

/** forStudent: a child reads "still possible", not a scolding. */
export function dueLabel(task: Pick<Task, 'due_date' | 'status'>, forStudent = false): { text: string; tone: 'late' | 'today' | 'plain' } | null {
  if (!task.due_date || task.status !== 'pending') return null;
  const today = istToday();
  const t = timingOf(task, today);
  const n = toBnDigits(daysBetween(task.due_date, today));
  if (t === 'overdue') return { text: forStudent ? `সময় পেরিয়েছে ${n} দিন · এখনও করা যাবে` : `${n} দিন দেরি`, tone: 'late' };
  if (t === 'today') return { text: 'আজকের মধ্যে', tone: 'today' };
  return { text: `${formatDay(task.due_date)}-এর মধ্যে`, tone: 'plain' };
}

/** Where the task's button goes, and what it says, given how far he has got. */
function target(task: Task, state: ReturnType<typeof useStore>['state']): { to: string; label: string } | null {
  if (task.kind === 'lesson' && task.lesson_id) {
    const ref = getLessonRef(task.lesson_id);
    if (!ref) return null;
    const work = state.lessonWork[ref.lesson.id];
    const lastPage = state.lastVisited?.lessonId === ref.lesson.id ? state.lastVisited.cardIndex : -1;
    if (work?.attempts) return { to: `/lesson/${ref.lesson.id}/kaj`, label: hasMistakes(work) ? 'ভুলগুলো ঠিক করো' : 'বাকি প্রশ্নগুলো করো' };
    if (lastPage === ref.lesson.cards.length - 1) return { to: `/lesson/${ref.lesson.id}/kaj`, label: 'পাঠের কাজ জমা দাও' };
    return { to: `/lesson/${ref.lesson.id}`, label: lastPage > 0 ? 'যেখানে ছিলে সেখান থেকে' : 'পড়া শুরু করো' };
  }
  if (task.kind === 'chapter' && task.subject_id && task.chapter_id) {
    const next = lessonIdsOf(task.subject_id, task.chapter_id).find((id) => !state.completedLessons[id]);
    return next ? { to: `/lesson/${next}`, label: 'পরের পাঠ পড়ো' } : { to: `/chapter/${task.subject_id}/${task.chapter_id}`, label: 'অধ্যায় দেখো' };
  }
  return null;
}

function where(task: Task): string[] {
  const subject = getSubject(task.subject_id ?? undefined);
  if (!subject) return [];
  const chapter = subject.chapters.find((c) => c.id === task.chapter_id);
  const lesson = getLessonRef(task.lesson_id ?? undefined);
  const chapterText = chapter && (task.title_bn.includes(chapter.titleBn) ? null : `অধ্যায় ${chapter.numberBn} ${chapter.titleBn}`);
  return [lesson && `পাঠ ${toBnDigits(lesson.index + 1)}`, chapterText, subject.titleBn].filter((x): x is string => Boolean(x));
}

export default function TaskItem({ task, userId, primary = true }: { task: Task; userId: string; primary?: boolean }) {
  const { state } = useStore();
  const [finishing, setFinishing] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const due = dueLabel(task, true);
  const place = where(task);
  const go = task.status === 'pending' ? target(task, state) : null;
  const done = task.status === 'done';
  const chapterProgress =
    task.kind === 'chapter' && task.subject_id && task.chapter_id
      ? (() => {
          const ids = lessonIdsOf(task.subject_id, task.chapter_id);
          return `${toBnDigits(ids.filter((id) => state.completedLessons[id]).length)}/${toBnDigits(ids.length)} পাঠ পাস`;
        })()
      : null;

  async function finish() {
    setBusy(true);
    setError('');
    try {
      await completeCustomTask(userId, task.id, note);
      setFinishing(false);
    } catch (err) {
      console.error('The task could not be ticked off.', err);
      setError(childMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li style={subjectStyle(task.subject_id ?? 'science')} className={`rounded-2xl border bg-card p-4 ${due?.tone === 'late' ? 'border-wrong' : 'border-line'}`}>
      <div className="flex items-start gap-3">
        {done ? (
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-ok text-card" aria-label="শেষ">
            <Icon name="check" size={17} />
          </span>
        ) : (
          <span aria-hidden className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-[var(--accent-tint,var(--bg-muted))] text-[var(--accent)]">
            <Icon name={task.kind === 'custom' ? 'pencil' : 'book'} size={17} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className={`text-[17px] font-semibold leading-snug ${done ? 'text-ink-3' : ''}`}>{task.title_bn}</p>
          {place.length > 0 && (
            <p className="mt-0.5 text-[14px] text-ink-3">
              {place.map((p, i) => (
                <span key={i} className={p.length < 20 ? 'whitespace-nowrap' : undefined}>
                  {i > 0 && ' · '}
                  {p}
                </span>
              ))}
            </p>
          )}
          <p className="mt-1 flex flex-wrap gap-x-3 text-[13.5px]">
            {due && <span className={due.tone === 'late' ? 'font-semibold text-wrong-ink' : due.tone === 'today' ? 'font-semibold text-[var(--accent)]' : 'text-ink-2'}>{due.text}</span>}
            {chapterProgress && <span className="text-ink-2">{chapterProgress}</span>}
            {done && task.done_at && <span className="text-ok-ink">শেষ হয়েছে {formatDay(istToday(new Date(task.done_at)))}</span>}
          </p>
          {task.note_bn && <p className="mt-2 whitespace-pre-line text-[15px] text-ink-2">{task.note_bn}</p>}
          {task.student_note && <p className="mt-2 text-[14px] text-ink-3">তুমি লিখেছিলে: {task.student_note}</p>}
        </div>
      </div>

      {go && (
        <Link
          to={go.to}
          className={
            primary
              ? 'btn-primary mt-3 flex items-center justify-center gap-1 bg-[var(--accent)]'
              : 'mt-3 flex min-h-12 items-center justify-center gap-1 rounded-[14px] border-2 border-[var(--accent)] font-semibold text-[var(--accent)]'
          }
        >
          {go.label} <Icon name="next" size={20} />
        </Link>
      )}
      {task.kind === 'custom' && task.subject_id && task.chapter_id && (
        <Link to={`/chapter/${task.subject_id}/${task.chapter_id}`} className="mt-2 inline-flex min-h-11 items-center gap-1 text-[14.5px] font-semibold text-[var(--accent)]">
          অধ্যায়টা দেখো <Icon name="next" size={16} />
        </Link>
      )}
      {task.kind === 'custom' && task.status === 'pending' && !finishing && (
        <button type="button" onClick={() => setFinishing(true)} className="mt-3 min-h-11 w-full rounded-xl border border-line-strong font-semibold">
          কাজটা হয়ে গেছে
        </button>
      )}
      {finishing && (
        <div className="mt-3 space-y-2">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 500))}
            rows={2}
            aria-label="শিক্ষককে কিছু বলার থাকলে লেখো"
            placeholder="কিছু বলার থাকলে লেখো (না লিখলেও চলবে)"
            className="w-full rounded-lg border border-line-strong bg-paper p-2 text-[16px] outline-none focus:border-[var(--accent)]"
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setFinishing(false);
                setError('');
              }}
              className="min-h-11 rounded-xl border border-line"
            >
              থাক
            </button>
            <button type="button" disabled={busy} onClick={() => void finish()} className="min-h-11 rounded-xl bg-[var(--accent)] font-semibold text-card">
              {busy ? 'পাঠানো হচ্ছে…' : 'হ্যাঁ, হয়ে গেছে'}
            </button>
          </div>
          {error && <Notice>{error}</Notice>}
        </div>
      )}
    </li>
  );
}

export function sortOpenTasks(tasks: Task[]): Task[] {
  const order = { overdue: 0, today: 1, later: 2, none: 3 } as const;
  const today = istToday();
  const lessons = allLessonIds();
  return tasks
    .filter((t) => t.status === 'pending')
    .sort(
      (a, b) =>
        order[timingOf(a, today)] - order[timingOf(b, today)] ||
        (a.due_date ?? '').localeCompare(b.due_date ?? '') ||
        (a.lesson_id && b.lesson_id ? lessons.indexOf(a.lesson_id) - lessons.indexOf(b.lesson_id) : 0) ||
        a.created_at.localeCompare(b.created_at),
    );
}
