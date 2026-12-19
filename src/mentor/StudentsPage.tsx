import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { allLessonIds } from '../content/registry';
import { istToday, timingOf } from '../lib/cloud/tasks';
import { mentorAction, generatePassword, lastSaved, listStudents, openTasks, passes, sessionsSince, submittedToday, usage } from './api';
import { ago, usd, Avatar, Badge, btn, btnGhost, btnPrimary, card, CopyButton, Empty, ErrorText, Field, input, Loading, Meter, minutes, PageHead, RefreshButton, useAction, useLoad } from './ui';

function CreateStudent({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState(generatePassword);
  const [created, setCreated] = useState<{ username: string; password: string } | null>(null);
  const act = useAction();

  const cleanName = username.trim().toLowerCase();
  const nameProblem = !cleanName ? '' : cleanName.length < 3 ? 'At least 3 characters.' : !/^[a-z0-9_]+$/.test(cleanName) ? 'Use only lowercase letters (a–z), digits, and _; no spaces.' : '';
  const passProblem = !password ? '' : password.length < 10 ? 'At least 10 characters.' : !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password) ? 'Include both letters and digits.' : '';

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return act.setError('Type a name.');
    if (!cleanName || nameProblem) return act.setError(`Username: ${nameProblem || 'required.'}`);
    if (passProblem) return act.setError(`Password: ${passProblem}`);
    const ok = await act.run(() => mentorAction({ action: 'createStudent', displayName: name.trim(), username: username.trim().toLowerCase(), password }));
    if (ok) {
      setCreated({ username: username.trim().toLowerCase(), password });
      setName('');
      setUsername('');
      setPassword(generatePassword());
      onCreated();
    }
  }

  function cancel() {
    setOpen(false);
    setName('');
    setUsername('');
    setPassword(generatePassword());
    act.setError('');
  }

  if (created) {
    const text = `Pathshala 8 Login\n${location.origin}${location.pathname}\nUsername: ${created.username}\nPassword: ${created.password}`;
    return (
      <div className={`${card} w-full space-y-3 border-ok`}>
        <p className="font-semibold text-ok-ink">Account created. Give this login info to the student. You will not be able to see the password again.</p>
        <pre className="whitespace-pre-wrap rounded-lg bg-paper p-3 font-mono text-[15px]">{text}</pre>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={text} label="Copy (for WhatsApp)" />
          <button
            type="button"
            onClick={() => {
              setCreated(null);
              setOpen(false);
            }}
            className={btn}
          >
            Done, I saved it
          </button>
        </div>
      </div>
    );
  }


  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={btnPrimary}>
        + New student
      </button>
    );
  }

  return (
    <form noValidate onSubmit={(e) => void submit(e)} className={`${card} grid w-full gap-3 sm:grid-cols-3`}>
      <h2 className="text-lg sm:col-span-3">New student account</h2>
      <Field label="Name (shown in app)">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus className={input} />
      </Field>
      <Field label="Username" hint={nameProblem ? undefined : 'Lowercase letters, digits, or _ (3–24 chars), e.g. rahul_8'}>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, '_'))}
          maxLength={24}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(nameProblem)}
          className={`${input} font-mono ${nameProblem ? 'border-wrong' : ''}`}
        />
        {nameProblem && <span className="mt-1 block text-[13px] text-wrong-ink">{nameProblem}</span>}
      </Field>
      <Field label="Password" hint="Auto-generated and easy to type. You can change it (10+ chars, letters + digits).">
        <span className="flex gap-2">
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={72}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={Boolean(passProblem)}
            className={`${input} font-mono ${passProblem ? 'border-wrong' : ''}`}
          />
          <button type="button" onClick={() => setPassword(generatePassword())} className={btn} title="New password" aria-label="New password">
            ↻
          </button>
        </span>
        {passProblem && <span className="mt-1 block text-[13px] text-wrong-ink">{passProblem}</span>}
      </Field>
      <div className="flex gap-2 sm:col-span-3">
        <button type="submit" disabled={act.busy} className={btnPrimary}>
          {act.busy ? 'Creating…' : 'Create account'}
        </button>
        <button type="button" onClick={cancel} className={btnGhost}>
          Cancel
        </button>
      </div>
      <div className="sm:col-span-3">
        <ErrorText error={act.error} />
      </div>
    </form>
  );
}

