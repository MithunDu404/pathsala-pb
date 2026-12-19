import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router';
import { SUBJECTS } from '../content/catalog';
import { doubtPlace, getLessonRef, lessonIdsOf } from '../content/registry';
import type { Profile } from '../lib/cloud/session';
import { istToday } from '../lib/cloud/tasks';
import { dueLabel, sortOpenTasks } from '../components/TaskItem';
import { computeStreak } from '../lib/srs';
import { doubts, getStudent, passes, progress, sessionsSince, submissions, tasks, usage } from './api';
import { lessonName, questionLabel, stuckLessons } from './insight';
import { ago, usd, Avatar, Badge, card, Empty, ErrorText, Loading, Meter, minutes, MinutesChart, RefreshButton, useLoad, when } from './ui';

const TasksTab = lazy(() => import('./TasksTab'));
const WorkTab = lazy(() => import('./WorkTab'));
const DoubtsTab = lazy(() => import('./DoubtsTab'));
const SettingsTab = lazy(() => import('./SettingsTab'));

function Overview({ student }: { student: Profile }) {
  const id = student.id;
  const { data, error, loading, reload } = useLoad(async () => {
    const [s, p, subs, d, u, prog, t] = await Promise.all([sessionsSince(14, [id]), passes([id]), submissions(id, 100), doubts(id, 10), usage(1, [id]), progress(id), tasks(id)]);
    return { s, p, subs, d, u, prog, t };
  }, [id]);
  if (!data) return error ? <ErrorText error={error} onRetry={reload} /> : <Loading />;

  const today = istToday();
  const days = Array.from({ length: 14 }, (_, i) => {
    const date = istToday(new Date(Date.now() - (13 - i) * 86_400_000));
    return { date, sec: data.s.filter((x) => istToday(new Date(x.started_at)) === date).reduce((a, x) => a + x.duration_sec, 0) };
  });
  const todaySec = days[13].sec;
  const weekSec = days.slice(7).reduce((a, d) => a + d.sec, 0);
  const streak = data.prog?.state && computeStreak(data.prog.state.streak.activeDates, today);
  const stuck = stuckLessons(data.subs, new Set(data.p.map((p) => p.lesson_id)));
  const lastPage = data.prog?.state?.lastVisited;
  const todayUsage = data.u.find((x) => x.day === today);
  const openTasks = sortOpenTasks(data.t);

  type Item = { at: string; text: string; tone: 'ok' | 'bad' | 'plain' };
  const feed: Item[] = [
    ...data.subs.map((x) => ({
      at: x.created_at,
      text: `${lessonName(x.lesson_id)}: submitted (try ${x.attempt}), ${x.results.filter((r) => r.pass).length}/${x.results.length} right${x.lesson_passed ? ' · passed ✓' : ''}`,
      tone: x.lesson_passed ? ('ok' as const) : ('plain' as const),
    })),
    ...data.d.map((x) => ({ at: x.created_at, text: `Asked tutor: “${x.question_text.slice(0, 90)}”`, tone: 'plain' as const })),
    ...data.t.filter((x) => x.status === 'done' && x.done_at).map((x) => ({ at: x.done_at!, text: `Task done: ${x.title_bn}`, tone: 'ok' as const })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 15);

  return (
    <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
      {error && (
        <div className="lg:col-span-2">
          <ErrorText error={error} onRetry={reload} />
        </div>
      )}
      {stuck.length > 0 && (
        <section className={`${card} border-hint lg:col-span-2`}>
          <h2 className="text-lg">May need help</h2>
          <p className="mt-0.5 text-[13.5px] text-ink-3">The latest answer to these questions was not right.</p>
          <ul className="mt-2 divide-y divide-line text-[14.5px]">
            {stuck.slice(0, 4).map((s) => (
              <li key={s.lessonId} className="py-2">
                <Link to={`/mentor/s/${id}/work?lesson=${s.lessonId}`} className="font-semibold text-[var(--subject-science)] underline">
                  {lessonName(s.lessonId)}
                </Link>
                <p className="mt-0.5 text-ink-2">{s.questions.map((q) => `${questionLabel(q.id)} (${q.fails} wrong)`).join(', ')}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="space-y-4">
        <section className={card}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg">Study time, last 14 days</h2>
            <RefreshButton onClick={reload} loading={loading} label="Refresh" />
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-[14.5px] sm:grid-cols-4">
            {[
              ['Today', minutes(todaySec)],
              ['Last 7 days', minutes(weekSec)],
              ['Streak', streak ? `${streak.currentDays} d` : '—'],
              ['Longest streak', streak ? `${streak.longestDays} d` : '—'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-ink-3">{k}</dt>
                <dd className="text-[17px] font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3">
            <MinutesChart days={days} />
          </div>
          <p className="mt-2 text-[13.5px] text-ink-3">
            Only time on lesson pages is counted. Last seen: {ago(data.prog?.updated_at)}
            {lastPage && getLessonRef(lastPage.lessonId) ? ` · Last lesson: ${lessonName(lastPage.lessonId)}, page ${lastPage.cardIndex + 1}` : ''}
          </p>
        </section>

        <section className={card}>
          <h2 className="text-lg">Recent activity</h2>
          {feed.length === 0 ? (
            <div className="mt-2">
              <Empty title="Nothing yet">Reading lessons, submitting work, or asking the tutor will show up here.</Empty>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {feed.map((f, i) => (
                <li key={i} className="flex gap-3 py-2 text-[14.5px]">
                  <span className="w-28 shrink-0 text-ink-3">{when(f.at)}</span>
                  <span className={f.tone === 'ok' ? 'text-ok-ink' : ''}>{f.text}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="space-y-4">
        <section className={card}>
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg">Open tasks ({openTasks.length})</h2>
            <Link to={`/mentor/s/${id}/tasks`} className="text-[14.5px] font-semibold text-[var(--subject-science)] underline">
              Assign work →
            </Link>
          </div>
          {openTasks.length === 0 ? (
            <p className="mt-2 text-[14.5px] text-ink-3">No open tasks.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line text-[14.5px]">
              {openTasks.slice(0, 4).map((t) => {
                const label = dueLabel(t);
                return (
                  <li key={t.id} className="flex justify-between gap-3 py-1.5">
                    <span className="min-w-0 truncate">{t.title_bn}</span>
                    {label && <span className={`shrink-0 ${label.tone === 'late' ? 'font-semibold text-wrong-ink' : 'text-ink-3'}`}>{label.text}</span>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={card}>
          <h2 className="text-lg">Lessons passed</h2>
          <ul className="mt-2 space-y-2">
            {SUBJECTS.map((subject) => {
              const ids = lessonIdsOf(subject.id);
              if (!ids.length) return null;
              const done = ids.filter((lid) => data.p.some((p) => p.lesson_id === lid)).length;
              return (
                <li key={subject.id}>
                  <div className="flex justify-between text-[14.5px]">
                    <span className="font-semibold">{subject.titleBn}</span>
                    <span>
                      {done}/{ids.length}
                    </span>
                  </div>
                  <div className="mt-1">
                    <Meter ratio={done / ids.length} label={`${subject.titleBn}: Lessons passed`} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={card}>
          <h2 className="text-lg">AI usage today</h2>
          <dl className="mt-2 grid grid-cols-2 gap-y-1 text-[14.5px]">
            <dt className="text-ink-3">AI cost</dt>
            <dd>{usd(Number(todayUsage?.cost_usd ?? 0))}</dd>
            <dt className="text-ink-3">Speech (chars)</dt>
            <dd>{todayUsage?.tts_chars ?? 0}</dd>
            <dt className="text-ink-3">Tutor questions</dt>
            <dd>{todayUsage?.chat_requests ?? 0}</dd>
            <dt className="text-ink-3">Gradings</dt>
            <dd>{todayUsage?.grade_requests ?? 0}</dd>
          </dl>
        </section>

        {data.d.length > 0 && (
          <section className={card}>
            <h2 className="text-lg">Asked the tutor</h2>
            <ul className="mt-2 space-y-1 text-[14.5px]">
              {data.d.slice(0, 6).map((x) => (
                <li key={x.id}>
                  <span className="font-semibold">{x.topic_summary}</span>
                  <span className="text-ink-3"> · {doubtPlace(x.card_id) ?? x.card_id}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export default function StudentPage() {
  const { studentId = '' } = useParams();
  const { pathname } = useLocation();
  const tabs = useRef<HTMLElement>(null);
  const { data, error, reload } = useLoad(async () => ({ student: await getStudent(studentId) }), [studentId]);
  const ready = Boolean(data);
  useEffect(() => {
    tabs.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [pathname, ready]);
  if (!data) return error ? <ErrorText error={error} onRetry={reload} /> : <Loading />;
  const { student } = data;
  if (!student) return <Empty title="Student not found">The account may have been deleted.</Empty>;

  const tab = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-[15px] font-semibold ${isActive ? 'bg-[var(--subject-science)] text-card' : 'text-ink-2 hover:bg-muted'}`;
  const base = `/mentor/s/${student.id}`;

  return (
    <div lang="en" className="space-y-5">
      <Link to="/mentor" className="inline-flex min-h-11 items-center text-[14.5px] font-semibold text-ink-3 hover:text-ink-2">
        ← All students
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <Avatar name={student.display_name} />
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight">{student.display_name}</h1>
          <p className="font-mono text-[14px] text-ink-3">Username: {student.username}</p>
        </div>
        {student.disabled && <Badge tone="bad">Account off</Badge>}
      </div>
      <ErrorText error={error} onRetry={reload} />
      <nav ref={tabs} aria-label="Student pages" className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-card p-1">
        <NavLink to={base} end className={tab}>
          Overview
        </NavLink>
        <NavLink to={`${base}/tasks`} className={tab}>
          Tasks
        </NavLink>
        <NavLink to={`${base}/work`} className={tab}>
          Submitted work
        </NavLink>
        <NavLink to={`${base}/doubts`} className={tab}>
          Tutor questions
        </NavLink>
        <NavLink to={`${base}/settings`} className={tab}>
          Settings
        </NavLink>
      </nav>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route index element={<Overview student={student} />} />
          <Route path="tasks" element={<TasksTab student={student} />} />
          <Route path="work" element={<WorkTab student={student} />} />
          <Route path="doubts" element={<DoubtsTab student={student} />} />
          <Route path="settings" element={<SettingsTab student={student} onChanged={reload} />} />
        </Routes>
      </Suspense>
    </div>
  );
}
