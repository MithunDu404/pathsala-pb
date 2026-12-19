import { preloadable } from './lib/preloadable';

// Home and the frame around it bring all the lessons with them, so the login page must not wait for them.
export const AppShell = preloadable(() => import('./components/layout/AppShell'));
export const HomePage = preloadable(() => import('./pages/HomePage'));
export const SaveWarning = preloadable(() => import('./components/SaveWarning'));

export async function loadStudentApp() {
  const [sync] = await Promise.all([import('./lib/cloud/sync'), AppShell.preload(), HomePage.preload(), SaveWarning.preload()]);
  return sync;
}

/** Starts the download early; the page that needs it reports a failure. */
export function warmStudentApp() {
  loadStudentApp().catch((err: unknown) => console.warn('The student pages could not be fetched ahead of time; they load when opened.', err));
}
