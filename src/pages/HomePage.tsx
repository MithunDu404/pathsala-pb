import { useState } from 'react';
import { Link } from 'react-router';
import { SUBJECTS } from '../content/catalog';
import { getLessonRef } from '../content/registry';
import { dismissLoadError, useStore } from '../state/store';
import { hasMistakes, isLessonUnlocked, nextLessonId, pendingAssignment, subjectProgress, tutorAllowed } from '../state/progress';
import { toBnDigits } from '../lib/bn';
import { subjectStyle } from '../lib/subjectTheme';
import ProgressBar from '../components/ProgressBar';
import Icon from '../components/Icon';
import TaskItem, { sortOpenTasks } from '../components/TaskItem';
import { isCloud } from '../lib/cloud/client';
import { useAuth } from '../lib/cloud/session';
import { istToday, timingOf, useTaskCache, type Task } from '../lib/cloud/tasks';
import Notice from '../components/Notice';
import { syncNow, useSyncStatus } from '../lib/cloud/sync';
import Character from '../components/play/Character';
import Scraps from '../components/play/Scraps';
import { SubjectArt } from '../components/play/art';

/** Didi stands on the first card, greets him and jokes when tapped (a schoolgirl does it when Didi is turned off for him). */
function Greeting({ hasTasks }: { hasTasks: boolean }) {
  const { state } = useStore();
  const [joke, setJoke] = useState<string | null>(null);
  const next = nextLessonId(state);
  const started = Object.keys(state.completedLessons).length > 0 || Boolean(state.lastVisited);
  const words = !next
    ? 'সব পাঠ শেষ! দারুণ করেছ!'
    : hasMistakes(state.lessonWork[next])
      ? 'একটু ভুল আছে। চলো, ঠিক করে ফেলি!'
      : hasTasks
        ? 'তোমার জন্য কাজ এসেছে। চলো, দেখি!'
        : started
          ? 'আবার এসেছ! চলো, বাকিটা পড়ি।'
          : 'এসো এসো! চলো, পড়া শুরু করি।';
  return (
    <div className="relative z-10 -mb-9 flex items-center justify-end gap-5 pr-3 sm:pr-10">
      <p key={joke ?? words} className="bubble bubble-in max-w-[230px] sm:max-w-[320px] sm:text-[23px]" aria-live="off">
        {joke ?? words}
      </p>
      <Character who={tutorAllowed() ? 'didi' : 'girl'} act={next ? 'wave' : 'cheer'} onSay={setJoke} className="h-[216px] shrink-0 sm:h-[250px]" />
    </div>
  );
}

/** Tasks the parent or teacher gave (cloud mode): the open ones, most urgent first. */
function CloudTasks({ userId, open }: { userId: string; open: Task[] }) {
  if (!open.length) return null;
  const today = istToday();
  const late = open.filter((t) => timingOf(t, today) === 'overdue').length;
  const dueToday = open.filter((t) => timingOf(t, today) === 'today').length;
  const summary = [late && `${toBnDigits(late)}টায় দেরি`, dueToday && `আজ ${toBnDigits(dueToday)}টা`].filter(Boolean).join(' · ');
  return (
    <section className="paper px-4 pb-6 pt-5 text-ink sm:px-6">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="text-[22px]">
          তোমার কাজ
          {summary && <span className={`ml-2 text-[14px] font-semibold ${late ? 'text-wrong-ink' : 'text-ink-3'}`}>{summary}</span>}
        </h2>
        <Link to="/tasks" className="flex min-h-11 shrink-0 items-center text-[14.5px] font-semibold text-[var(--red)]">
          সব কাজ ({toBnDigits(open.length)}) →
        </Link>
      </div>
      <ul className="space-y-3">
        {open.slice(0, 3).map((t, i) => (
          <TaskItem key={t.id} task={t} userId={userId} primary={i === 0} />
        ))}
      </ul>
    </section>
  );
}

