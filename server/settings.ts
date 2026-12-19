import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';
import type { Backend, StoredKeys } from './backend.js';
import type { ServerConfig } from './config.js';

/*
 * Each mentor sets his own AI keys on the mentor page; his students use them. Keys in the server environment count
 * only for the admin (the owner), never for other mentors. They are stored AES-256-GCM encrypted with a key derived from the
 * database password (in DATABASE_URL, which lives only in the server environment), so a copy of the tables alone
 * reveals nothing. Resetting the Neon password makes stored keys unreadable: the page then asks for them again.
 */

export const KEY_NAMES = ['openrouter', 'sarvam', 'deepgram', 'gemini'] as const;
export type KeyName = (typeof KEY_NAMES)[number];

function secretOf(databaseUrl: string): string {
  const password = decodeURIComponent(new URL(databaseUrl).password);
  if (!password) throw new Error('DATABASE_URL has no password to protect the stored keys with');
  return password;
}

function cipherKey(secret: string): Buffer {
  return Buffer.from(hkdfSync('sha256', secret, 'pathshala-settings', 'app_settings keys v1', 32));
}

export function encryptKey(plain: string, databaseUrl: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', cipherKey(secretOf(databaseUrl)), iv);
  const data = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
  return ['v1', iv.toString('base64'), c.getAuthTag().toString('base64'), data.toString('base64')].join('.');
}

export function decryptKey(stored: string, databaseUrl: string): string {
  const [v, iv, tag, data] = stored.split('.');
  if (v !== 'v1' || !iv || !tag || !data) throw new Error('stored key has an unknown format');
  const d = createDecipheriv('aes-256-gcm', cipherKey(secretOf(databaseUrl)), Buffer.from(iv, 'base64'));
  d.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([d.update(Buffer.from(data, 'base64')), d.final()]).toString('utf8');
}

export interface KeyStatus {
  source: 'page' | 'server' | 'none' | 'unreadable';
  tail: string;
}

export interface LiveSettings {
  cfg: ServerConfig;
  keys: Record<KeyName, KeyStatus>;
}

const TTL_MS = 30_000;
const cache = new Map<string, { at: number; value: LiveSettings }>();

export function forgetSettings(mentorId?: string) {
  if (mentorId) cache.delete(mentorId);
  else cache.clear();
}

const tail = (k: string) => (k.length > 8 ? k.slice(-4) : '');

/**
 * The config with a mentor's stored keys applied (the page wins over the server environment, and says so). envKeys:
 * whether the server environment's keys may be used at all (the admin's own, or local mode).
 */
export function applySettings(base: ServerConfig, stored: StoredKeys, envKeys = true): LiveSettings {
  const cfg: ServerConfig = envKeys ? base : { ...base, ...Object.fromEntries(KEY_NAMES.map((n) => [n, ''])) };
  const next: ServerConfig = { ...cfg };
  const keys = {} as Record<KeyName, KeyStatus>;
  for (const name of KEY_NAMES) {
    const enc = stored[`${name}_enc`];
    if (enc) {
      try {
        next[name] = decryptKey(enc, cfg.databaseUrl);
        keys[name] = { source: 'page', tail: tail(next[name]) };
        continue;
      } catch (err) {
        console.error(`[settings] stored ${name} key could not be decrypted (was the Neon password reset?):`, err);
        keys[name] = cfg[name] ? { source: 'unreadable', tail: tail(cfg[name]) } : { source: 'unreadable', tail: '' };
        continue;
      }
    }
    keys[name] = cfg[name] ? { source: 'server', tail: tail(cfg[name]) } : { source: 'none', tail: '' };
  }
  next.photoCheck = stored.photo_check;
  next.chatModel = stored.chat_model ?? cfg.chatModel;
  next.graderModel = stored.grader_model ?? cfg.graderModel;
  next.chatProvider = stored.chat_provider;
  next.graderProvider = stored.grader_provider;
  next.geminiChatModel = stored.gemini_chat_model ?? cfg.geminiChatModel;
  next.geminiGraderModel = stored.gemini_grader_model ?? cfg.geminiGraderModel;
  next.graderThinking = stored.grader_thinking;
  next.hearing = stored.stt_provider;
  next.voiceSpeed = stored.voice_speed;
  next.deepgramLanguage = stored.deepgram_language;
  next.talk = stored.talk_enabled;
  next.questionHelp = stored.question_help;
  return { cfg: next, keys };
}

/** The settings a mentor's students (and the mentor page) use; mentorId null = local mode or no mentor. */
export async function liveSettings(cfg: ServerConfig, backend: Backend | null, mentorId: string | null): Promise<LiveSettings> {
  if (cfg.mode !== 'cloud' || !backend) return applySettings(cfg, { openrouter_enc: null, sarvam_enc: null, deepgram_enc: null, gemini_enc: null, photo_check: cfg.photoCheck, chat_model: null, grader_model: null, chat_provider: cfg.chatProvider, grader_provider: cfg.graderProvider, gemini_chat_model: null, gemini_grader_model: null, grader_thinking: cfg.graderThinking, stt_provider: cfg.hearing, voice_speed: cfg.voiceSpeed, deepgram_language: cfg.deepgramLanguage, talk_enabled: cfg.talk, question_help: cfg.questionHelp });
  if (!mentorId) throw new Error('liveSettings in cloud mode needs the mentor whose keys to use');
  const hit = cache.get(mentorId);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const [stored, mentor] = await Promise.all([backend.settings(mentorId), backend.profile(mentorId)]);
  const value = applySettings(cfg, stored, mentor?.role === 'admin');
  cache.set(mentorId, { at: Date.now(), value });
  return value;
}
