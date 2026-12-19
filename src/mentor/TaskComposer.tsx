import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { SUBJECTS, type ChapterMeta } from '../content/catalog';
import { getLessonRef, isChapterLive, lessonIdsOf } from '../content/registry';
import { formatDay } from '../components/TaskItem';
import type { Profile } from '../lib/cloud/session';
import { istToday, type Task } from '../lib/cloud/tasks';
import { addTasks, openTasks, passes, type NewTask } from './api';
import { btnPrimary, card, ErrorText, Field, input, Loading, Note, useAction, useLoad, Empty } from './ui';

type Mode = 'lessons' | 'next' | 'chapters' | 'custom';

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'lessons', label: 'App lessons', hint: 'Pick one or more lessons. Marks done automatically when passed with the AI examiner.' },
  { id: 'next', label: 'Next lessons', hint: 'Assigns the next lessons in order that are not passed or already assigned.' },
  { id: 'chapters', label: 'Book chapters', hint: 'Pick one or more chapters. If the chapter has app lessons, marks done when all are passed; otherwise the student marks it done.' },
  { id: 'custom', label: 'Custom task', hint: 'E.g. “Do Exercise 1–4 in your notebook”. The student taps “Done” when finished.' },
];

const TERMS = [
  { term: 1, label: 'Term 1' },
  { term: 2, label: 'Term 2' },
  { term: 3, label: 'Term 3' },
] as const;

const liveSubjects = SUBJECTS.filter((s) => s.chapters.some((c) => isChapterLive(s.id, c.id)));

export function addDays(date: string, n: number): string {
  return istToday(new Date(Date.parse(`${date}T12:00:00+05:30`) + n * 86_400_000));
}

const chapterKey = (subjectId: string | null, chapterId: string | null) => `${subjectId}/${chapterId}`;

function chapterTitle(c: ChapterMeta): string {
  return `Chapter ${c.numberBn}: ${c.titleBn} (p. ${c.bookPages[0]}–${c.bookPages[1]})`.slice(0, 120);
}

