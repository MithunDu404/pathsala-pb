import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigationType } from 'react-router';
import StudentGate from './components/StudentGate';
import { AppShell, HomePage, SaveWarning } from './studentPages';
import { useAuth } from './lib/cloud/session';
import { preloadable } from './lib/preloadable';

const SubjectPage = preloadable(() => import('./pages/SubjectPage'));
const ChapterPage = preloadable(() => import('./pages/ChapterPage'));
const LessonPlayer = preloadable(() => import('./pages/LessonPlayer'));
const AssignmentPage = preloadable(() => import('./pages/AssignmentPage'));
const RevisionPage = lazy(() => import('./pages/RevisionPage'));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const MentorApp = lazy(() => import('./mentor/MentorApp'));
const TasksPage = lazy(() => import('./pages/TasksPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const FigurePreviewPage = import.meta.env.DEV ? lazy(() => import('./pages/FigurePreviewPage')) : null;

function Loading() {
  return <div className="p-8 text-center text-ink-3">লোড হচ্ছে…</div>;
}

/** A new page opens at its top; Back keeps the browser's own position. */
function ScrollToTop() {
  const { pathname } = useLocation();
  const how = useNavigationType();
  useEffect(() => {
    if (how !== 'POP') window.scrollTo({ top: 0, left: 0 });
  }, [pathname, how]);
  return null;
}

/** The study pages are fetched and started while the phone is idle, so the first tap on a lesson opens it at once. */
function WarmStudyPages() {
  const { pathname } = useLocation();
  const { kind } = useAuth();
  // Only from the lists (home, subject, chapter…): started on a lesson, the work landed on his first page turn.
  const lists = (kind === 'signedIn' || kind === 'local') && !pathname.startsWith('/mentor') && !pathname.startsWith('/lesson/');
  useEffect(() => {
    if (!lists) return;
    const warm = () => {
      for (const page of [LessonPlayer, AssignmentPage, ChapterPage, SubjectPage]) page.preload().catch((err: unknown) => console.warn('A page could not be fetched ahead of time; it loads when opened.', err));
    };
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(warm, { timeout: 3000 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(warm, 1500);
    return () => clearTimeout(id);
  }, [lists]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <WarmStudyPages />
      <Suspense fallback={<Loading />}>
        <Routes>
          {FigurePreviewPage && <Route path="/dev/figure/:visualId" element={<FigurePreviewPage />} />}
          <Route path="/mentor/*" element={<MentorApp />} />
          <Route
            element={
              <StudentGate>
                <SaveWarning />
                <Outlet />
              </StudentGate>
            }
          >
            <Route path="/lesson/:lessonId" element={<LessonPlayer />} />
            <Route path="/lesson/:lessonId/kaj" element={<AssignmentPage />} />
            <Route element={<AppShell />}>
              <Route index element={<HomePage />} />
              <Route path="login" element={<Navigate to="/" replace />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="subject/:subjectId" element={<SubjectPage />} />
              <Route path="chapter/:subjectId/:chapterId" element={<ChapterPage />} />
              <Route path="revision" element={<RevisionPage />} />
              <Route path="progress" element={<ProgressPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
