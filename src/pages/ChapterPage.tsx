import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { getChapter, getSubject } from '../content/catalog';
import { getChapterContent } from '../content/registry';
import { useStore } from '../state/store';
import { hasMistakes, isLessonUnlocked } from '../state/progress';
import { toBnDigits } from '../lib/bn';
import { subjectStyle } from '../lib/subjectTheme';
import BookPageModal from '../components/BookPageModal';
import Sheet from '../components/Sheet';
import Icon from '../components/Icon';
import { Kite } from '../components/play/art';
import Character from '../components/play/Character';
import NotFoundPage from './NotFoundPage';

export default function ChapterPage() {
  const { subjectId, chapterId } = useParams();
  const subject = getSubject(subjectId);
  const chapter = getChapter(subjectId, chapterId);
  const { state } = useStore();
  const [bookOpen, setBookOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  if (!subject || !chapter) return <NotFoundPage />;

  const content = getChapterContent(subject.id, chapter.id);
  const lessons = content?.lessons ?? [];
  const now = lessons.find((l) => !state.completedLessons[l.id] && isLessonUnlocked(state, l.id));

  return (
    <div style={subjectStyle(subject.id)} className="space-y-6">
      <div>
        <Link to={`/subject/${subject.id}`} className="inline-flex min-h-11 items-center font-semibold">← {subject.titleBn}</Link>
        <p><span className="label paper paper-accent">অধ্যায় {chapter.numberBn}</span></p>
        <h1 className="mt-2.5 text-[34px] leading-tight sm:text-[46px]" lang={subject.id === 'english' ? 'en' : undefined}>{chapter.titleBn}</h1>
        <p>
          {chapter.titleEn} · পৃষ্ঠা {toBnDigits(chapter.bookPages[0])}–{toBnDigits(chapter.bookPages[1])}
        </p>
      </div>

      {!content ? (
        <section className="paper flex items-end gap-4 px-5 pt-6 text-ink">
          <div className="flex-1 self-center pb-5">
            <p className="font-display text-2xl font-bold">শীঘ্রই আসছে</p>
            <p className="text-ink-2">এই অধ্যায়ের পাঠ তৈরি হচ্ছে। ততক্ষণ স্কুলের বই থেকে পড়ে নাও।</p>
          </div>
          <Character who="pal" act="search" className="h-[170px] shrink-0" />
        </section>
      ) : (
        <>
          <div className="flex gap-2">
            <button type="button" onClick={() => setBookOpen(true)} className="play-card flex min-h-12 items-center gap-1.5 rounded-[12px_8px_13px_7px] bg-card px-4 text-[15.5px] font-semibold text-ink">
              <Icon name="book" size={19} /> বইয়ের পাতা
            </button>
            <button type="button" onClick={() => setGlossaryOpen(true)} className="play-card flex min-h-12 items-center gap-1.5 rounded-[12px_8px_13px_7px] bg-card px-4 text-[15.5px] font-semibold text-ink" disabled={!content.glossary.length}>
              <Icon name="notes" size={19} /> শব্দকোষ
            </button>
          </div>

          <ol className="paper string px-3 py-3 text-ink sm:px-6">
            {lessons.map((lesson, i) => {
              const done = state.completedLessons[lesson.id];
              const open = isLessonUnlocked(state, lesson.id);
              const work = state.lessonWork[lesson.id];
              const status = done
                ? `পাস · ${'★'.repeat(done.stars)}`
                : !open
                  ? 'আগের পাঠের কাজে পাস করলে খুলবে'
                  : work?.attempts
                    ? hasMistakes(work)
                      ? 'কাজ জমা দিয়েছ · ভুলগুলো ঠিক করা বাকি'
                      : 'কিছু উত্তর ঠিক হয়েছে · বাকি প্রশ্নগুলো করো'
                    : `${toBnDigits(lesson.cards.length)} পাতা · শেষে ${toBnDigits(lesson.assignment.questions.length)}টা প্রশ্নের কাজ`;
              const badge = (
                <span
                  className={`grid size-[46px] shrink-0 place-items-center rounded-[16px_12px_17px_11px] font-display text-[20px] font-bold ${lesson === now ? 'badge-now' : ''} ${
                    done ? 'bg-ok text-card' : open ? 'bg-[var(--accent)] text-card' : 'bg-muted text-ink-3'
                  }`}
                >
                  {done ? <Icon name="check" size={20} /> : open ? toBnDigits(i + 1) : <Icon name="lock" size={18} />}
                </span>
              );
              const text = (
                <span className="min-w-0 flex-1">
                  <span className={`block font-display text-[19px] font-bold leading-snug ${open ? '' : 'text-ink-3'}`}>{lesson.titleBn}</span>
                  <span className={`block text-[13.5px] ${done ? 'text-ok-ink' : 'text-ink-3'}`}>{status}</span>
                </span>
              );
              return (
                <li key={lesson.id}>
                  {open ? (
                    <Link to={`/lesson/${lesson.id}`} className={`flex items-center gap-3.5 py-3 ${lesson === now ? 'now-row' : ''}`}>
                      {badge}
                      {text}
                      {lesson === now ? <Kite className="h-14 w-9 shrink-0 rotate-12" /> : <Icon name="next" size={18} className="text-ink-3" />}
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3.5 py-3" aria-disabled="true">
                      {badge}
                      {text}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          <BookPageModal open={bookOpen} onClose={() => setBookOpen(false)} subjectId={subject.id} pages={chapter.bookPages} />
          <Sheet open={glossaryOpen} onClose={() => setGlossaryOpen(false)} title="শব্দকোষ">
            <dl className="space-y-3">
              {content.glossary.map((term) => (
                <div key={term.id} className="border-b border-line pb-3">
                  <dt className="font-semibold">
                    {term.termBn} {term.termEn && <span lang="en" className="font-normal text-ink-3">({term.termEn})</span>}
                  </dt>
                  <dd className="text-ink-2">{term.meaningBn}</dd>
                </div>
              ))}
            </dl>
          </Sheet>
        </>
      )}
    </div>
  );
}
