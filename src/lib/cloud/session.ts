import { useSyncExternalStore } from 'react';
import { cloudSetup } from './client';
import { loginEmail } from './studentLogin';
import { childMessage, SOMETHING_WRONG } from '../childMessage';

/*
 * Login with Neon Auth (Managed Better Auth) through this site's /api/auth (server/neonAuth.ts). The login itself is
 * an http-only cookie no script can read; get-session gives a JWT for /api calls, good for about 15 minutes.
 */

export interface Profile {
  id: string;
  /** admin = the owner, a mentor who also manages the other mentors. */
  role: 'student' | 'mentor' | 'admin';
  display_name: string;
  username: string | null;
  email: string | null;
  lock_lessons: boolean;
  tutor_enabled: boolean;
  disabled: boolean;
  mentor_id: string | null;
  created_at: string;
}

export type AuthState =
  | { kind: 'local' }
  | { kind: 'broken'; message: string }
  | { kind: 'loading' }
  | { kind: 'signedOut'; message?: string }
  | { kind: 'signedIn'; userId: string; profile: Profile; offline: boolean };

const ACCOUNT_KEY = 'wbbse8_account_v1';
const MINUTE_MS = 60_000;
const NO_INTERNET = 'ইন্টারনেট নেই। সংযোগ দেখে আবার চেষ্টা করতে হবে।';

/** The server could not be reached: not the same as "nobody is signed in". */
class Unreachable extends Error {}

function initial(): AuthState {
  const setup = cloudSetup();
  if (setup.kind === 'local') return { kind: 'local' };
  if (setup.kind === 'broken') return { kind: 'broken', message: setup.message };
  return { kind: 'loading' };
}

let state: AuthState = initial();
const listeners = new Set<() => void>();

function set(next: AuthState) {
  state = next;
  listeners.forEach((l) => l());
}

export function getAuth(): AuthState {
  return state;
}

export function onAuthChange(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAuth(): AuthState {
  return useSyncExternalStore(onAuthChange, () => state);
}

/** False on a device where nobody is logged in: the login form need not wait for the server to say so. */
export const hasSavedAccount = () => localStorage.getItem(ACCOUNT_KEY) !== null;

function cachedProfile(userId?: string): Profile | null {
  const raw = localStorage.getItem(ACCOUNT_KEY);
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Profile;
    return userId === undefined || p.id === userId ? p : null;
  } catch (err) {
    console.error(`Saved account in ${ACCOUNT_KEY} could not be read.`, err);
    return null;
  }
}

/** Without internet the login cannot be checked, but the student of this phone can still study. */
function openOffline(): boolean {
  const cached = cachedProfile();
  if (cached?.role !== 'student') return false;
  set({ kind: 'signedIn', userId: cached.id, profile: cached, offline: true });
  return true;
}

async function authRequest(path: string, body?: Record<string, unknown>): Promise<Response> {
  let r: Response;
  try {
    r = await fetch(`./api/auth/${path}`, body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  } catch (err) {
    throw new Unreachable(NO_INTERNET, { cause: err });
  }
  if (r.ok) return r;
  const problem = (await r.json().catch(() => ({}))) as { code?: string; message?: string; error?: { message?: string } };
  const message = problem.message ?? problem.error?.message ?? `The login server answered ${r.status}.`;
  if (r.status >= 500) throw new Unreachable(message);
  throw new Error(problem.code ? `${problem.code}: ${message}` : message);
}

let token: { value: string; until: number } | null = null;
let asking: Promise<string | null> | null = null;

/** When a token runs out, counted from now because this device's clock may be wrong. */
function keep(jwt: string) {
  const { iat, exp } = JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as { iat?: number; exp: number };
  const lifeMs = typeof iat === 'number' ? (exp - iat) * 1000 : exp * 1000 - Date.now();
  token = { value: jwt, until: Date.now() + lifeMs - MINUTE_MS };
}

/** Asks Neon Auth who is signed in; returns the user id, or null for nobody. Throws Unreachable when offline. */
function checkSession(): Promise<string | null> {
  asking ??= (async () => {
    const r = await authRequest('get-session');
    const session = (await r.json()) as { user?: { id: string } } | null;
    const jwt = r.headers.get('set-auth-jwt');
    token = null;
    if (!session?.user) return null;
    if (!jwt) throw new Error('Neon Auth sent no token for the app.');
    keep(jwt);
    return session.user.id;
  })().finally(() => {
    asking = null;
  });
  return asking;
}

/** The current token for /api calls, renewed when it is about to run out; null when nobody is signed in. */
export async function accessToken(): Promise<string | null> {
  if (cloudSetup().kind !== 'cloud') return null;
  if (token && token.until > Date.now()) return token.value;
  try {
    if (!(await checkSession())) return null;
  } catch (err) {
    throw new Error(friendlyAuthError(err instanceof Error ? err.message : String(err)), { cause: err });
  }
  return token?.value ?? null;
}

async function fetchProfile(): Promise<{ profile: Profile } | { refused: string }> {
  const jwt = await accessToken();
  if (!jwt) return { refused: '' };
  let r: Response;
  try {
    r = await fetch('./api/me', { method: 'POST', headers: { authorization: `Bearer ${jwt}` } });
  } catch (err) {
    throw new Unreachable(NO_INTERNET, { cause: err });
  }
  const json = (await r.json().catch(() => null)) as (Profile & { error?: { message?: string } }) | null;
  if (r.status === 403) return { refused: json?.error?.message ?? 'এই Account দিয়ে ঢোকা যাবে না।' };
  if (!r.ok || !json) throw new Unreachable(json?.error?.message ?? `Server সাড়া দেয়নি (${r.status})`);
  return { profile: json };
}

async function refuse(message: string) {
  localStorage.removeItem(ACCOUNT_KEY);
  token = null;
  await authRequest('sign-out', {}).catch((err: unknown) => console.error('Sign-out after a refused login failed:', err));
  set({ kind: 'signedOut', message });
}

let loads = 0;

/** Reads who is signed in and their profile. */
async function load() {
  const mine = ++loads;
  try {
    const userId = await checkSession();
    if (mine !== loads) return;
    if (!userId) {
      localStorage.removeItem(ACCOUNT_KEY);
      // Keeps the reason when the app itself just signed him out.
      if (state.kind !== 'signedOut') set({ kind: 'signedOut' });
      return;
    }
    const got = await fetchProfile();
    if (mine !== loads) return;
    if ('refused' in got) return refuse(got.refused);
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(got.profile));
    set({ kind: 'signedIn', userId, profile: got.profile, offline: false });
  } catch (err) {
    if (mine !== loads) return;
    if (err instanceof Unreachable && openOffline()) return;
    console.error('Login check failed:', err);
    set({ kind: 'signedOut', message: friendlyAuthError(err instanceof Error ? err.message : String(err)) });
  }
}

