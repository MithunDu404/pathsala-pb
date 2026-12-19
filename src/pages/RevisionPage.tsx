import { Link } from 'react-router';
import { allLessonIds, getLessonRef } from '../content/registry';
import { useStore } from '../state/store';
import { toBnDigits } from '../lib/bn';
import { subjectStyle } from '../lib/subjectTheme';
import Icon from '../components/Icon';
import RichText from '../components/RichText';
import Character from '../components/play/Character';

export default function RevisionPage() {
  const { state } = useStore();
  const passed = allLessonIds()
    .filter((id) => state.completedLessons[id])
    .map((id) => getLessonRef(id)!)
    .map((ref) => ({ ref, notes: ref.lesson.cards.flatMap((c, i) => (c.kind === 'explain' && c.keyIdeaBn ? [{ i, title: c.title, text: c.keyIdeaBn }] : [])) }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[38px] leading-tight">রিভিশন</h1>
        <p className="mt-1">যে পাঠগুলোতে পাস করেছ, তাদের “মনে রাখো” কথাগুলো এক জায়গায়। পরীক্ষার আগে একবার পড়ে নাও।</p>
      </div>

      {passed.length === 0 ? (
        <div className="paper flex items-end gap-4 px-5 pt-6">
          <p className="flex-1 self-center pb-5 text-ink-2">এখনও কোনো পাঠের কাজে পাস করোনি। প্রথম পাঠ শেষ করে কাজ জমা দিলে এখানে তার মূল কথাগুলো আসবে।</p>
          <Character who="girl" act="point" className="h-[170px] shrink-0" />
        </div>
      ) : (
        passed.map(({ ref, notes }) => (
          <section key={ref.lesson.id} style={subjectStyle(ref.subject.id)} className="paper px-5 pb-6 pt-6">
            <p className="text-[14px] font-semibold text-[var(--accent)]">
              {ref.subject.titleBn} · {ref.chapter.titleBn}
            </p>
            <h2 className="mb-3 text-[24px] leading-tight">{ref.lesson.titleBn}</h2>
            <ol className="space-y-3">
              {notes.map((n, k) => (
                <li key={n.i} className="grid grid-cols-[1.5rem_1fr_auto] gap-x-2">
                  <span className="font-display text-[18px] font-bold text-[var(--accent)]">{toBnDigits(k + 1)}.</span>
                  <RichText text={n.text} className="min-w-0 text-[16.5px] leading-relaxed" />
                  <Link to={`/lesson/${ref.lesson.id}?c=${n.i}`} aria-label={`পাতাটা খোলো: ${n.title}`} className="grid size-11 place-items-center rounded-full text-[var(--accent)]">
                    <Icon name="next" size={18} />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))
      )}
    </div>
  );
}
