import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { getLessonRef, type LessonRef } from '../content/registry';
import { getSnapshot, logSession, markCardViewed, useStore } from '../state/store';
import { blockingLessonId, isLessonUnlocked, tutorAllowed } from '../state/progress';
import { useAuth } from '../lib/cloud/session';
import { toBnDigits } from '../lib/bn';
import { subjectStyle } from '../lib/subjectTheme';
import BookPageModal from '../components/BookPageModal';
import VoiceTutorSheet from '../components/VoiceTutorSheet';
import ExplainCardView from '../components/cards/ExplainCardView';
import WorkedCardView from '../components/cards/WorkedCardView';
import Icon from '../components/Icon';
import { preloadVisual } from '../components/visuals';
import Sky, { skyOf } from '../components/play/Sky';
import Character from '../components/play/Character';
import { DidiFace, Kite } from '../components/play/art';
import NotFoundPage from './NotFoundPage';

function initialIndex(ref: LessonRef, requested: string | null): number {
  const asked = requested === null ? NaN : Number(requested);
  if (Number.isInteger(asked) && asked >= 0 && asked < ref.lesson.cards.length) return asked;
  const { state } = getSnapshot();
  const last = state.lastVisited;
  if (last?.lessonId === ref.lesson.id && !state.completedLessons[ref.lesson.id]) return Math.min(last.cardIndex, ref.lesson.cards.length - 1);
  return 0;
}

