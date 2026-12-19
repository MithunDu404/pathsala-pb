import type { Bilingual } from '../../schemas/curriculum';
import RichText from '../RichText';

export default function BilingualPassage({ bilingual }: { bilingual: Bilingual }) {
  return (
    <div className="space-y-4">
      <ol className="space-y-3 border-l-[3px] border-[var(--subject-english)] pl-3">
        {bilingual.lines.map((line, i) => (
          <li key={i} className="space-y-0.5">
            <span lang="en" className="block text-[17.5px] text-ink"><RichText text={line.en} inline /></span>
            {line.pronBn && <span className="block text-[14.5px] leading-snug text-[var(--subject-english)]">উচ্চারণ: {line.pronBn}</span>}
            <RichText text={line.bn} inline className="block text-[15.5px] leading-relaxed text-ink-2" />
          </li>
        ))}
      </ol>
      <WordList title="বইয়ের Word nest" words={bilingual.vocab.filter((v) => v.meaningEn)} />
      <WordList title="আরও কিছু নতুন শব্দ" words={bilingual.vocab.filter((v) => !v.meaningEn)} />
    </div>
  );
}

function WordList({ title, words }: { title: string; words: Bilingual['vocab'] }) {
  if (words.length === 0) return null;
  return (
    <div className="rounded-xl bg-[var(--subject-english-tint)] px-3 py-2.5">
      <p className="pb-1 text-[13px] font-semibold tracking-wide text-ink-2">{title}</p>
      <dl className="divide-y divide-line">
        {words.map((v) => (
          <div key={v.word} className="py-2">
            <dt className="text-[16.5px]">
              <strong lang="en">{v.word}</strong> <span className="text-[14.5px] text-ink-3">({v.pronunciationBn})</span>
            </dt>
            <dd className="text-[15.5px] leading-snug">
              {v.meaningBn}
              {v.meaningEn && (
                <span lang="en" className="block text-[14.5px] text-ink-2">
                  Book: {v.meaningEn}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
