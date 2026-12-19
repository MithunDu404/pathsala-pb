import './lib/warmFonts';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/globals.css';
import App from './App';
import AppCrash from './components/AppCrash';
import { isCloud } from './lib/cloud/client';
import { getAuth, startAuth } from './lib/cloud/session';
import { warmStudentApp } from './studentPages';

// After an update the old page asks for files that no longer exist: load the new version, once.
const RELOADED = 'wbbse8_reloaded_at';
window.addEventListener('vite:preloadError', (event) => {
  if (Date.now() - Number(sessionStorage.getItem(RELOADED)) < 60_000) return;
  sessionStorage.setItem(RELOADED, String(Date.now()));
  event.preventDefault();
  location.reload();
});

if (isCloud()) startAuth();
if (['signedIn', 'local'].includes(getAuth().kind) && !location.hash.startsWith('#/mentor')) warmStudentApp();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppCrash>
      <App />
    </AppCrash>
  </StrictMode>,
);