function HeaderButton({ label, onClick, children, active }: { label: string; onClick: () => void; children: ReactNode; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid size-11 shrink-0 place-items-center rounded-full ${active ? 'bg-card text-[var(--accent)]' : 'hover:bg-white/15'}`}
    >
      {children}
    </button>
  );
}

export function LockedLesson({ refData, blocking }: { refData: LessonRef; blocking?: string }) {
  const blocker = getLessonRef(blocking);
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center p-4" style={subjectStyle(refData.subject.id)}>
      <Sky name={skyOf(refData.subject.id)} />
      <Character who="girl" act="point" className="-mb-2 h-[190px] self-center" />
      <div className="paper flex flex-col gap-4 px-6 pb-4 pt-7">
      <h1 className="flex items-center gap-2 text-[26px]">
        <Icon name="lock" size={26} className="shrink-0 text-ink-3" />
        {refData.lesson.titleBn}</h1>
      <p className="text-ink-2">
        এই পাঠ এখনও বন্ধ। আগে
        {blocker ? <strong> “{blocker.lesson.titleBn}” </strong> : ' আগের পাঠের '}
        শেষে দেওয়া কাজে পাস করো, তারপর এটা খুলবে।
      </p>
      {blocker && (
        <Link to={`/lesson/${blocker.lesson.id}`} className="btn-primary flex items-center justify-center bg-[var(--accent)]">
          ওই পাঠে যাও
        </Link>
      )}
      <Link to={`/chapter/${refData.subject.id}/${refData.chapter.id}`} className="min-h-12 py-3 text-center text-ink-3">
        অধ্যায়ে ফিরে যাও
      </Link>
      </div>
    </div>
  );
}

function Player({ refData }: { refData: LessonRef }) {
  const { lesson, subject, chapter } = refData;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { state } = useStore();
  const [index, setIndex] = useState(() => initialIndex(refData, params.get('c')));
  const [bookOpen, setBookOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  useAuth();
  const tutorOn = tutorAllowed();
  const started = useRef<Date | null>(null);
  const reachedEnd = useRef(false);
  const card = lesson.cards[index];
  const total = lesson.cards.length;
  const isLast = index === total - 1;
  const passed = Boolean(state.completedLessons[lesson.id]);

  useEffect(() => {
    markCardViewed(lesson.id, index, card.id);
    window.scrollTo({ top: 0 });
  }, [lesson.id, index, card.id]);

  useEffect(() => {
    preloadVisual(lesson.cards[index + 1]?.visual);
    preloadVisual(lesson.cards[index - 1]?.visual);
  }, [lesson.cards, index]);

  useEffect(() => {
    // Counts only while the page is on screen: a phone locked on a lesson is not study time.
    const start = () => (started.current ??= new Date());
    const flush = () => {
      if (!started.current) return;
      logSession({ subjectId: subject.id, chapterId: chapter.id, lessonId: lesson.id, startedAt: started.current, completed: reachedEnd.current });
      started.current = null;
    };
    const onVisibility = () => (document.visibilityState === 'hidden' ? flush() : start());
    if (document.visibilityState !== 'hidden') start();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [subject.id, chapter.id, lesson.id]);

  function next() {
    if (!isLast) return setIndex((i) => i + 1);
    reachedEnd.current = true;
    navigate(`/lesson/${lesson.id}/kaj`);
  }

  return (
    <div className="reading mx-auto flex min-h-dvh max-w-5xl flex-col" style={subjectStyle(subject.id)}>
      <Sky name={skyOf(subject.id)} />
      <header className="paper paper-accent strip-top">
        <div className="flex h-[52px] items-center gap-1 px-1.5">
          <HeaderButton label="অধ্যায়ে ফিরে যাও" onClick={() => navigate(`/chapter/${subject.id}/${chapter.id}`, { replace: true })}>
            <Icon name="back" />
          </HeaderButton>
          <p className="min-w-0 flex-1 truncate px-1 font-display text-[18px] font-bold">{lesson.titleBn}</p>
          <HeaderButton label="বইয়ের পাতা দেখো" onClick={() => setBookOpen(true)}>
            <Icon name="book" />
          </HeaderButton>
        </div>
        <div className="thread" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1} aria-label="পাঠের কতটা হলো">
          <i style={{ width: `${((index + 1) / total) * 100}%` }} />
          <span className="kite" style={{ left: `${((index + 1) / total) * 100}%` }}>
            <Kite />
          </span>
        </div>
      </header>

      <main className="flex-1 px-5 pb-[calc(var(--lesson-bar-h)+28px+env(safe-area-inset-bottom))] pt-9">
        <p className="text-[14px] font-semibold text-ink-3">
          পাতা {toBnDigits(index + 1)} / {toBnDigits(total)}
          {card.bookPage && <span className="font-normal"> · বই পৃ. {toBnDigits(card.bookPage)}</span>}
        </p>
        <div key={card.id} className="page-in">
          <h1 className="mb-4 mt-0.5 text-[28px] leading-tight sm:text-[34px]">{card.title}</h1>
          {card.kind === 'explain' ? <ExplainCardView card={card} /> : <WorkedCardView card={card} />}</div>
      </main>

      <nav className="paper strip-bottom safe-bottom">
        <div className="mx-auto flex h-[var(--lesson-bar-h)] max-w-5xl items-center gap-2 px-3">
          <button
            type="button"
            onClick={() => setIndex((i) => i - 1)}
            disabled={index === 0}
            aria-label="আগের পাতা"
            className="grid size-12 shrink-0 place-items-center rounded-xl border border-line text-ink-2 disabled:opacity-30"
          >
            <Icon name="back" />
          </button>
          {tutorOn && (
            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              aria-label="দিদিকে জিজ্ঞাসা করো"
              className="play-card flex h-[52px] shrink-0 items-center gap-2 rounded-[13px_9px_14px_8px] bg-[var(--sun)] pl-2 pr-3 font-semibold text-ink"
            >
              <DidiFace size={36} />
              <span className="max-[359px]:hidden">জিজ্ঞাসা</span>
            </button>
          )}
          <button type="button" onClick={next} className="btn-primary flex flex-1 items-center justify-center gap-1 bg-[var(--accent)]">
            {isLast ? (passed ? 'পাঠের কাজ দেখো' : 'পাঠের কাজ শুরু করো') : 'পরের পাতা'}
            <Icon name="next" size={20} />
          </button>
        </div>
      </nav>

      <BookPageModal open={bookOpen} onClose={() => setBookOpen(false)} subjectId={subject.id} pages={lesson.bookPages} startPage={card.bookPage} />
      <VoiceTutorSheet
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        context={{ subjectId: subject.id, chapterId: chapter.id, lessonId: lesson.id, subjectTitle: subject.titleBn, chapterTitle: chapter.titleBn, lessonTitle: lesson.titleBn, card }}
      />
    </div>
  );
}

export default function LessonPlayer() {
  const { lessonId } = useParams();
  const [params] = useSearchParams();
  const { state } = useStore();
  const refData = getLessonRef(lessonId);
  if (!refData) return <NotFoundPage />;
  if (!isLessonUnlocked(state, refData.lesson.id)) return <LockedLesson refData={refData} blocking={blockingLessonId(state, refData.lesson.id)} />;
  return <Player key={`${refData.lesson.id}:${params.get('c') ?? ''}`} refData={refData} />;
}
