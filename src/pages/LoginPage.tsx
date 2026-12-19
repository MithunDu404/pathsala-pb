import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { signIn } from '../lib/cloud/session';
import { warmStudentApp } from '../studentPages';
import Notice from '../components/Notice';
import Character, { type Act } from '../components/play/Character';
import Scraps from '../components/play/Scraps';
import Sky from '../components/play/Sky';
import { childMessage } from '../lib/childMessage';

export default function LoginPage({ message }: { message?: string }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [joke, setJoke] = useState<string | null>(null);
  const act: Act = busy ? 'think' : error ? 'sorry' : shown && password ? 'search' : 'wave';

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    warmStudentApp();
    try {
      await signIn(name, password);
    } catch (err) {
      console.error('Login failed.', err);
      setError(childMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const input = 'mt-1 min-h-12 w-full rounded-lg border border-line-strong bg-card px-3 text-[17px] outline-none focus:border-[var(--subject-science)]';

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-3 py-6">
      <Sky name="home" />
      <Scraps mode="drift" className="fixed inset-0 -z-[5] h-full w-full" />
      <div className="relative z-10 -mb-2 flex items-center justify-center gap-5">
        <p key={joke ?? act} className="bubble bubble-in max-w-[200px]">
          {joke ?? (error ? 'এই রে! আবার দেখো তো।' : 'এসো এসো! নামটা বলো।')}
        </p>
        <Character who="didi" act={act} onSay={setJoke} className="h-[190px] shrink-0" />
      </div>
      <div className="paper px-6 pb-5 pt-7 text-ink">
      <p className="font-display text-[34px] font-bold leading-tight">
        পাঠশালা <span className="text-[var(--red)]">৮</span>
      </p>
      <p className="mt-1 text-ink-2">পড়া শুরু করতে Login করো। একবার Login করলে এই ফোনে Login থেকে যাবে।</p>

      <form onSubmit={(e) => void submit(e)} className="mt-5 space-y-4">
        <label className="block">
          <span className="font-semibold">Username</span>
          <span className="block text-[14px] text-ink-3">ছোট হাতের ইংরেজি অক্ষরে, যেমনটা তোমাকে দেওয়া হয়েছে</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="username"
            enterKeyHint="next"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            className={input}
          />
        </label>
        <label className="block">
          <span className="font-semibold">Password</span>
          <span className="flex gap-2">
            <input
              type={shown ? 'text' : 'password'}
              aria-label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className={`${input} min-w-0 flex-1`}
            />
            <button type="button" onClick={() => setShown((s) => !s)} className="mt-1 min-h-12 shrink-0 rounded-lg border border-line px-3 text-[14px] text-ink-2">
              {shown ? 'লুকাও' : 'দেখাও'}
            </button>
          </span>
        </label>
        {(error || message) && <Notice>{error || childMessage(message)}</Notice>}
        <button type="submit" disabled={busy} className="btn-primary btn-red w-full">
          {busy ? 'Login হচ্ছে…' : 'Login'}
        </button>
      </form>

      <p className="mt-6 text-[14.5px] text-ink-3">Account অভিভাবক বা শিক্ষক বানিয়ে দেবেন। Password ভুলে গেলে তাঁকে বলো।</p>
      <Link to="/mentor" className="mt-2 inline-flex min-h-11 items-center text-[14.5px] font-semibold text-ink-2 underline">
        অভিভাবক বা শিক্ষকের Login →
      </Link>
      </div>
    </div>
  );
}