function TaskCard({ hide }: { hide: Set<string> }) {
  const { state } = useStore();
  const assigned = isCloud() ? undefined : pendingAssignment(state);
  const assignedOpen = assigned?.lessonId && isLessonUnlocked(state, assigned.lessonId) ? assigned : undefined;
  const ref = getLessonRef(assignedOpen?.lessonId ?? nextLessonId(state));
  if (ref && hide.has(ref.lesson.id)) return null;

  if (!ref) {
    return (
      <section className="paper px-5 pb-6 pt-7 text-ink">
        <p className="font-display text-xl font-bold">তৈরি হওয়া সব পাঠ শেষ</p>
        <p className="text-ink-2">নতুন অধ্যায় শীঘ্রই আসছে। ততক্ষণ রিভিশন থেকে “মনে রাখো” কথাগুলো পড়ে নাও।</p>
      </section>
    );
  }

  const work = state.lessonWork[ref.lesson.id];
  const lastPage = state.lastVisited?.lessonId === ref.lesson.id ? state.lastVisited.cardIndex : -1;
  const atWork = Boolean(work?.attempts) || lastPage === ref.lesson.cards.length - 1;
  const action = atWork ? (work?.attempts ? (hasMistakes(work) ? 'ভুলগুলো ঠিক করো' : 'বাকি প্রশ্নগুলো করো') : 'পাঠের কাজ জমা দাও') : lastPage > 0 ? 'যেখানে ছিলে সেখান থেকে' : 'পড়া শুরু করো';

  return (
    <section style={subjectStyle(ref.subject.id)} className="paper px-5 pb-6 pt-6 text-ink sm:px-8">
      <p className="text-[15px] font-semibold text-[var(--accent)]">{assignedOpen ? 'আজকের কাজ' : 'এবার পড়বে'}</p>
      <h2 className="mt-0.5 text-[28px] leading-tight sm:text-[34px]">{ref.lesson.titleBn}</h2>
      <p className="mt-0.5 text-[15px] text-ink-3">
        {ref.subject.titleBn} · অধ্যায় {ref.chapter.numberBn} {ref.chapter.titleBn} · পাঠ {toBnDigits(ref.index + 1)}
      </p>
      {assignedOpen?.noteBn && <p className="mt-2 text-[15.5px] text-ink-2">{assignedOpen.noteBn}</p>}
      <Link to={atWork ? `/lesson/${ref.lesson.id}/kaj` : `/lesson/${ref.lesson.id}`} className="btn-primary btn-red mt-4 flex items-center justify-center gap-1">
        {action} <Icon name="next" size={20} />
      </Link>
    </section>
  );
}

export default function HomePage() {
  const { state, loadError } = useStore();
  const auth = useAuth();
  const userId = auth.kind === 'signedIn' ? auth.userId : null;
  const cache = useTaskCache(userId);
  const sync = useSyncStatus();
  const open = cache ? sortOpenTasks(cache.tasks) : [];
  const shownLessons = new Set(open.slice(0, 3).flatMap((t) => (t.lesson_id ? [t.lesson_id] : [])));
  return (
    <div className="space-y-8">
      <Scraps mode="drift" className="fixed inset-0 -z-[5] h-full w-full" />
      {loadError && <Notice action={{ label: 'ঠিক আছে', onClick: dismissLoadError }}>{loadError}</Notice>}
      {userId && sync.kind === 'error' && (
        <Notice action={{ label: 'আবার চেষ্টা করো', onClick: () => void syncNow() }}>{sync.message} তোমার পড়া এই ফোনে রাখা আছে।</Notice>
      )}
      <div>
        <Greeting hasTasks={open.length > 0} />
        <div className="space-y-8">
          {userId && <CloudTasks userId={userId} open={open} />}
          <TaskCard hide={shownLessons} />
        </div>
      </div>
      <section>
        <h2 className="label paper paper-sun mb-4 text-ink">কী পড়বে?</h2>
        <ul className="grid gap-5 md:grid-cols-3">
          {SUBJECTS.map((subject) => {
            const p = subjectProgress(state, subject.id);
            return (
              <li key={subject.id} style={subjectStyle(subject.id)}>
                <Link to={`/subject/${subject.id}`} className="paper paper-2 play-card art-host flex h-full items-center gap-4 py-4 pl-3 pr-4 text-ink md:flex-col md:items-stretch md:gap-2 md:px-5 md:pb-6">
                  <span data-sky={subject.id} className="subject-panel">
                    <SubjectArt id={subject.id} className="w-full" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block">
                      <span className="block font-display text-[23px] font-bold leading-tight text-[var(--accent)]">{subject.titleBn}</span>
                      {subject.bookTitle !== subject.titleBn && (
                        <span className="block truncate text-[14px] text-ink-3" lang={subject.id === 'english' ? 'en' : undefined}>
                          {subject.bookTitle}
                        </span>
                      )}
                    </span>
                    <span className="mt-2 flex items-center gap-3">
                      <ProgressBar ratio={p.ratio} label={`${subject.titleBn} অগ্রগতি`} />
                      <span className="shrink-0 text-[14px] text-ink-2">{p.total ? `${toBnDigits(p.done)}/${toBnDigits(p.total)} পাঠ` : `${toBnDigits(subject.chapters.length)} অধ্যায়`}</span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
