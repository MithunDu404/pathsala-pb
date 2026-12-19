import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { getLessonRef } from '../content/registry';
import type { Profile } from '../lib/cloud/session';
import { answerPhoto, mentorAction, passes, submissions, type StoredResult, type Submission } from './api';
import { lessonName, openRefusals, questionLabel } from './insight';
import { useConfirm } from '../components/ConfirmDialog';
import Lightbox from '../components/Lightbox';
import RichText from '../components/RichText';
import { btn, btnSm, btnSmDanger, card, Empty, ErrorText, Loading, useAction, useLoad, useMore, when } from './ui';

const LIMIT = 100;

function questionText(lessonId: string, questionId: string): string {
  return getLessonRef(lessonId)?.lesson.assignment.questions.find((q) => q.id === questionId)?.promptBn ?? questionId;
}

function AnswerPhotos({ r, studentId }: { r: StoredResult; studentId: string }) {
  const [urls, setUrls] = useState<string[] | null>(null);
  const [error, setError] = useState('');
  const [big, setBig] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const paths = r.photoPaths;
  const key = paths?.join('|') ?? '';
  useEffect(() => {
    if (!paths?.length) return;
    let live = true;
    let made: string[] = [];
    void Promise.allSettled(paths.map((p) => answerPhoto(studentId, p))).then((list) => {
      made = list.flatMap((x) => (x.status === 'fulfilled' ? [x.value] : []));
      if (!live) return made.forEach((u) => URL.revokeObjectURL(u));
      setUrls(made);
      const failed = list.find((x) => x.status === 'rejected');
      if (failed) {
        console.error('Answer photos could not be opened.', failed.reason);
        setError(`${list.length - made.length} photo(s) could not be opened (${failed.reason instanceof Error ? failed.reason.message : String(failed.reason)}).`);
      }
    });
    return () => {
      live = false;
      made.forEach((u) => URL.revokeObjectURL(u));
    };
    // By content: a reload brings the same paths in a new array, and the photos on screen must survive it.
  }, [key, tries]);

  if (r.photos === 0) return null;
  if (!paths) return <p className="mt-1 text-[13.5px] text-ink-3">Answer photos: {r.photos} (photos were not saved then)</p>;
  return (
    <div className="mt-2">
      {paths.length < r.photos && <p className="text-[13.5px] text-ink-3">{r.photos - paths.length} photo(s) were not saved when this was graded.</p>}
      <ErrorText
        error={error}
        onRetry={() => {
          setError('');
          setUrls(null);
          setTries((n) => n + 1);
        }}
      />
      {paths.length > 0 && !urls && !error && <p className="text-[13.5px] text-ink-3">Loading photos…</p>}
      {urls && (
        <div className="flex flex-wrap gap-2">
          {urls.map((u, i) => (
            <button key={u} type="button" onClick={() => setBig(u)} aria-label={`View photo ${i + 1} larger`}>
              <img src={u} alt="" className="h-40 w-32 rounded-lg border border-line object-cover" />
            </button>
          ))}
        </div>
      )}
      {big && <Lightbox src={big} alt="Student's answer photo" closeLabel="Close" onClose={() => setBig(null)} />}
    </div>
  );
}

