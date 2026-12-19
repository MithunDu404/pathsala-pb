import { SUBJECTS } from '../content/catalog';
import { getLessonRef } from '../content/registry';
import { useStore } from '../state/store';
import { subjectProgress, totalStars } from '../state/progress';
import { bnDate, bnMinutes, toBnDigits } from '../lib/bn';
import { computeStreak } from '../lib/srs';
import { subjectStyle } from '../lib/subjectTheme';
import ProgressBar from '../components/ProgressBar';
import Icon from '../components/Icon';
import Character from '../components/play/Character';

export default function ProgressPage() {
  const { state, events } = useStore();
  const sessions = events.filter((e) => e.type === 'study_session');
  const submissions = events.filter((e) => e.type === 'assignment_submission');
  const totalSec = sessions.reduce((s, e) => s + e.durationSec, 0);
  const passedLessons = Object.keys(state.completedLessons).length;

  const stats = [
    { label: 'পাস করা পাঠ', note: 'bg-[#ffcf33] -rotate-1', value: toBnDigits(passedLessons) },
    { label: 'তারা', note: 'bg-[#ffb9a3] rotate-1', value: toBnDigits(totalStars(state)) },
    { label: 'মোট পড়া', note: 'bg-[#a9e3d3] rotate-[.6deg]', value: bnMinutes(totalSec) },
    { label: 'টানা পড়া', note: 'bg-[#f7bfd9] -rotate-1', value: `${toBnDigits(computeStreak(state.streak.activeDates).currentDays)} দিন` },
  ];

  return (
    <div className="space-y-8">
      <div className="-mb-9 flex items-end justify-between">
        <h1 className="self-center text-[38px] leading-tight">অগ্রগতি</h1>
        <Character who="kite" act={passedLessons ? 'cheer' : 'wave'} className="mr-6 h-[170px]" />
      </div>

      <dl className="relative grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-[4px_4px_22px_4px] px-4 pb-3 pt-4 shadow-[5px_6px_0_rgb(42_10_18/.14)] ${s.note}`}>
            <dt className="text-[15px]">{s.label}</dt>
            <dd className="font-display text-[30px] font-bold leading-tight">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section className="paper px-5 pb-7 pt-6">
        <h2 className="mb-3 text-[22px]">বিষয় অনুযায়ী</h2>
        <ul className="space-y-4">
          {SUBJECTS.map((subject) => {
            const p = subjectProgress(state, subject.id);
            return (
              <li key={subject.id} style={subjectStyle(subject.id)}>
                <div className="mb-1.5 flex items-baseline">
                  <span className="font-semibold text-[var(--accent)]">{subject.titleBn}</span>
                  <span className="ml-auto text-[14px] text-ink-3">{p.total ? `${toBnDigits(p.done)} / ${toBnDigits(p.total)} পাঠ` : 'শীঘ্রই আসছে'}</span>
                </div>
                <ProgressBar ratio={p.ratio} label={`${subject.titleBn} অগ্রগতি`} />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="paper paper-2 px-5 pb-6 pt-6">
        <h2 className="mb-1 text-[22px]">জমা দেওয়া কাজ</h2>
        {submissions.length === 0 ? (
          <p className="text-ink-3">{Object.keys(state.completedLessons).length ? 'এই ফোন থেকে এখনও কোনো কাজ জমা দেওয়া হয়নি।' : 'এখনও কোনো পাঠের কাজ জমা দেওয়া হয়নি।'}</p>
        ) : (
          <ul className="divide-y divide-line">
            {submissions
              .slice(-10)
              .reverse()
              .map((s) => {
                const right = s.results.filter((r) => r.pass).length;
                return (
                  <li key={s.id} className="flex items-center gap-3 py-3">
                    <Icon name={s.passed ? 'check' : 'cross'} size={20} className={s.passed ? 'text-ok' : 'text-wrong'} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug">{getLessonRef(s.lessonId)?.lesson.titleBn ?? s.lessonId}</span>
                      <span className="block text-[13px] text-ink-3">
                        {bnDate(s.createdAt)} · {toBnDigits(s.attemptNumber)} নম্বর জমা · {toBnDigits(right)}/{toBnDigits(s.results.length)}টা ঠিক
                      </span>
                    </span>
                  </li>
                );
              })}
          </ul>
        )}
      </section>

      <section className="paper px-5 pb-6 pt-6">
        <h2 className="mb-1 text-[22px]">সাম্প্রতিক পড়া</h2>
        {sessions.length === 0 ? (
          <p className="text-ink-3">এখনও কোনো পাঠ পড়া হয়নি।</p>
        ) : (
          <ul className="divide-y divide-line">
            {sessions
              .slice(-8)
              .reverse()
              .map((s) => (
                <li key={s.id} className="py-3">
                  <span className="block font-semibold leading-snug">{getLessonRef(s.lessonId)?.lesson.titleBn ?? s.lessonId}</span>
                  <span className="block text-[13px] text-ink-3">
                    {bnDate(s.startedAt)} · {bnMinutes(s.durationSec)}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </section>
    </div>
  );
}