/** Picks up what the admin changed (tutor off, lesson order, account turned off) while the app stays open. */
async function refreshProfile() {
  if (state.kind !== 'signedIn' || state.offline || !navigator.onLine) return;
  const { userId } = state;
  try {
    const got = await fetchProfile();
    if (state.kind !== 'signedIn' || state.userId !== userId) return;
    if ('refused' in got) return refuse(got.refused);
    if (JSON.stringify(got.profile) === JSON.stringify(state.profile)) return;
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(got.profile));
    set({ ...state, profile: got.profile });
  } catch (err) {
    console.warn('The account could not be refreshed; the last known settings stay.', err);
  }
}

let started = false;

/** Reads the saved login (if any) and keeps the profile fresh. */
export function startAuth() {
  if (started || state.kind !== 'loading') return;
  started = true;
  // The student of this phone opens his lessons at once, as offline; load() confirms the login (or signs out) a moment
  // later. Waiting for get-session + /api/me first kept every app start on "লোড হচ্ছে…" for one to several seconds.
  openOffline();
  void load();
  window.addEventListener('online', () => {
    if (state.kind === 'signedIn' && state.offline) void load();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void refreshProfile();
  });
  setInterval(() => void refreshProfile(), 5 * 60 * 1000);
}

export function friendlyAuthError(message: string, english = false): string {
  const low = message.toLowerCase();
  if (english) {
    if (low.includes('invalid email or password') || low.includes('invalid_email_or_password')) return 'Wrong email or password.';
    if (low.includes('banned')) return 'This account is turned off.';
    if (low.includes('failed to fetch') || low.includes('network') || message === NO_INTERNET) return 'No internet connection. Check it and try again.';
    return message;
  }
  if (low.includes('invalid email or password') || low.includes('invalid_email_or_password')) return 'Username বা Password ভুল।';
  if (low.includes('banned')) return 'এই Account বন্ধ করা আছে।';
  if (low.includes('too many') || low.includes('rate limit')) return 'অনেকবার চেষ্টা হয়েছে। একটু পরে আবার চেষ্টা করতে হবে।';
  if (low.includes('failed to fetch') || low.includes('network')) return NO_INTERNET;
  const plain = childMessage(new Error(message));
  if (plain !== SOMETHING_WRONG) return plain;
  console.error('Login failed:', message);
  return 'Login করা গেল না। একটু পরে আবার চেষ্টা করো।';
}

export async function signIn(name: string, password: string, english = false): Promise<void> {
  // A check that began before this login would answer "nobody". Its failure is load()'s to report.
  await asking?.catch(() => null);
  try {
    await authRequest('sign-in/email', { email: loginEmail(name), password });
  } catch (err) {
    throw new Error(friendlyAuthError(err instanceof Error ? err.message : String(err), english), { cause: err });
  }
  token = null;
  await load();
  if (state.kind === 'signedOut' && !state.message) {
    throw new Error(english ? 'This browser blocked the login cookie. Allow cookies for this site and try again.' : 'এই ব্রাউজার Login আটকে দিয়েছে। ব্রাউজারের Settings-এ এই সাইটের cookie চালু করে আবার চেষ্টা করো।');
  }
}

/** The owner's one-time admin login (sign-up is turned off in Neon Auth afterwards; see db/SETUP.md). */
export async function signUp(name: string, email: string, password: string): Promise<void> {
  try {
    await authRequest('sign-up/email', { name, email: email.trim().toLowerCase(), password });
  } catch (err) {
    throw new Error(friendlyAuthError(err instanceof Error ? err.message : String(err), true), { cause: err });
  }
  token = null;
  await load();
}

export async function signOut(): Promise<void> {
  localStorage.removeItem(ACCOUNT_KEY);
  token = null;
  await authRequest('sign-out', {});
  set({ kind: 'signedOut' });
}

export async function changeOwnPassword(currentPassword: string, newPassword: string): Promise<void> {
  try {
    await authRequest('change-password', { currentPassword, newPassword, revokeOtherSessions: true });
  } catch (err) {
    throw new Error(friendlyAuthError(err instanceof Error ? err.message : String(err), true), { cause: err });
  }
  token = null;
}
