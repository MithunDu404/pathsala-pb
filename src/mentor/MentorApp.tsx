import { lazy, Suspense, type ReactNode } from 'react';
import { Link, Route, Routes } from 'react-router';
import { SetupProblem } from '../components/StudentGate';
import { signOut, useAuth } from '../lib/cloud/session';
import EmailLogin from './EmailLogin';
import { btn, ConsoleShell, Loading } from './ui';

const StudentsPage = lazy(() => import('./StudentsPage'));
const StudentPage = lazy(() => import('./StudentPage'));
const AccountPage = lazy(() => import('./AccountPage'));
const KeysPage = lazy(() => import('./KeysPage'));
const AllTasksPage = lazy(() => import('./AllTasksPage'));
const UsagePage = lazy(() => import('./UsagePage'));
const MentorsPage = lazy(() => import('./MentorsPage'));

function Shell({ user, admin }: { user: string; admin: boolean }) {
  return (
    <ConsoleShell
      home="/mentor"
      brand="পাঠশালা ৮"
      role={admin ? 'Admin' : 'Mentor'}
      user={user}
      menu={[{ to: '/mentor/account', label: 'Account · Password' }]}
      nav={[
        { to: '/mentor', label: 'Students', end: true, also: '/mentor/s/' },
        { to: '/mentor/tasks', label: 'Assign work' },
        { to: '/mentor/usage', label: 'AI usage' },
        { to: '/mentor/keys', label: 'AI keys' },
        ...(admin ? [{ to: '/mentor/mentors', label: 'Mentors' }] : []),
        { to: '/mentor/account', label: 'Account' },
      ]}
    >
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route index element={<StudentsPage />} />
          <Route path="s/:studentId/*" element={<StudentPage />} />
          <Route path="tasks" element={<AllTasksPage />} />
          <Route path="usage" element={<UsagePage />} />
          <Route path="keys" element={<KeysPage />} />
          <Route path="account" element={<AccountPage />} />
          {admin && <Route path="mentors" element={<MentorsPage />} />}
          <Route
            path="*"
            element={
              <div className="space-y-3">
                <p className="text-ink-2">This page does not exist. The link may be old.</p>
                <Link to="/mentor" className={btn}>
                  Back to students
                </Link>
              </div>
            }
          />
        </Routes>
      </Suspense>
    </ConsoleShell>
  );
}

export function NotForYou({ title, text }: { title: string; text: ReactNode }) {
  return (
    <div lang="en" className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="text-xl">{title}</h1>
      <div className="text-ink-2">{text}</div>
      <div className="flex gap-2">
        <Link to="/" className={btn}>
          Student app
        </Link>
        <button type="button" onClick={() => void signOut()} className={btn}>
          Logout
        </button>
      </div>
    </div>
  );
}

/** /mentor: a mentor's page (the admin, the owner, also gets Mentors). The server checks the role on every call. */
export default function MentorApp() {
  const auth = useAuth();
  switch (auth.kind) {
    case 'local':
      return <NotForYou title="Mentor page" text="The mentor page needs the database: set DATABASE_URL and NEON_AUTH_BASE_URL (see db/SETUP.md)." />;
    case 'broken':
      return <SetupProblem message={auth.message} english />;
    case 'loading':
      return <Loading />;
    case 'signedOut':
      return <EmailLogin role="Mentor login" message={auth.message} lang="en" />;
    case 'signedIn':
      if (auth.profile.role === 'student') return <NotForYou title="This is the mentor page" text={`${auth.profile.display_name}, this page is not for you. Tap the button below to study.`} />;
      return <Shell user={auth.profile.display_name} admin={auth.profile.role === 'admin'} />;
  }
}
