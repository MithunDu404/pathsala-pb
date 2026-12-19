import { useState, type FormEvent } from 'react';
import { changeOwnPassword, useAuth } from '../lib/cloud/session';
import { btnPrimary, card, ErrorText, Field, input, Note, PageHead, useAction } from './ui';

function OwnPassword() {
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const act = useAction();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!current) return act.setError('Type your current password.');
    if (password.length < 10 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) return act.setError('Use at least 10 characters, with both letters and digits.');
    if (password !== again) return act.setError('Type the same new password twice.');
    if (await act.run(() => changeOwnPassword(current, password), 'Password changed. Other devices are logged out.')) {
      setCurrent('');
      setPassword('');
      setAgain('');
    }
  }

  return (
    <section className={`${card} space-y-3`}>
      <h2 className="text-lg">My password</h2>
      <form noValidate onSubmit={(e) => void submit(e)} className="space-y-3">
        <Field label="Current password">
          <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" maxLength={72} className={input} />
        </Field>
        <Field label="New password" hint="At least 10 characters, letters + digits. Don't reuse a password from another site.">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" maxLength={72} className={input} />
        </Field>
        <Field label="New password again">
          <input type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" maxLength={72} className={input} />
        </Field>
        <button type="submit" disabled={act.busy} className={btnPrimary}>
          Change password
        </button>
      </form>
      {act.done && <Note>{act.done}</Note>}
      <ErrorText error={act.error} />
    </section>
  );
}

export default function AccountPage() {
  const auth = useAuth();
  return (
    <div lang="en" className="max-w-xl space-y-4">
      <PageHead
        title="Account"
        desc={
          auth.kind === 'signedIn' && (
            <>
              {auth.profile.display_name} · <span className="font-mono text-[14px]">{auth.profile.email}</span>
            </>
          )
        }
      />
      <Note>Log out when you finish on someone else's phone or computer. Never share your password, not even with a student.</Note>
      <OwnPassword />
    </div>
  );
}
