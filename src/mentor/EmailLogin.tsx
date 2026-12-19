import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { signIn, signUp } from '../lib/cloud/session';
import { btnPrimary, card, ErrorText, input } from './ui';

/** Email + password login for mentors (and the admin), plus the form where anyone makes a mentor login. */
export default function EmailLogin({ role, message }: { role: string; message?: string; lang?: string }) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.includes('@')) return setError('Log in with your email address.');
    if (creating && (password.length < 10 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password))) return setError('Use at least 10 characters, with both letters and digits.');
    setBusy(true);
    setError('');
    try {
      if (creating) await signUp(name.trim() || email.split('@')[0], email, password);
      else await signIn(email, password, true);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div lang="en" className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-10">
      <p className="font-display text-3xl font-bold text-[var(--subject-science)]">পাঠশালা ৮</p>
      <p className="mt-1 font-semibold text-ink-2">{creating ? 'Create a mentor account' : role}</p>
      <form onSubmit={(e) => void submit(e)} className={`${card} mt-6 space-y-4`}>
        {creating && (
          <label className="block">
            <span className="font-semibold">Your name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} className={`${input} mt-1`} />
          </label>
        )}
        <label className="block">
          <span className="font-semibold">Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} required className={`${input} mt-1`} />
        </label>
        <label className="block">
          <span className="font-semibold">Password</span>
          <span className="mt-1 flex gap-2">
            <input
              type={shown ? 'text' : 'password'}
              aria-label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={creating ? 'new-password' : 'current-password'}
              maxLength={72}
              required
              className={`${input} min-w-0 flex-1`}
            />
            <button type="button" onClick={() => setShown((s) => !s)} className="min-h-11 shrink-0 rounded-lg border border-line px-3 text-[14px] text-ink-2">
              {shown ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>
        <ErrorText error={error || message || ''} />
        <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
          {busy ? 'Please wait…' : creating ? 'Create account' : 'Login'}
        </button>
      </form>
      <button type="button" onClick={() => setCreating((c) => !c)} className="mt-4 inline-flex min-h-11 items-center text-left text-[14px] text-ink-3 underline">
        {creating ? 'I already have an account' : 'New mentor? Create an account'}
      </button>
      {creating && <p className="text-[14px] text-ink-3">As a mentor you add your own students and enter your own AI keys; your students' tutor and examiner run on them.</p>}
      <Link to="/" className="mt-2 inline-flex min-h-11 items-center text-[14.5px] text-ink-3 underline">
        ← Student app
      </Link>
    </div>
  );
}
