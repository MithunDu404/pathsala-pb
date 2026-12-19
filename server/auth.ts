import type { IncomingMessage } from 'node:http';
import { STUDENT_EMAIL_DOMAIN } from '../src/lib/cloud/studentLogin.js';
import type { Backend, Profile, Role, UsageDelta } from './backend.js';
import type { ServerConfig } from './config.js';
import { header, HttpError } from './http.js';

export interface Caller {
  userId: string;
  role: Role;
  profile: Profile;
}

const PROFILE_TTL_MS = 30_000;
const profiles = new Map<string, { profile: Profile | string; at: number }>();

/** Account changes call this so the next request reads the database again (on this server instance). */
export function forgetAccounts() {
  profiles.clear();
}

/**
 * The profile of a login, or why it may not use the app. A first login makes the profile: a Neon Auth user with the
 * role "admin" becomes the admin (the owner), anyone else who signed up becomes a mentor. Student logins always have
 * a profile (made with the login); the server's own admin login never gets one.
 */
async function loadProfile(backend: Backend, cfg: ServerConfig, id: string): Promise<Profile | string> {
  const profile = await backend.profile(id);
  if (profile) {
    if (profile.disabled) return 'এই Account বন্ধ করা আছে।';
    if (profile.role !== 'student') return profile;
    const mentor = profile.mentor_id ? await backend.profile(profile.mentor_id) : null;
    if (!mentor || mentor.disabled) {
      console.error(`[auth] student ${id}: mentor ${profile.mentor_id ?? '(none)'} is missing or turned off`);
      return 'এই Account এখন বন্ধ আছে। দাদাকে জানাও।';
    }
    return profile;
  }
  const user = await backend.authUser(id);
  const email = user?.email.toLowerCase() ?? '';
  if (!user || email.endsWith(`@${STUDENT_EMAIL_DOMAIN}`) || (cfg.serviceEmail && email === cfg.serviceEmail)) {
    console.error(`[auth] user id ${id} has no profile and may not get one (missing, a student login or the service login)`);
    return 'এই Account এখনও পুরো তৈরি হয়নি। দাদাকে জানাও।';
  }
  const role = user.role === 'admin' ? 'admin' : 'mentor';
  await backend.insertProfile({ id, role, display_name: (user.name || email.split('@')[0]).slice(0, 60), username: null, email, mentor_id: null });
  return (await backend.profile(id)) ?? 'The profile could not be created.';
}

async function cachedProfile(backend: Backend, cfg: ServerConfig, id: string): Promise<Profile | string> {
  const hit = profiles.get(id);
  if (hit && Date.now() - hit.at < PROFILE_TTL_MS) return hit.profile;
  const profile = await loadProfile(backend, cfg, id);
  // A refusal is not kept: the owner may give the admin role a moment later.
  if (typeof profile !== 'string') profiles.set(id, { profile, at: Date.now() });
  return profile;
}

export function localCaller(): Caller {
  return {
    userId: 'local',
    role: 'student',
    profile: {
      id: 'local',
      role: 'student',
      display_name: 'local',
      username: null,
      email: null,
      lock_lessons: false,
      tutor_enabled: true,
      disabled: false,
      mentor_id: null,
      created_at: new Date(0).toISOString(),
    },
  };
}

/** Turns a Bearer token into a user id (Neon Auth's JWKS; tests pass their own). */
export type Verify = (token: string) => Promise<string>;

/** Who is calling: a signed-in, active student, mentor or the admin. Throws 401/403 otherwise. */
export async function authenticate(req: IncomingMessage, cfg: ServerConfig, backend: Backend | null, verify: Verify): Promise<Caller> {
  if (cfg.mode === 'local') return localCaller();
  if (cfg.mode !== 'cloud' || !backend) throw new HttpError(503, 'সার্ভার এখনও সেট করা হয়নি (Neon)।');
  const token = /^Bearer (\S+)$/i.exec(header(req, 'authorization'))?.[1];
  if (!token) throw new HttpError(401, 'আগে Login করো।');
  const userId = await verify(token);
  const profile = await cachedProfile(backend, cfg, userId);
  if (typeof profile === 'string') throw new HttpError(403, profile);
  return { userId, role: profile.role, profile };
}

/** The owner only: manages the mentors. */
export function requireAdmin(caller: Caller) {
  if (caller.role !== 'admin') throw new HttpError(403, 'Admin only.');
}

/** A mentor or the admin (who is a mentor too): the mentor page. */
export function requireMentor(caller: Caller) {
  if (caller.role === 'student') throw new HttpError(403, 'Mentors only.');
}

/** Whose keys and settings this caller uses: a student's mentor's, a mentor's own; null in local mode. */
export function settingsOwner(caller: Caller): string | null {
  if (caller.userId === 'local') return null;
  return caller.role === 'student' ? caller.profile.mentor_id : caller.userId;
}

/** The AI calls are for students; a mentor's login never spends AI money. */
export function requireStudent(caller: Caller) {
  if (caller.role !== 'student') throw new HttpError(403, 'Only a student account can use this.');
}

export function requireTutor(caller: Caller) {
  if (!caller.profile.tutor_enabled) throw new HttpError(403, 'Tutor এখন বন্ধ রাখা আছে।');
}

/** Records what each student's AI use cost (no limits: the admin only sees it). */
export interface Meter {
  add(caller: Caller, delta: UsageDelta): Promise<void>;
}

export const noMeter: Meter = { add: async () => {} };

export function dbMeter(backend: Backend): Meter {
  return { add: (caller, d) => backend.usageAdd(caller.userId, settingsOwner(caller), d) };
}
