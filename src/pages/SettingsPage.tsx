import { useConfirm } from '../components/ConfirmDialog';
import { useEffect, useRef, useState } from 'react';
import { VOICE_SPEEDS } from '../state/schema';
import { clearAllPhotoDrafts } from '../lib/photoDrafts';
import { dismissLoadError, exportBackup, importBackup, resetAll, setVoiceSpeed, useStore } from '../state/store';
import { keyHeaders, setKeys, useKeys, type ApiKeys } from '../lib/ai/keys';
import { toBnDigits } from '../lib/bn';
import { useReadAloud } from '../lib/voice/useReadAloud';
import { isCloud } from '../lib/cloud/client';
import { signOut, useAuth } from '../lib/cloud/session';
import { tutorAllowed } from '../state/progress';
import { childMessage } from '../lib/childMessage';
import { getSyncStatus, syncNow, useSyncStatus } from '../lib/cloud/sync';
import { formatLocalDate } from '../lib/srs';
import Notice from '../components/Notice';

type CheckResult = Record<'openrouter' | 'sarvam' | 'deepgram' | 'gemini', { ok: boolean; message: string }>;

const KEY_FIELDS: { id: 'openrouter' | 'sarvam' | 'deepgram' | 'gemini'; label: string; use: string; placeholder: string }[] = [
  { id: 'openrouter', label: 'OpenRouter', use: 'পাঠের কাজের পরীক্ষক আর প্রশ্নের উত্তর দেওয়া টিউটর', placeholder: 'sk-or-…' },
  { id: 'sarvam', label: 'Sarvam', use: 'বাংলা গলায় পড়ে শোনানো, আর কথা শুনে লেখা', placeholder: 'sk_…' },
  { id: 'deepgram', label: 'Deepgram', use: 'কথা শোনার বিকল্প ব্যবস্থা (তুলনা করে দেখার জন্য)', placeholder: '' },
  { id: 'gemini', label: 'Google AI Studio (Gemini)', use: 'কথা শোনার আরেক ব্যবস্থা, টিউটরের সাথে কথা বলা, ছবি দেখে নেওয়া', placeholder: 'AIza…' },
];

const STT_NAMES = { sarvam: 'Sarvam', deepgram: 'Deepgram', gemini: 'Gemini' } as const;

function KeyField({ field, value }: { field: (typeof KEY_FIELDS)[number]; value: string }) {
  const [shown, setShown] = useState(false);
  const id = `key-${field.id}`;
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2">
        <span className="font-semibold">{field.label}</span>
        <span className="text-right text-[13px] text-ink-3">{field.use}</span>
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          autoComplete="off"
          spellCheck={false}
          value={value}
          placeholder={field.placeholder}
          onChange={(e) => setKeys({ [field.id]: e.target.value } as Partial<ApiKeys>)}
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-line-strong bg-card px-3 font-mono text-[16px] outline-none focus:border-[var(--subject-science)]"
        />
        <button type="button" onClick={() => setShown((s) => !s)} className="min-h-11 shrink-0 rounded-lg border border-line px-3 text-[14px] text-ink-2">
          {shown ? 'লুকাও' : 'দেখাও'}
        </button>
      </div>
    </div>
  );
}

