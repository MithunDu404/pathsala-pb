import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import type { Profile } from '../lib/cloud/session';
import { useConfirm } from '../components/ConfirmDialog';
import { mentorAction, generatePassword } from './api';
import { btn, btnDanger, btnPrimary, card, CopyButton, ErrorText, Field, input, Note, Toggle, useAction } from './ui';

function Basics({ student, onChanged }: { student: Profile; onChanged: () => void }) {
  const [name, setName] = useState(student.display_name);
  const act = useAction();

  const update = (patch: { displayName?: string; lockLessons?: boolean; tutorEnabled?: boolean }, success: string) =>
    act.run(() => mentorAction({ action: 'updateStudent', id: student.id, ...patch }), success).then((ok) => ok && onChanged());

  function save(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return act.setError('Name cannot be empty.');
    void update({ displayName: name.trim() }, 'Saved.');
  }

  return (
    <section className={`${card} space-y-3`}>
      <h2 className="text-lg">Study rules</h2>
      <Toggle
        checked={student.lock_lessons}
        disabled={act.busy}
        onChange={(v) => void update({ lockLessons: v }, v ? 'Lessons now unlock in order.' : 'All lessons are now open.')}
        label="Unlock lessons in order"
        hint="Off (the default): every lesson is open to read, and a lesson is passed only when the AI examiner passes every question. On: each lesson opens only after the previous one is passed."
      />
      <Toggle
        checked={student.tutor_enabled}
        disabled={act.busy}
        onChange={(v) => void update({ tutorEnabled: v }, v ? 'Tutor turned on.' : 'Tutor turned off.')}
        label="AI tutor (“Ask” button)"
        hint="When off, the Ask button is hidden on lesson pages and the server blocks tutor requests."
      />
      <form onSubmit={save} className="flex flex-wrap items-end gap-3 border-t border-line pt-3">
        <div className="min-w-56 flex-1">
          <Field label="Name (shown in app)">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={input} />
          </Field>
        </div>
        <button type="submit" disabled={act.busy || name.trim() === student.display_name} className={btnPrimary}>
          Save
        </button>
      </form>
      {act.done && <Note>{act.done}</Note>}
      <ErrorText error={act.error} />
    </section>
  );
}

function Password({ student }: { student: Profile }) {
  const [password, setPassword] = useState(generatePassword);
  const [shown, setShown] = useState('');
  const act = useAction();
  const [confirm, dialog] = useConfirm();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 10 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) return act.setError('Password: at least 10 characters, with both letters and digits.');
    const ok = await confirm({
      title: `Change ${student.display_name}’s password?`,
      body: 'The old password will stop working and all devices will be logged out.',
      confirm: 'Change password',
    });
    if (!ok) return;
    if (await act.run(() => mentorAction({ action: 'setPassword', id: student.id, password }))) {
      setShown(password);
      setPassword(generatePassword());
    }
  }

  return (
    <section className={`${card} space-y-3`}>
      <h2 className="text-lg">Password</h2>
      <p className="text-[14px] text-ink-3">Set a new password here if forgotten or shared. Old passwords cannot be viewed.</p>
      {shown ? (
        <div className="space-y-2">
          <pre className="whitespace-pre-wrap rounded-lg bg-paper p-3 font-mono text-[15px]">{`Username: ${student.username}\nNew password: ${shown}`}</pre>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={`Pathshala 8 Login\n${location.origin}${location.pathname}\nUsername: ${student.username}\nPassword: ${shown}`} />
            <button type="button" onClick={() => setShown('')} className={btn}>
              Done, I saved it
            </button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-wrap gap-2">
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={72}
            aria-label="New password"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            className={`${input} min-w-0 flex-1 font-mono sm:max-w-72`}
          />
          <button type="button" onClick={() => setPassword(generatePassword())} className={btn} title="New password" aria-label="New password">
            ↻
          </button>
          <button type="submit" disabled={act.busy} className={btnPrimary}>
            Set new password
          </button>
        </form>
      )}
      <ErrorText error={act.error} />
      {dialog}
    </section>
  );
}

function Danger({ student, onChanged }: { student: Profile; onChanged: () => void }) {
  const [typed, setTyped] = useState('');
  const act = useAction();
  const [confirm, dialog] = useConfirm();
  const navigate = useNavigate();

  async function toggleDisabled() {
    const next = !student.disabled;
    const ok = await confirm(
      next
        ? {
            title: `Turn off ${student.display_name}’s account?`,
            body: 'All devices will be logged out immediately and login will be blocked. No data is deleted; you can turn it back on later.',
            confirm: 'Turn off account',
            tone: 'danger',
          }
        : { title: `Turn on ${student.display_name}’s account?`, body: 'They will be able to log in again with their password.', confirm: 'Turn on account' },
    );
    if (!ok) return;
    if (await act.run(() => mentorAction({ action: 'setDisabled', id: student.id, disabled: next }))) onChanged();
  }

  async function remove() {
    const ok = await confirm({
      title: `Permanently delete ${student.display_name}’s account?`,
      body: 'The account and all data (progress, submissions, tutor questions, tasks) will be deleted. This cannot be undone.',
      confirm: 'Delete permanently',
      tone: 'danger',
    });
    if (!ok) return;
    if (await act.run(() => mentorAction({ action: 'deleteStudent', id: student.id, confirmUsername: typed.trim().toLowerCase() }))) navigate('/mentor');
  }

  return (
    <section className={`${card} space-y-4 border-wrong`}>
      <h2 className="text-lg text-wrong-ink">Danger: turn off or delete account</h2>
      <div className="space-y-1">
        <button type="button" disabled={act.busy} onClick={() => void toggleDisabled()} className={student.disabled ? btnPrimary : btnDanger}>
          {student.disabled ? 'Turn on account' : 'Turn off account'}
        </button>
        <p className="text-[13.5px] text-ink-3">Use this first if a phone is lost or someone else logged in, then change the password.</p>
      </div>
      <div className="space-y-2 border-t border-line pt-3">
        <Field label={`Type username to delete (${student.username ?? ''})`}>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} className={`${input} max-w-72 font-mono`} />
        </Field>
        <button type="button" disabled={act.busy || typed.trim().toLowerCase() !== student.username} onClick={() => void remove()} className={btnDanger}>
          Delete account and all data
        </button>
      </div>
      <ErrorText error={act.error} />
      {dialog}
    </section>
  );
}

export default function SettingsTab({ student, onChanged }: { student: Profile; onChanged: () => void }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-4">
        <Basics student={student} onChanged={onChanged} />
      </div>
      <div className="space-y-4">
        <Password student={student} />
        <Danger student={student} onChanged={onChanged} />
      </div>
    </div>
  );
}
