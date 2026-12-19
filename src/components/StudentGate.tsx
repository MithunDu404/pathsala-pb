import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router';
import { hasSavedAccount, signOut, useAuth } from '../lib/cloud/session';
import { loadStudentApp } from '../studentPages';
import LoginPage from '../pages/LoginPage';

/** The site was deployed without its settings. The child is told to ask; the admin gets the technical detail. */
export function SetupProblem({ message, english = false }: { message: string; english?: boolean }) {
  return (
    <div className="mx-auto max-w-md space-y-3 p-6" role="alert" lang={english ? 'en' : undefined}>
      <h1 className="text-xl">{english ? 'The app is not set up yet' : 'অ্যাপটা এখন খোলা যাচ্ছে না'}</h1>
      {english ? (
        <p className="text-ink-2">{message}</p>
      ) : (
        <>
          <p className="text-ink-2">এটা তোমার কোনো ভুল নয়। দাদাকে জানাও, ঠিক হয়ে গেলে আবার খুলো।</p>
          <details className="text-[14px] text-ink-3">
            <summary className="cursor-pointer">দাদার জন্য</summary>
            <p className="mt-1" lang="en">
              {message}
            </p>
          </details>
        </>
      )}
    </div>
  );
}

/** The student app opens only for a signed-in student (or in local dev mode, with no login at all). */
export default function StudentGate({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const studentId = auth.kind === 'signedIn' && auth.profile.role === 'student' ? auth.userId : null;
  const [owner, setOwner] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0);

  useLayoutEffect(() => {
    document.documentElement.classList.add('play');
    return () => document.documentElement.classList.remove('play');
  }, []);

  useEffect(() => {
    if (!studentId) return;
    let live = true;
    setError('');
    const fail = (log: string, words: string) => (err: unknown) => {
      console.error(log, err);
      if (live) setError(words);
    };
    loadStudentApp().then(
      ({ claimDevice, startSync }) => {
        if (!live) return;
        return claimDevice(studentId).then(() => {
          if (!live) return;
          setOwner(studentId);
          startSync();
        }, fail('This device could not be prepared for the student.', 'ফোনের জায়গা হয়তো ভরে গেছে। কিছু ছবি বা অ্যাপ মুছে আবার চেষ্টা করো।'));
      },
      fail('The student pages could not be loaded.', 'ইন্টারনেট ঠিকমতো পাওয়া যাচ্ছে না। সংযোগ দেখে আবার চেষ্টা করো।'),
    );
    return () => {
      live = false;
    };
  }, [studentId, tries]);

  switch (auth.kind) {
    case 'local':
      return children;
    case 'broken':
      return <SetupProblem message={auth.message} />;
    case 'loading':
      if (!hasSavedAccount()) return <LoginPage />;
      return <div className="p-8 text-center text-ink-3">লোড হচ্ছে…</div>;
    case 'signedOut':
      return <LoginPage message={auth.message} />;
    case 'signedIn':
      if (auth.profile.role !== 'student') return <Navigate to="/mentor" replace />;
      if (owner === auth.userId) return children;
      if (!error) return <div className="p-8 text-center text-ink-3">লোড হচ্ছে…</div>;
      return (
        <div className="mx-auto max-w-md space-y-4 p-6" role="alert">
          <h1 className="text-xl">তোমার পড়া খোলা গেল না</h1>
          <p className="text-ink-2">{error}</p>
          <button type="button" onClick={() => setTries((n) => n + 1)} className="btn-primary w-full">
            আবার চেষ্টা করো
          </button>
          <button type="button" onClick={() => void signOut()} className="min-h-12 w-full rounded-xl border border-line-strong font-semibold">
            Logout
          </button>
        </div>
      );
  }
}