const timeFmt = new Intl.DateTimeFormat('bn-IN', { hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

function AccountSection() {
  const auth = useAuth();
  const sync = useSyncStatus();
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [confirm, dialog] = useConfirm();
  if (auth.kind !== 'signedIn') return null;

  async function leave() {
    setError('');
    setLeaving(true);
    try {
      await syncNow();
      const synced = getSyncStatus().kind === 'idle';
      const ok = await confirm({
        title: 'Logout করবে?',
        body: synced
          ? 'তোমার অগ্রগতি Sync হয়ে গেছে, কিছু হারাবে না। আবার ঢুকতে Username আর Password লাগবে।'
          : 'নতুন পড়াশোনা এখনও Sync হয়নি, শুধু এই ফোনেই আছে। Internet চালু করে আগে “এখনই Sync করো” টিপলে ভালো। এখন Logout করলে আবার এই ফোনেই Login করতে হবে, নইলে ওই অংশটা পাবে না।',
        confirm: 'Logout',
        cancel: 'না, থাক',
        tone: synced ? 'primary' : 'danger',
      });
      if (!ok) return;
      await signOut();
    } catch (err) {
      console.error('Logout failed.', err);
      setError(childMessage(err));
    } finally {
      setLeaving(false);
    }
  }

  return (
    <section className="paper space-y-3 px-5 pb-7 pt-6">
      <h2 className="text-lg">Account</h2>
      <p>
        <span className="font-semibold">{auth.profile.display_name}</span>
        {auth.profile.username && <span className="ml-2 font-mono text-[14px] text-ink-3">{auth.profile.username}</span>}
      </p>
      <p className="text-[15px] text-ink-2">
        {sync.kind === 'syncing'
          ? 'Sync হচ্ছে…'
          : sync.kind === 'offline'
            ? 'ইন্টারনেট নেই। অগ্রগতি এই ফোনে জমা থাকছে, নেট এলে নিজে থেকেই পাঠানো হবে।'
            : sync.lastSyncedAt
              ? `শেষ Sync: ${timeFmt.format(new Date(sync.lastSyncedAt))}`
              : 'এখনও Sync হয়নি।'}
      </p>
      {sync.kind === 'error' && <Notice>{sync.message}</Notice>}
      <button type="button" onClick={() => void syncNow()} disabled={sync.kind === 'syncing'} className="min-h-12 w-full rounded-xl border border-line-strong bg-card px-3 font-semibold disabled:opacity-50">
        এখনই Sync করো
      </button>
      {error && <Notice>{error}</Notice>}
      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-[14px] text-ink-3">অন্য কারও ফোন হলে কাজ শেষে Logout করো।</p>
        <button type="button" onClick={() => void leave()} disabled={leaving} className="min-h-11 shrink-0 rounded-lg px-3 font-semibold text-ink-2 underline underline-offset-4">
          {leaving ? 'একটু দাঁড়াও…' : 'Logout'}
        </button>
      </div>
      {dialog}
    </section>
  );
}

export default function SettingsPage() {
  const { state, loadError } = useStore();
  const keys = useKeys();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [check, setCheck] = useState<CheckResult | 'checking' | { error: string } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const voice = useReadAloud();
  const cloud = isCloud();
  const [confirm, dialog] = useConfirm();
  const [resetError, setResetError] = useState('');

  useEffect(() => {
    setCheck(null);
  }, [keys.openrouter, keys.sarvam, keys.deepgram, keys.gemini]);

  async function runCheck() {
    setCheck('checking');
    try {
      const r = await fetch('./api/check', { method: 'POST', headers: keyHeaders() });
      if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) throw new Error(`সার্ভার সাড়া দেয়নি (${r.status}) — অ্যাপটা npm run dev দিয়ে চালু আছে তো?`);
      setCheck((await r.json()) as CheckResult);
    } catch (err) {
      setCheck({ error: err instanceof Error ? err.message : String(err) });
    }
  }

  function download() {
    const blob = new Blob([JSON.stringify(exportBackup(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pathshala8-backup-${formatLocalDate()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    setMessage({ ok: true, text: 'ব্যাকআপ ফাইল ডাউনলোড হয়েছে।' });
  }

  async function upload(f: File) {
    const ok = await confirm({
      title: 'এই ব্যাকআপটা বসাবে?',
      body: 'এই ফোনের এখনকার সব অগ্রগতি মুছে গিয়ে ব্যাকআপের অগ্রগতি বসবে। দরকার হলে আগে এখনকারটার “ব্যাকআপ নাও”।',
      confirm: 'ব্যাকআপ বসাও',
      cancel: 'না, থাক',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      importBackup(await f.text());
      setMessage({ ok: true, text: 'ব্যাকআপ থেকে সব অগ্রগতি ফিরিয়ে আনা হয়েছে।' });
    } catch (err) {
      console.error('Backup import failed.', err);
      setMessage({ ok: false, text: childMessage(err) });
    }
  }

  const section = 'paper space-y-3 px-5 pb-7 pt-6';

  return (
    <div className="space-y-8">
      <h1 className="text-[38px] leading-tight">Settings</h1>
      {loadError && <Notice action={{ label: 'ঠিক আছে', onClick: dismissLoadError }}>{loadError}</Notice>}

      {cloud ? <AccountSection /> : (
        <section className={section}>
          <h2 className="text-lg">AI ও ভয়েসের key</h2>
          <p className="text-[14.5px] text-ink-2">key এই ফোনেই থাকে, ব্যাকআপ ফাইলে যায় না। এখানে বসানো key কম্পিউটারের .env.local-এর key-এর বদলে ব্যবহার হয়।</p>
          {KEY_FIELDS.map((f) => (
            <KeyField key={f.id} field={f} value={keys[f.id]} />
          ))}
  
          <button type="button" onClick={() => void runCheck()} disabled={check === 'checking'} className="min-h-11 rounded-lg border border-line-strong px-4 font-semibold">
            {check === 'checking' ? 'যাচাই হচ্ছে…' : 'key যাচাই করো'}
          </button>
          {check && check !== 'checking' && (
            'error' in check ? (
              <p className="text-[15px] text-wrong-ink">{check.error as string}</p>
            ) : (
              <ul className="space-y-1 text-[15px]">
                {KEY_FIELDS.map((f) => {
                  const r = (check as CheckResult)[f.id];
                  return (
                    <li key={f.id} className={r.ok ? 'text-ok-ink' : 'text-wrong-ink'}>
                      {r.ok ? '✓' : '✗'} {f.label}: {r.message}
                    </li>
                  );
                })}
              </ul>
            )
          )}
        </section>
      )}

      {!cloud && tutorAllowed() && (
        <section className={section}>
          <h2 className="text-lg">কথা শোনার ব্যবস্থা</h2>
          <p className="text-[14.5px] text-ink-2">দিদিকে মুখে প্রশ্ন করলে কে তোমার কথা শুনে লিখবে। তিনটে বলে দেখে যেটা ভালো বোঝে সেটা রাখো।</p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="কথা শোনার ব্যবস্থা">
            {(['sarvam', 'deepgram', 'gemini'] as const).map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={keys.sttProvider === p}
                onClick={() => setKeys({ sttProvider: p })}
                className={`min-h-11 rounded-lg border font-semibold ${keys.sttProvider === p ? 'border-[var(--subject-science)] bg-[var(--subject-science)] text-card' : 'border-line'}`}
              >
                {STT_NAMES[p]}
              </button>
            ))}
          </div>
        </section>
      )}

      {!cloud && tutorAllowed() && (
        <section className={section}>
          <h2 className="text-lg">দিদির কথা বলার গতি</h2>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="দিদির কথা বলার গতি">
            {VOICE_SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={state.preferences.voiceSpeed === s}
                onClick={() => setVoiceSpeed(s)}
                className={`min-h-11 rounded-lg border font-semibold ${state.preferences.voiceSpeed === s ? 'border-[var(--subject-science)] bg-[var(--subject-science)] text-card' : 'border-line'}`}
              >
                {toBnDigits(s.toFixed(1))}×
              </button>
            ))}
          </div>
          <button
            type="button"
            className="min-h-11 rounded-lg border border-line px-4"
            onClick={() =>
              void voice.play([
                { text: 'নমস্কার! আমি তোমার পাঠশালার দিদি। কোনো কিছু না বুঝলে আমাকে জিজ্ঞাসা কোরো।', lang: 'bn-IN' },
                { text: 'And I can read English too.', lang: 'en-IN' },
              ])
            }
          >
            গলা শুনে দেখো
          </button>
          {voice.state.status === 'error' && <Notice>{voice.state.message}</Notice>}
        </section>
      )}

      <section className={section}>
        <h2 className="text-lg">ব্যাকআপ</h2>
        <p className="text-[15px] text-ink-2">
          {cloud ? 'অগ্রগতি এই ফোনে আর অনলাইনে দুই জায়গাতেই থাকে। চাইলে একটা ফাইলেও রেখে দিতে পারো।' : 'সব অগ্রগতি এই ফোনেই জমা থাকে। মাঝে মাঝে ব্যাকআপ ফাইল রেখে দাও।'}
        </p>
        <div className={`grid gap-2 ${cloud ? '' : 'grid-cols-2'}`}>
          <button type="button" onClick={download} className="min-h-11 rounded-lg border border-line px-3 font-semibold">
            ব্যাকআপ নাও
          </button>
          {!cloud && (
            <button type="button" onClick={() => file.current?.click()} className="min-h-11 rounded-lg border border-line px-3 font-semibold">
              ফিরিয়ে আনো
            </button>
          )}
        </div>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
            e.target.value = '';
          }}
        />
        {message &&
          (message.ok ? (
            <p role="status" className="text-[15px] text-ok-ink">
              {message.text}
            </p>
          ) : (
            <Notice>{message.text}</Notice>
          ))}
      </section>

      {!cloud && (
        <section className="paper px-5 pb-6 pt-6">
          <button
            type="button"
            className="min-h-11 rounded-lg border border-wrong px-3 text-[15px] font-semibold text-wrong-ink"
            onClick={async () => {
              const ok = await confirm({
                title: 'সব অগ্রগতি মুছে দেবে?',
                body: 'সব পাস, তারা আর লেখা উত্তর এই ফোন থেকে মুছে যাবে, ফেরানো যাবে না। আগে “ব্যাকআপ” নিয়ে রাখো।',
                confirm: 'সব মুছে দাও',
                cancel: 'না, থাক',
                tone: 'danger',
              });
              if (!ok) return;
              resetAll();
              setResetError('');
              await clearAllPhotoDrafts().catch((err: unknown) => {
                console.error('Photo drafts could not be cleared.', err);
                setResetError('অগ্রগতি মোছা হয়েছে, কিন্তু উত্তরের কিছু ছবি এই ফোনে থেকে গেছে। আবার চাপলে সেগুলোও মুছে যাবে।');
              });
            }}
          >
            সব অগ্রগতি মুছে নতুন করে শুরু করো
          </button>
          {resetError && <Notice className="mt-2">{resetError}</Notice>}
        </section>
      )}
      {dialog}
    </div>
  );
}
