import { Link } from 'react-router';
import { istToday } from '../lib/cloud/tasks';
import { listStudents, usage, type Usage } from './api';
import { card, Empty, ErrorText, Loading, PageHead, RefreshButton, usd, useLoad } from './ui';

const DAYS = 30;

interface Totals {
  cost: number;
  grades: number;
  chats: number;
  speech: number;
  talks: number;
  checks: number;
  checksFailed: number;
}

function total(rows: Usage[]): Totals {
  return rows.reduce(
    (t, r) => ({
      cost: t.cost + Number(r.cost_usd),
      grades: t.grades + r.grade_requests,
      chats: t.chats + r.chat_requests,
      speech: t.speech + r.tts_chars,
      talks: t.talks + r.live_sessions,
      checks: t.checks + r.decision_requests,
      checksFailed: t.checksFailed + r.decision_failures,
    }),
    { cost: 0, grades: 0, chats: 0, speech: 0, talks: 0, checks: 0, checksFailed: 0 },
  );
}

function Checks({ t }: { t: Totals }) {
  return (
    <>
      {t.checks}
      {t.checksFailed > 0 && <span className="font-semibold text-wrong-ink"> ({t.checksFailed} failed)</span>}
    </>
  );
}

/** What each student's AI use cost: grading, the tutor, and speech. There are no limits; this is only to watch. */
export default function UsagePage() {
  const { data, error, loading, reload } = useLoad(async () => {
    const students = await listStudents();
    const rows = await usage(DAYS, students.map((s) => s.id));
    return { students, rows };
  }, []);
  if (!data) return error ? <ErrorText error={error} onRetry={reload} /> : <Loading />;

  const today = istToday();
  const weekStart = istToday(new Date(Date.now() - 6 * 86_400_000));
  const perStudent = data.students.map((s) => {
    const mine = data.rows.filter((r) => r.user_id === s.id);
    return { s, today: total(mine.filter((r) => r.day === today)), week: total(mine.filter((r) => r.day >= weekStart)), month: total(mine) };
  });
  const all = total(data.rows);
  const days = [...new Set(data.rows.map((r) => r.day))].sort().reverse();

  return (
    <div lang="en" className="space-y-4">
      <PageHead
        title="AI usage"
        desc={`What the AI cost per student (grading, tutor questions, speech, Gemini), last ${DAYS} days. OpenRouter costs are what it reported; Gemini talks and hearing are priced from Google's usage numbers; Sarvam, Deepgram and Gemini photo checks are counted, not priced. A failed photo check means the examiner got the photos unchecked.`}
        action={<RefreshButton onClick={reload} loading={loading} label="Refresh" />}
      />
      <ErrorText error={error} onRetry={reload} />
      {data.students.length === 0 ? (
        <Empty title="No students yet" />
      ) : (
        <section className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[44rem] text-left text-[14.5px]">
            <thead className="text-ink-3">
              <tr>
                <th className="py-2 pr-3 font-semibold">Student</th>
                <th className="py-2 pr-3 font-semibold">Today</th>
                <th className="py-2 pr-3 font-semibold">7 days</th>
                <th className="py-2 pr-3 font-semibold">{DAYS} days</th>
                <th className="py-2 pr-3 font-semibold">Gradings</th>
                <th className="py-2 pr-3 font-semibold">Tutor questions</th>
                <th className="py-2 pr-3 font-semibold">Gemini talks</th>
                <th className="py-2 pr-3 font-semibold">Photo checks</th>
                <th className="py-2 font-semibold">Speech (chars)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {perStudent.map(({ s, today: t, week, month }) => (
                <tr key={s.id}>
                  <td className="py-2 pr-3">
                    <Link to={`/mentor/s/${s.id}`} className="font-semibold underline">
                      {s.display_name}
                    </Link>
                  </td>
                  <td className="py-2 pr-3">{usd(t.cost)}</td>
                  <td className="py-2 pr-3">{usd(week.cost)}</td>
                  <td className="py-2 pr-3 font-semibold">{usd(month.cost)}</td>
                  <td className="py-2 pr-3">{month.grades}</td>
                  <td className="py-2 pr-3">{month.chats}</td>
                  <td className="py-2 pr-3">{month.talks}</td>
                  <td className="py-2 pr-3">
                    <Checks t={month} />
                  </td>
                  <td className="py-2">{month.speech.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-line-strong">
              <tr>
                <td className="py-2 pr-3 font-semibold">All</td>
                <td className="py-2 pr-3">{usd(perStudent.reduce((n, x) => n + x.today.cost, 0))}</td>
                <td className="py-2 pr-3">{usd(perStudent.reduce((n, x) => n + x.week.cost, 0))}</td>
                <td className="py-2 pr-3 font-semibold">{usd(all.cost)}</td>
                <td className="py-2 pr-3">{all.grades}</td>
                <td className="py-2 pr-3">{all.chats}</td>
                <td className="py-2 pr-3">{all.talks}</td>
                <td className="py-2 pr-3">
                  <Checks t={all} />
                </td>
                <td className="py-2">{all.speech.toLocaleString('en-IN')}</td>
              </tr>
            </tfoot>
          </table>
        </section>
      )}
      {days.length > 0 && (
        <section className={`${card} space-y-2`}>
          <h2 className="text-lg">By day</h2>
          <ul className="divide-y divide-line text-[14.5px]">
            {days.map((d) => {
              const t = total(data.rows.filter((r) => r.day === d));
              return (
                <li key={d} className="flex flex-wrap justify-between gap-x-4 py-1.5">
                  <span>{d}</span>
                  <span className="text-ink-2">
                    {usd(t.cost)} · {t.grades} gradings · {t.chats} questions
                    {t.talks > 0 && ` · ${t.talks} talks`}
                    {t.checksFailed > 0 && <span className="font-semibold text-wrong-ink"> · {t.checksFailed} photo checks failed</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
