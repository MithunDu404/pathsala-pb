import { useState } from 'react';
import { useConfirm } from '../components/ConfirmDialog';
import { listMentors, mentorAction, type MentorRow } from './api';
import { Badge, btnGhost, btnSm, btnSmDanger, card, day, Empty, ErrorText, input, Loading, PageHead, RefreshButton, usd, useAction, useLoad } from './ui';

function Row({ m, onChanged }: { m: MentorRow; onChanged: () => void }) {
  const act = useAction();
  const [confirm, dialog] = useConfirm();
  const [removing, setRemoving] = useState(false);
  const [typed, setTyped] = useState('');
  const admin = m.role === 'admin';

  async function toggle() {
    const off = !m.disabled;
    const ok = await confirm(
      off
        ? {
            title: `Turn off ${m.display_name}?`,
            body: `${m.display_name} and all ${m.students} of his students are logged out and can't log in. No data is deleted; you can turn him back on later.`,
            confirm: 'Turn off mentor',
            tone: 'danger',
          }
        : { title: `Turn ${m.display_name} back on?`, body: 'He and his students can log in again.', confirm: 'Turn on mentor' },
    );
    if (ok && (await act.run(() => mentorAction({ action: 'setMentorDisabled', id: m.id, disabled: off })))) onChanged();
  }

  async function remove() {
    const ok = await confirm({
      title: `Permanently remove ${m.display_name}?`,
      body: `His login, his AI keys and all ${m.students} of his students with all their data are deleted. This cannot be undone.`,
      confirm: 'Remove permanently',
      tone: 'danger',
    });
    if (ok && (await act.run(() => mentorAction({ action: 'deleteMentor', id: m.id, confirmEmail: typed })))) onChanged();
  }

  return (
    <li className="space-y-2 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold">{m.display_name}</span>
        {admin && <Badge tone="ok">Admin (you)</Badge>}
        {m.disabled && <Badge tone="bad">Turned off</Badge>}
        <span className="text-ink-3">{m.email}</span>
      </div>
      <p className="text-[14.5px] text-ink-2">
        {m.students} {m.students === 1 ? 'student' : 'students'} · AI {usd(m.cost_30d)} in 30 days (his own keys) · joined {day(m.created_at)}
      </p>
      {!admin && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void toggle()} disabled={act.busy} className={m.disabled ? btnSm : btnSmDanger}>
            {m.disabled ? 'Turn on' : 'Turn off…'}
          </button>
          {!removing && (
            <button type="button" onClick={() => setRemoving(true)} disabled={act.busy} className={btnSmDanger}>
              Remove…
            </button>
          )}
        </div>
      )}
      {removing && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="block min-w-60 flex-1">
            <span className="text-[14px] font-semibold">Type his email to remove him</span>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} autoCapitalize="none" spellCheck={false} className={`${input} mt-1`} />
          </label>
          <button type="button" onClick={() => void remove()} disabled={act.busy || typed.trim().toLowerCase() !== m.email} className={btnSmDanger}>
            Remove permanently
          </button>
          <button type="button" onClick={() => setRemoving(false)} className={btnGhost}>
            Cancel
          </button>
        </div>
      )}
      <ErrorText error={act.error} />
      {dialog}
    </li>
  );
}

/** The admin's view of every mentor: who signed up, how many students each has, what his own keys spent. */
export default function MentorsPage() {
  const { data, error, loading, reload } = useLoad(listMentors, []);
  if (!data) return error ? <ErrorText error={error} onRetry={reload} /> : <Loading />;
  return (
    <div lang="en" className="space-y-4">
      <PageHead
        title="Mentors"
        desc="Anyone can sign up as a mentor on this page's login. Each mentor sees only his own students and pays for their AI with his own keys."
        action={<RefreshButton onClick={reload} loading={loading} label="Refresh" />}
      />
      <ErrorText error={error} onRetry={reload} />
      {data.length <= 1 && <Empty title="No other mentors yet" />}
      <section className={card}>
        <ul className="divide-y divide-line">
          {data.map((m) => (
            <Row key={m.id} m={m} onChanged={reload} />
          ))}
        </ul>
      </section>
    </div>
  );
}