function SubmissionCard({ s, first, canAccept, onAccept, busy }: { s: Submission; first: boolean; canAccept: (questionId: string) => boolean; onAccept: (questionId: string) => void; busy: boolean }) {
  const [open, setOpen] = useState(first);
  const right = s.results.filter((r) => r.pass).length;
  return (
    <li className={card}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex min-h-11 w-full flex-wrap items-baseline justify-between gap-2 text-left">
        <span className="font-semibold">
          <span aria-hidden className="mr-2 inline-block w-3 text-[12px] text-ink-3">
            {open ? '▼' : '▶'}
          </span>
          {lessonName(s.lesson_id)}
        </span>
        <span className="text-[14px] text-ink-3">
          {when(s.created_at)} · try {s.attempt} ·{' '}
          <span className={s.lesson_passed ? 'font-semibold text-ok-ink' : 'text-ink-2'}>
            {right}/{s.results.length} right{s.lesson_passed ? ' · passed' : ''}
          </span>
        </span>
      </button>
      {open && <p className="mt-1 text-[12.5px] text-ink-3">Examiner: {s.model}</p>}
      {open && (
        <ol className="mt-3 space-y-3">
          {s.results.map((r) => (
            <li key={r.questionId} className={`rounded-lg border-l-4 bg-paper p-3 ${r.pass ? 'border-ok' : 'border-wrong'}`}>
              <p className={`text-[14px] font-semibold ${r.pass ? 'text-ok-ink' : 'text-wrong-ink'}`}>
                {questionLabel(r.questionId)} · {r.acceptedByMentor ? 'Counted as right by you ✓' : r.pass ? 'Right ✓' : 'Not right ✗'}
              </p>
              <RichText text={questionText(s.lesson_id, r.questionId)} className="mt-1 text-[14.5px] text-ink-2" />
              <p className="mt-2 text-[13px] font-semibold text-ink-3">Student's answer</p>
              {r.answerText.trim() ? <p className="mt-1 whitespace-pre-line text-[15px]">{r.answerText}</p> : r.photos === 0 && <p className="mt-1 text-[14px] text-ink-3">(no text written)</p>}
              <AnswerPhotos r={r} studentId={s.user_id} />
              <p className="mt-3 text-[13px] font-semibold text-ink-3">Examiner's feedback</p>
              {r.readBn && <p className="mt-1 text-[14px] text-ink-2">Examiner read: {r.readBn}</p>}
              {r.photoIssueBn && <p className="mt-1 text-[14px] text-hint-ink">Photo issue: {r.photoIssueBn}</p>}
              {r.goodBn && <p className="mt-1 text-[14px] text-ok-ink">Good: {r.goodBn}</p>}
              {r.mistakesBn.length > 0 && (
                <ul className="mt-1 list-disc pl-5 text-[14px] text-wrong-ink">
                  {r.mistakesBn.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              )}
              {r.feedbackBn && <p className="mt-1 text-[14px] text-ink-2">Summary: {r.feedbackBn}</p>}
              {!r.pass && canAccept(r.questionId) && (
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <button type="button" disabled={busy} onClick={() => onAccept(r.questionId)} className={btnSm}>
                    Count as right
                  </button>
                  <span className="text-[13px] text-ink-3">Tap if the AI misread it, so the student won't have to redo it.</span>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}

export default function WorkTab({ student }: { student: Profile }) {
  const { data, error, reload } = useLoad(async () => {
    const [subs, p] = await Promise.all([submissions(student.id, LIMIT), passes([student.id])]);
    return { subs, p };
  }, [student.id]);
  const act = useAction();
  const [confirm, dialog] = useConfirm();
  const [params, setParams] = useSearchParams();
  const lesson = params.get('lesson') ?? '';
  const setLesson = (id: string) => setParams(id ? { lesson: id } : {}, { replace: true });
  const [onlyWrong, setOnlyWrong] = useState(false);
  const matching = (data?.subs ?? []).filter((s) => (!lesson || s.lesson_id === lesson) && (!onlyWrong || s.results.some((r) => !r.pass)));
  const { shown, left, more } = useMore(matching, 15, `${lesson}|${onlyWrong}`);
  if (!data) return error ? <ErrorText error={error} onRetry={reload} /> : <Loading />;

  const refusals = openRefusals(data.subs, new Set(data.p.map((p) => p.lesson_id)));
  const lessonsWithWork = [...new Set([...data.subs.map((s) => s.lesson_id), ...(lesson ? [lesson] : [])])];

  async function accept(s: Submission, questionId: string) {
    const ok = await confirm({
      title: 'Count this answer as right?',
      body: `${questionLabel(questionId)} will be marked as passed, so the student won't have to redo it. If all other questions are right, the lesson will pass too.`,
      confirm: 'Count as right',
    });
    if (ok && (await act.run(() => mentorAction({ action: 'acceptAnswer', id: student.id, lessonId: s.lesson_id, questionId })))) reload();
  }

  async function reopen(lessonId: string) {
    const ok = await confirm({
      title: 'Reopen this lesson?',
      body: `“${lessonName(lessonId)}”: the pass, past submissions, and answer photos will be deleted. The student will have to submit the whole lesson again.`,
      confirm: 'Reopen lesson',
      tone: 'danger',
    });
    if (!ok) return;
    if (await act.run(() => mentorAction({ action: 'reopenLesson', id: student.id, lessonId }))) {
      if (lesson === lessonId) setLesson('');
      reload();
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <section className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg">Submitted work</h2>
          <select aria-label="Filter by lesson" value={lesson} onChange={(e) => setLesson(e.target.value)} className="min-h-11 w-full rounded-lg sm:w-auto sm:max-w-full border border-line-strong bg-card px-2 text-[16px]">
            <option value="">All lessons</option>
            {lessonsWithWork.map((id) => (
              <option key={id} value={id}>
                {lessonName(id)}
              </option>
            ))}
          </select>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-[14.5px] text-ink-2">
            <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} className="size-5 accent-[var(--subject-science)]" />
            Only with mistakes
          </label>
        </div>
        <ErrorText error={error} onRetry={reload} />
        <ErrorText error={act.error} />
        {data.subs.length === 0 && <Empty title="No submissions yet">When the student submits work at the end of a lesson, the AI examiner's results will appear here.</Empty>}
        {data.subs.length > 0 && shown.length === 0 && (
          <Empty title="No matching submissions">
            <button
              type="button"
              onClick={() => {
                setLesson('');
                setOnlyWrong(false);
              }}
              className={btnSm}
            >
              Show all submissions
            </button>
          </Empty>
        )}
        <ul className="space-y-2">
          {shown.map((s, i) => (
            <SubmissionCard
              key={s.id}
              s={s}
              first={i === 0}
              busy={act.busy}
              canAccept={(q) => refusals.get(`${s.lesson_id}|${q}`) === s.id}
              onAccept={(q) => void accept(s, q)}
            />
          ))}
        </ul>
        {left > 0 && (
          <button type="button" onClick={more} className={`${btn} w-full`}>
            Show more ({left} left)
          </button>
        )}
        {left === 0 && data.subs.length === LIMIT && <p className="text-center text-[13.5px] text-ink-3">Showing the last {LIMIT} submissions.</p>}
      </section>
      <section className="min-w-0 space-y-3">
        <h2 className="text-lg">Lessons passed ({data.p.length})</h2>
        {data.p.length === 0 && <p className="text-[14.5px] text-ink-3">No lessons passed yet.</p>}
        <ul className="space-y-2">
          {data.p.map((p) => (
            <li key={p.lesson_id} className={card}>
              <p className="text-[14.5px] font-semibold">{lessonName(p.lesson_id)}</p>
              <p className="text-[13.5px] text-ink-3">
                {when(p.passed_at)} · {p.attempts} tries · <span aria-label={`${p.stars} stars`}>{'★'.repeat(p.stars)}</span>
              </p>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => setLesson(p.lesson_id)} className={btnSm}>
                  View submissions
                </button>
                <button type="button" disabled={act.busy} onClick={() => void reopen(p.lesson_id)} className={btnSmDanger}>
                  Reopen lesson
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
      {dialog}
    </div>
  );
}
