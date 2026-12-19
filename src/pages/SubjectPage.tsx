import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { getSubject, type Term } from '../content/catalog';
import { isChapterLive } from '../content/registry';
import { useStore } from '../state/store';
import { chapterProgress } from '../state/progress';
import { toBnDigits } from '../lib/bn';
import { subjectStyle } from '../lib/subjectTheme';
import ProgressBar from '../components/ProgressBar';
import { SubjectArt } from '../components/play/art';
import NotFoundPage from './NotFoundPage';

const TERM_LABEL: Record<Term, string> = { 1: '১ম পর্যায়', 2: '২য় পর্যায়', 3: '৩য় পর্যায়' };

export default function SubjectPage() {
  const { subjectId } = useParams();
  const subject = getSubject(subjectId);
  const { state } = useStore();
  const [term, setTerm] = useState<Term | null>(null);
  if (!subject) return <NotFoundPage />;

  const hasTerms = subject.chapters.some((c) => c.term);
  const chapters = term ? subject.chapters.filter((c) => c.term === term) : subject.chapters;

  return (
    <div style={subjectStyle(subject.id)} className="space-y-6">
      <div className="art-host flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <Link to="/" className="inline-flex min-h-11 items-center font-semibold">← হোম</Link>
          <h1 className="text-[36px] leading-tight sm:text-[48px]">{subject.titleBn}</h1>
          <p lang={subject.id === 'english' ? 'en' : undefined}>{subject.bookTitle} · অষ্টম শ্রেণি</p>
        </div>
        <SubjectArt id={subject.id} className="w-[132px] shrink-0 sm:w-[200px]" />
      </div>

      {hasTerms && (
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="পর্যায় বেছে নাও">
          {([null, 1, 2, 3] as const).map((t) => (
            <button
              key={String(t)}
              type="button"
              onClick={() => setTerm(t)}
              aria-pressed={term === t}
              className={`min-h-12 shrink-0 rounded-[12px_8px_13px_7px] px-4 text-[15.5px] font-semibold ${term === t ? 'bg-[var(--accent)] text-card' : 'bg-card text-ink'}`}
            >
              {t ? TERM_LABEL[t] : 'সব অধ্যায়'}
            </button>
          ))}
        </div>
      )}

      <ol className="paper divide-y divide-line px-4 py-3 text-ink sm:px-6">
        {chapters.map((chapter) => {
          const live = isChapterLive(subject.id, chapter.id);
          const p = chapterProgress(state, subject.id, chapter.id);
          return (
            <li key={chapter.id}>
              <Link
                to={`/chapter/${subject.id}/${chapter.id}`}
                className="flex items-center gap-3.5 py-3.5"
              >
                <span className={`grid size-12 shrink-0 place-items-center rounded-[14px_9px_15px_8px] font-display text-[18px] font-bold ${live ? '-rotate-3 bg-[var(--accent)] text-card' : 'bg-muted text-ink-3'}`}>
                  {p.total > 0 && p.done === p.total ? '✓' : chapter.numberBn}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block leading-snug ${live ? 'font-display text-[20px] font-bold' : 'font-semibold text-ink-2'}`} lang={subject.id === 'english' ? 'en' : undefined}>
                    {chapter.titleBn}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-ink-3">
                    <span>পৃষ্ঠা {toBnDigits(chapter.bookPages[0])}–{toBnDigits(chapter.bookPages[1])}</span>
                    {chapter.term && <span>· {TERM_LABEL[chapter.term]}</span>}
                    {!live && <span>· শীঘ্রই আসছে</span>}
                  </span>
                  {live && (
                    <span className="mt-2 block">
                      <ProgressBar ratio={p.ratio} label={`${chapter.titleBn} অগ্রগতি`} />
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