function Check({ checked, onChange, disabled, children }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; children: ReactNode }) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted ${disabled ? 'cursor-default opacity-50' : ''}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 accent-[var(--subject-science)]" />
      <span className="min-w-0 flex-1 text-[15px]">{children}</span>
    </label>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-3.5 text-[14.5px] font-semibold ${on ? 'border-[var(--subject-science)] bg-[var(--subject-science)] text-card' : 'border-line-strong bg-card text-ink-2'}`}
    >
      {children}
    </button>
  );
}

interface Plan {
  rows: NewTask[];
  skipped: number;
}

/** Gives one or many tasks to one or many students; skips what a student already passed or already has open. */
export default function TaskComposer({ students: all, initial, onAdded }: { students: Profile[]; initial: string[]; onAdded: () => void }) {
  const students = all.filter((s) => !s.disabled || initial.includes(s.id));
  const ids = students.map((s) => s.id);
  const { data, error, reload } = useLoad(async () => {
    const [p, open] = await Promise.all([passes(ids), openTasks(ids)]);
    return { passes: p, open };
  }, [ids.join(',')]);
  const [who, setWho] = useState<Set<string>>(() => new Set(initial.length || students.length !== 1 ? initial : ids));
  const [mode, setMode] = useState<Mode>('lessons');
  const [subjectId, setSubjectId] = useState<string>(liveSubjects[0]?.id ?? SUBJECTS[0].id);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [count, setCount] = useState('3');
  const [title, setTitle] = useState('');
  const [customChapter, setCustomChapter] = useState('');
  const [note, setNote] = useState('');
  const [due, setDue] = useState(istToday());
  const [spread, setSpread] = useState(true);
  const act = useAction();

  const today = istToday();
  const subject = SUBJECTS.find((s) => s.id === subjectId);
  const subjectsForMode = mode === 'lessons' || mode === 'next' ? liveSubjects : SUBJECTS;
  const one = who.size === 1 ? [...who][0] : null;

  function pickMode(m: Mode) {
    setMode(m);
    setPicked(new Set());
    const allowed = m === 'lessons' || m === 'next' ? liveSubjects : SUBJECTS;
    if (m !== 'custom' && !allowed.some((s) => s.id === subjectId)) setSubjectId(allowed[0]?.id ?? SUBJECTS[0].id);
  }

  function pickSubject(id: string) {
    setSubjectId(id);
    setPicked(new Set());
    setCustomChapter('');
  }

  function toggle(id: string, on: boolean) {
    setPicked((p) => {
      const next = new Set(p);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  const n = Math.min(10, Math.max(1, Math.round(Number(count)) || 0));

  const passedBy = useMemo(() => {
    const m = new Map<string, Set<string>>();
    for (const p of data?.passes ?? []) {
      if (!m.has(p.user_id)) m.set(p.user_id, new Set());
      m.get(p.user_id)!.add(p.lesson_id);
    }
    return m;
  }, [data]);
  const openBy = useMemo(() => {
    const m = new Map<string, Task[]>();
    for (const t of data?.open ?? []) {
      if (!m.has(t.student_id)) m.set(t.student_id, []);
      m.get(t.student_id)!.push(t);
    }
    return m;
  }, [data]);

  function planFor(studentId: string): Plan {
    const passed = passedBy.get(studentId) ?? new Set<string>();
    const open = openBy.get(studentId) ?? [];
    const openLessons = new Set(open.filter((t) => t.lesson_id).map((t) => t.lesson_id!));
    // A free-text task ("do exercise 1.1") also carries its chapter; only the chapter itself counts as already given.
    const openChapters = new Set(open.filter((t) => t.kind === 'chapter').map((t) => chapterKey(t.subject_id, t.chapter_id)));
    const openTitles = new Set(open.filter((t) => t.kind === 'custom').map((t) => t.title_bn));
    const base = { student_id: studentId, note_bn: note.trim() || null };
    let rows: Omit<NewTask, 'due_date'>[] = [];
    let skipped = 0;

    if (mode === 'lessons' || mode === 'next') {
      const all = lessonIdsOf(subjectId);
      const wanted = mode === 'lessons' ? all.filter((id) => picked.has(id)) : all.filter((id) => !passed.has(id) && !openLessons.has(id)).slice(0, n);
      for (const id of wanted) {
        const ref = getLessonRef(id)!;
        if (passed.has(id) || openLessons.has(id)) {
          skipped++;
          continue;
        }
        rows.push({ ...base, kind: 'lesson', subject_id: ref.subject.id, chapter_id: ref.chapter.id, lesson_id: id, title_bn: ref.lesson.titleBn.slice(0, 120) });
      }
    } else if (mode === 'chapters' && subject) {
      for (const c of subject.chapters.filter((x) => picked.has(x.id))) {
        const live = isChapterLive(subject.id, c.id);
        const lessons = live ? lessonIdsOf(subject.id, c.id) : [];
        if (openChapters.has(chapterKey(subject.id, c.id)) || openTitles.has(chapterTitle(c)) || (live && lessons.every((id) => passed.has(id)))) {
          skipped++;
          continue;
        }
        rows.push({ ...base, kind: live ? 'chapter' : 'custom', subject_id: subject.id, chapter_id: c.id, lesson_id: null, title_bn: chapterTitle(c) });
      }
    } else if (mode === 'custom' && title.trim()) {
      rows = [{ ...base, kind: 'custom', subject_id: subjectId || null, chapter_id: subjectId && customChapter ? customChapter : null, lesson_id: null, title_bn: title.trim().slice(0, 120) }];
    }
    return { rows: rows.map((r, i) => ({ ...r, due_date: due ? (spread ? addDays(due, i) : due) : null })), skipped };
  }

  const plans = data ? [...who].map((id) => ({ id, ...planFor(id) })) : [];
  const total = plans.reduce((a, p) => a + p.rows.length, 0);
  const skippedTotal = plans.reduce((a, p) => a + p.skipped, 0);
  const preview = plans.find((p) => p.rows.length) ?? null;
  const multiPerStudent = plans.some((p) => p.rows.length > 1);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!who.size) return act.setError('Pick at least one student.');
    if (due && due < istToday()) return act.setError('Due date is in the past. Pick today or later.');
    if (mode === 'custom' && !title.trim()) return act.setError('Type what the task is.');
    if ((mode === 'lessons' || mode === 'chapters') && !picked.size) return act.setError(mode === 'lessons' ? 'Pick at least one lesson.' : 'Pick at least one chapter.');
    if (!total) return act.setError('Nothing new to assign: selected items are already passed or assigned.');
    const rows = plans.flatMap((p) => p.rows);
    const people = plans.filter((p) => p.rows.length).length;
    const ok = await act.run(
      () => addTasks(rows),
      `${people > 1 ? `Assigned ${rows.length} tasks to ${people} students.` : `Assigned ${rows.length} ${rows.length === 1 ? 'task' : 'tasks'}.`}${skippedTotal ? ` (${skippedTotal} skipped: already passed or assigned.)` : ''}`,
    );
    if (ok) {
      setPicked(new Set());
      setTitle('');
      setNote('');
      reload();
      onAdded();
    }
  }

  if (!students.length) return <Empty title="All accounts are off">Turn on at least one student account first.</Empty>;
  if (!data) return error ? <ErrorText error={error} onRetry={reload} /> : <Loading />;

  const dueChips: { label: string; value: string }[] = [
    { label: 'Today', value: today },
    { label: 'Tomorrow', value: addDays(today, 1) },
    { label: 'In 3 days', value: addDays(today, 3) },
    { label: 'In 1 week', value: addDays(today, 7) },
    { label: 'No due date', value: '' },
  ];

  const step = (k: number, label: string) => (
    <p className="flex items-center gap-2 text-[15px] font-bold">
      <span className="grid size-6 place-items-center rounded-full bg-[var(--subject-science)] text-[13px] text-card">{k}</span>
      {label}
    </p>
  );

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className={`${card} min-w-0 space-y-5`}>
      <h2 className="text-lg">Assign work</h2>

      {students.length > 1 && (
        <div className="space-y-2">
          {step(1, 'Who')}
          <div className="flex flex-wrap gap-2">
            <Chip on={who.size === students.length} onClick={() => setWho(who.size === students.length ? new Set() : new Set(ids))}>
              All ({students.length})
            </Chip>
            {students.map((s) => (
              <Chip
                key={s.id}
                on={who.has(s.id)}
                onClick={() =>
                  setWho((w) => {
                    const next = new Set(w);
                    if (next.has(s.id)) next.delete(s.id);
                    else next.add(s.id);
                    return next;
                  })
                }
              >
                {s.display_name}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        {step(students.length > 1 ? 2 : 1, 'Task type')}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Task type">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => pickMode(m.id)}
              className={`min-h-11 rounded-lg border px-2 text-[14.5px] font-semibold ${mode === m.id ? 'border-[var(--subject-science)] bg-[var(--subject-science)] text-card' : 'border-line-strong bg-card'}`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="text-[13.5px] text-ink-3">{MODES.find((m) => m.id === mode)?.hint}</p>
      </div>

      <div className="space-y-3">
        {step(students.length > 1 ? 3 : 2, mode === 'custom' ? 'Describe task' : 'Which ones')}
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Subject">
          {mode === 'custom' && (
            <Chip on={subjectId === ''} onClick={() => pickSubject('')}>
              No subject
            </Chip>
          )}
          {subjectsForMode.map((s) => (
            <Chip key={s.id} on={subjectId === s.id} onClick={() => pickSubject(s.id)}>
              {s.titleBn}
            </Chip>
          ))}
        </div>

        {mode === 'lessons' && (
          <div className="max-h-96 space-y-3 overflow-y-auto rounded-xl border border-line p-2">
            {subject?.chapters
              .filter((c) => isChapterLive(subject.id, c.id))
              .map((c) => {
                const lessons = lessonIdsOf(subject.id, c.id);
                const all = lessons.every((id) => picked.has(id));
                return (
                  <div key={c.id}>
                    <div className="flex items-center justify-between gap-2 px-2 pt-1">
                      <p className="text-[14px] font-bold text-ink-2">
                        Chapter {c.numberBn}: {c.titleBn}
                      </p>
                      <button type="button" onClick={() => lessons.forEach((id) => toggle(id, !all))} className="min-h-11 px-2 text-[13.5px] font-semibold text-[var(--subject-science)] underline">
                        {all ? 'Clear all' : 'Select all'}
                      </button>
                    </div>
                    {lessons.map((id) => {
                      const ref = getLessonRef(id)!;
                      const status = one
                        ? passedBy.get(one)?.has(id)
                          ? '✓ passed'
                          : (openBy.get(one) ?? []).some((t) => t.lesson_id === id)
                            ? 'assigned'
                            : ''
                        : '';
                      return (
                        <Check key={id} checked={picked.has(id)} onChange={(v) => toggle(id, v)}>
                          {ref.index + 1}. {ref.lesson.titleBn}
                          {status && <span className="ml-2 text-[13px] text-ink-3">{status}</span>}
                        </Check>
                      );
                    })}
                  </div>
                );
              })}
          </div>
        )}

        {mode === 'next' && (
          <Field label="How many lessons (1–10)">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={10}
              value={count}
              onChange={(e) => setCount(e.target.value)}
              onBlur={() => setCount(String(n))}
              className={`${input} max-w-32`}
            />
          </Field>
        )}

        {mode === 'chapters' && subject && (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {TERMS.filter((t) => subject.chapters.some((c) => c.term === t.term)).map((t) => (
                <button
                  key={t.term}
                  type="button"
                  onClick={() => setPicked(new Set(subject.chapters.filter((c) => c.term === t.term).map((c) => c.id)))}
                  className="min-h-11 rounded-lg border border-line px-3 text-[13.5px] font-semibold text-ink-2"
                >
                  {t.label} all
                </button>
              ))}
              {picked.size > 0 && (
                <button type="button" onClick={() => setPicked(new Set())} className="min-h-11 rounded-lg border border-line px-3 text-[13.5px] font-semibold text-ink-2">
                  Clear all
                </button>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto rounded-xl border border-line p-2">
              {subject.chapters.map((c) => (
                <Check key={c.id} checked={picked.has(c.id)} onChange={(v) => toggle(c.id, v)}>
                  <span lang={subject.id === 'english' ? 'en' : undefined}>
                    {c.numberBn}. {c.titleBn}
                  </span>
                  <span className="ml-2 text-[13px] text-ink-3">
                    p. {c.bookPages[0]}–{c.bookPages[1]}
                    {isChapterLive(subject.id, c.id) ? ' · in app' : ''}
                  </span>
                </Check>
              ))}
            </div>
          </div>
        )}

        {mode === 'custom' && (
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            <Field label="Task title">
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="E.g. Do Exercise 1–4 in your notebook" className={input} />
            </Field>
            {subject && (
              <Field label="Chapter (optional)">
                <select value={customChapter} onChange={(e) => setCustomChapter(e.target.value)} className={input}>
                  <option value="">No chapter</option>
                  {subject.chapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.numberBn}. {c.titleBn}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2">
        {step(students.length > 1 ? 4 : 3, 'Due date')}
        <div className="flex flex-wrap items-center gap-2">
          {dueChips.map((c) => (
            <Chip key={c.label} on={due === c.value} onClick={() => setDue(c.value)}>
              {c.label}
            </Chip>
          ))}
          <input type="date" value={due} min={today} onChange={(e) => setDue(e.target.value)} aria-label="Due date" className={`${input} w-auto`} />
        </div>
        {multiPerStudent && due && (
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Due dates for multiple tasks">
            <Chip on={spread} onClick={() => setSpread(true)}>
              One per day
            </Chip>
            <Chip on={!spread} onClick={() => setSpread(false)}>
              All same day
            </Chip>
          </div>
        )}
      </div>

      <Field label="Note for student (optional)">
        <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={2} placeholder="E.g. Look at the diagrams carefully before answering." className={`${input} py-2`} />
      </Field>

      {preview && (
        <div className="rounded-xl bg-paper p-3 text-[14px]">
          <p className="font-semibold">
            {who.size > 1 ? `${total} tasks total for ${plans.filter((p) => p.rows.length).length} students` : `${total} ${total === 1 ? 'task' : 'tasks'}`}
            {skippedTotal > 0 && <span className="font-normal text-ink-3"> · {skippedTotal} skipped (already passed or assigned)</span>}
          </p>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-ink-2">
            {preview.rows.slice(0, 12).map((r, i) => (
              <li key={i}>
                {r.title_bn}
                <span className="text-ink-3"> · {r.due_date ? formatDay(r.due_date) : 'No due date'}</span>
              </li>
            ))}
          </ol>
          {preview.rows.length > 12 && <p className="mt-1 text-ink-3">+{preview.rows.length - 12} more</p>}
          {who.size > 1 && <p className="mt-1 text-[13px] text-ink-3">Showing {students.find((s) => s.id === preview.id)?.display_name}’s list; each student's passed or already-assigned items are skipped.</p>}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={act.busy} className={btnPrimary}>
          {act.busy ? 'Assigning…' : total > 1 ? `Assign ${total} tasks` : 'Assign work'}
        </button>
      </div>
      {act.done && <Note>{act.done}</Note>}
      <ErrorText error={act.error} />
      <ErrorText error={error} onRetry={reload} />
    </form>
  );
}