export default function StudentsPage() {
  const [find, setFind] = useState('');
  const { data, error, loading, reload } = useLoad(async () => {
    const students = await listStudents();
    const ids = students.map((s) => s.id);
    const [sessions, allPasses, pending, todayUsage, saved, sentToday] = await Promise.all([sessionsSince(7, ids), passes(ids), openTasks(ids), usage(1, ids), lastSaved(ids), submittedToday(ids)]);
    return { students, sessions, allPasses, pending, todayUsage, saved, sentToday };
  }, []);

  const today = istToday();
  const weekStart = istToday(new Date(Date.now() - 6 * 86_400_000));
  const totalLessons = allLessonIds().length;

  const active = data?.students.filter((s) => !s.disabled) ?? [];
  const summary = data && [
    {
      label: 'Studied today',
      value: `${active.filter((s) => data.sessions.some((x) => x.user_id === s.id && istToday(new Date(x.started_at)) === today)).length}/${active.length}`,
    },
    { label: 'Submitted today', value: `${data.sentToday.length}` },
    { label: 'Overdue tasks', value: `${data.pending.filter((t) => timingOf(t, today) === 'overdue').length}` },
  ];
  const wanted = find.trim().toLowerCase();
  const shown = data?.students.filter((s) => !wanted || s.display_name.toLowerCase().includes(wanted) || s.username?.includes(wanted)) ?? [];

  return (
    <div lang="en" className="space-y-5">
      <PageHead
        title="Students"
        desc="Who studied today and what work is left. Tap a name for details."
        action={data && <CreateStudent onCreated={reload} />}
      />
      <ErrorText error={error} onRetry={reload} />
      {!data && !error && <Loading />}
      {data && data.students.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {summary!.map((x) => (
            <p key={x.label} className="text-[14.5px] text-ink-3">
              {x.label}: <strong className="text-[16px] text-ink">{x.value}</strong>
            </p>
          ))}
          <span className="ml-auto flex flex-wrap items-center gap-2">
            {data.students.length > 6 && (
              <span className="w-44">
                <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search by name" aria-label="Search by name or username" className={input} />
              </span>
            )}
            <RefreshButton onClick={reload} loading={loading} label="Refresh" />
          </span>
        </div>
      )}
      {data && data.students.length > 0 && shown.length === 0 && <Empty title={`No student named “${find.trim()}”`} />}
      {data && data.students.length === 0 && (
        <Empty title="No student accounts yet">Tap “+ New student” to create the first account. Then log in on their phone with that username and password.</Empty>
      )}
      {data && shown.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2">
          {shown.map((s) => {
            const mySessions = data.sessions.filter((x) => x.user_id === s.id && istToday(new Date(x.started_at)) >= weekStart);
            const todaySec = mySessions.filter((x) => istToday(new Date(x.started_at)) === today).reduce((a, x) => a + x.duration_sec, 0);
            const weekSec = mySessions.reduce((a, x) => a + x.duration_sec, 0);
            const passed = data.allPasses.filter((p) => p.user_id === s.id).length;
            const open = data.pending.filter((t) => t.student_id === s.id);
            const sent = data.sentToday.filter((x) => x.user_id === s.id).length;
            const late = open.filter((t) => timingOf(t, today) === 'overdue').length;
            const spend = data.todayUsage.filter((u) => u.user_id === s.id && u.day === today).reduce((a, u) => a + Number(u.cost_usd), 0);
            const lastSeen = data.saved.find((p) => p.user_id === s.id)?.updated_at ?? mySessions[0]?.started_at;
            return (
              <li key={s.id}>
                <Link to={`/mentor/s/${s.id}`} className={`${card} block transition-colors hover:border-line-strong`}>
                  <div className="flex items-center gap-3">
                    <Avatar name={s.display_name} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[19px] font-bold">{s.display_name}</span>
                      <span className="block font-mono text-[13.5px] text-ink-3">{s.username}</span>
                    </span>
                    <span className="flex flex-col items-end gap-1">
                      {s.disabled && <Badge tone="bad">Account off</Badge>}
                      {late > 0 && <Badge tone="bad">{late} overdue</Badge>}
                      {!s.disabled && todaySec === 0 && <Badge tone="warn">Not studied today</Badge>}
                    </span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-[14px] sm:grid-cols-4 md:grid-cols-2 xl:grid-cols-4">
                    <div>
                      <dt className="text-ink-3">Today</dt>
                      <dd className="text-[16px] font-semibold">{minutes(todaySec)}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-3">Last 7 days</dt>
                      <dd className="text-[16px] font-semibold">{minutes(weekSec)}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-3">Open tasks</dt>
                      <dd className="text-[16px] font-semibold">{open.length}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-3">Sent today</dt>
                      <dd className="text-[16px] font-semibold">{sent}</dd>
                    </div>
                  </dl>
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[13.5px]">
                      <span className="text-ink-3">Lessons passed</span>
                      <span>
                        {passed}/{totalLessons}
                      </span>
                    </div>
                    <Meter ratio={totalLessons ? passed / totalLessons : 0} label="Lessons passed" />
                  </div>
                  <p className="mt-3 text-[13.5px] text-ink-3">
                    Last seen: {ago(lastSeen)} · AI today: {usd(spend)}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
