import { useMemo, useState, type FormEvent } from 'react';
import { useConfirm } from '../components/ConfirmDialog';
import { checkServerKeys, mentorAction, modelList, serverKeys, type ChosenModel, type KeyName, type KeyStatus, type RoleModels, type ServerKeys, type Switches } from './api';
import { DEEPGRAM_LANGUAGES, HEARING, PROVIDERS, THINKING, VOICE_SPEEDS, type DeepgramLanguage, type Hearing, type Provider, type Thinking, type VoiceSpeed } from '../../server/config';
import { DECISION_MODEL, LIVE_MODEL, TRANSCRIBE_MODEL } from '../../server/gemini';
import { DEEPGRAM_STT_MODEL, SARVAM_STT_MODEL, SARVAM_TTS_MODEL, SPEAKERS } from '../lib/voice/config';
import { filterModels, formatContext, formatPrice, modelProblem, type GraderCost, type ModelInfo, type ModelRole, type ModelSort } from './models';
import { Badge, btn, btnDanger, btnGhost, btnPrimary, btnSm, card, ErrorText, Field, input, Loading, Note, PageHead, Toggle, usd, useAction, useLoad } from './ui';

const KEYS: { name: KeyName; label: string; hint: string }[] = [
  { name: 'openrouter', label: 'OpenRouter', hint: 'AI examiner and tutor, unless they run on Google AI Studio (AI models below). openrouter.ai → Keys. Set a credit limit on the key there too.' },
  { name: 'sarvam', label: 'Sarvam', hint: 'Bengali voice (speaking and listening). dashboard.sarvam.ai → API keys.' },
  { name: 'deepgram', label: 'Deepgram (optional)', hint: 'Only if a student chooses Deepgram for listening.' },
  {
    name: 'gemini',
    label: 'Google AI Studio (optional)',
    hint: 'Gemini hearing, talking with the tutor, the photo check, and the tutor or examiner when they run on Google AI Studio. aistudio.google.com → Get API key. Students only ever get one-use tokens.',
  },
];

const SOURCE: Record<KeyStatus['source'], string> = {
  page: 'set here',
  server: 'from the server environment',
  none: 'not set',
  unreadable: 'stored key unreadable (Neon password reset?): enter it again',
};

function KeyRow({ name, label, hint, status, onSaved }: { name: KeyName; label: string; hint: string; status: KeyStatus; onSaved: () => void }) {
  const [value, setValue] = useState('');
  const act = useAction();
  const [confirm, dialog] = useConfirm();

  async function save(e: FormEvent) {
    e.preventDefault();
    if (await act.run(() => mentorAction({ action: 'setKeys', [name]: value.trim() }), `${label} key saved. Press “Check keys” to test it.`)) {
      setValue('');
      onSaved();
    }
  }

  async function remove() {
    const ok = await confirm({
      title: `Remove the ${label} key?`,
      body: 'The stored key is deleted. Unless the server environment has one, this feature stops working for all your students.',
      confirm: 'Remove key',
      tone: 'danger',
    });
    if (!ok) return;
    if (await act.run(() => mentorAction({ action: 'setKeys', [name]: null }), `${label} key removed.`)) onSaved();
  }

  return (
    <form onSubmit={(e) => void save(e)} className="space-y-2 border-t border-line pt-3 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-semibold">{label}</span>
        <span className={`text-[14px] ${status.source === 'none' || status.source === 'unreadable' ? 'font-semibold text-wrong-ink' : 'text-ink-2'}`}>
          {SOURCE[status.source]}
          {status.tail && <span className="font-mono"> …{status.tail}</span>}
        </span>
      </div>
      <Field label={`New ${label} key`} hint={hint}>
        <input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="new-password"
          spellCheck={false}
          placeholder="paste the key"
          className={`${input} font-mono`}
        />
      </Field>
      <div className="flex gap-2">
        <button type="submit" disabled={act.busy || value.trim().length < 10} className={btnPrimary}>
          Save
        </button>
        {status.source === 'page' || status.source === 'unreadable' ? (
          <button type="button" disabled={act.busy} onClick={() => void remove()} className={btnDanger}>
            Remove stored key
          </button>
        ) : null}
      </div>
      {act.done && <Note>{act.done}</Note>}
      <ErrorText error={act.error} />
      {dialog}
    </form>
  );
}

function KeyCheck() {
  const [result, setResult] = useState<Record<string, { ok: boolean; message: string }> | null>(null);
  const act = useAction();
  return (
    <section className={`${card} space-y-3`}>
      <h2 className="text-lg">Check keys</h2>
      <p className="text-[14px] text-ink-3">Makes one tiny real call with each key the server is using now.</p>
      <button type="button" disabled={act.busy} onClick={() => void act.run(async () => setResult(await checkServerKeys()))} className={btn}>
        {act.busy ? 'Checking…' : 'Check keys'}
      </button>
      {result && (
        <ul className="space-y-1 text-[14.5px]">
          {Object.entries(result).map(([name, r]) => (
            <li key={name}>
              <span className={`font-semibold ${r.ok ? 'text-ok-ink' : 'text-wrong-ink'}`}>
                {r.ok ? '✓' : '✗'} {name}
              </span>
              <span className="text-ink-2"> — {r.message}</span>
            </li>
          ))}
        </ul>
      )}
      <ErrorText error={act.error} />
    </section>
  );
}

function PhotoCheck({ on, hasKey, onSaved }: { on: boolean; hasKey: boolean; onSaved: () => void }) {
  const act = useAction();
  return (
    <section id="job-photo" className={`${card} space-y-3`}>
      <h2 className="text-lg">Gemini Decision</h2>
      <Toggle
        checked={on}
        disabled={act.busy}
        onChange={(v) => void act.run(() => mentorAction({ action: 'setPhotoCheck', on: v }), v ? 'Photo check on.' : 'Photo check off.').then((ok) => ok && onSaved())}
        label="Check answer photos before grading"
        hint="Before the examiner is called, Gemini Decision looks at each paper or drawing answer. A blurry or dark photo, an empty page or the wrong question gets a retake message instead of an examiner try. It never passes or fails an answer. If Decision fails, grading goes on as usual and the AI usage page counts the failure."
      />
      {on && !hasKey && <p role="alert" className="text-[14px] font-semibold text-wrong-ink">Needs the Google AI Studio key: without it every photo goes straight to the examiner.</p>}
      {act.done && <Note>{act.done}</Note>}
      <ErrorText error={act.error} />
    </section>
  );
}

const HEARING_TEXT: Record<Hearing, { label: string; does: string; key: KeyName }> = {
  sarvam: { label: 'Sarvam', does: `Sarvam ${SARVAM_STT_MODEL}: records the question, then turns it into text. Made for Indian languages.`, key: 'sarvam' },
  deepgram: { label: 'Deepgram', does: `Deepgram ${DEEPGRAM_STT_MODEL}: records the question, then turns it into text.`, key: 'deepgram' },
  gemini: {
    label: 'Gemini',
    does: `Gemini Transcribe Live (${TRANSCRIBE_MODEL}) on the Google AI Studio key: streams while he talks, with the lesson's words as hints. AI Studio's free tier has daily limits for it; see aistudio.google.com/rate-limit.`,
    key: 'gemini',
  },
};

const hasKey = (s: KeyStatus) => s.source === 'page' || s.source === 'server';

function Choice<T extends string | number>({ label, options, value, name, disabled, onPick }: { label: string; options: readonly T[]; value: T; name: (v: T) => string; disabled: boolean; onPick: (v: T) => void }) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={o === value}
          disabled={disabled}
          onClick={() => o !== value && onPick(o)}
          className={`min-h-11 rounded-lg border font-semibold ${o === value ? 'border-[var(--subject-science)] bg-[var(--subject-science)] text-card' : 'border-line hover:bg-muted'}`}
        >
          {name(o)}
        </button>
      ))}
    </div>
  );
}

const DEEPGRAM_LANGUAGE_TEXT: Record<DeepgramLanguage, { label: string; does: string }> = {
  multi: { label: 'Bengali + English', does: 'Understands Bengali with English words mixed in (the subject words he uses).' },
  bn: { label: 'Bengali only', does: 'Listens for Bengali only. May spell English words he says in Bengali letters, or miss them.' },
};

function Voice({ voice, keys, onSaved }: { voice: ServerKeys['voice']; keys: Record<KeyName, KeyStatus>; onSaved: () => void }) {
  const act = useAction();
  const save = (patch: { hearing?: Hearing; speed?: VoiceSpeed; deepgramLanguage?: DeepgramLanguage }, done: string) =>
    void act.run(() => mentorAction({ action: 'setVoice', ...patch }), `${done} Students get it within 30 seconds.`).then((ok) => ok && onSaved());
  const missing = !hasKey(keys[HEARING_TEXT[voice.hearing].key]);
  return (
    <section id="job-voice" className={`${card} space-y-4`}>
      <h2 className="text-lg">Voice</h2>
      <div className="space-y-2">
        <p className="font-semibold">Hearing</p>
        <p className="text-[14px] text-ink-3">Who turns a spoken question to the tutor into text, for all your students. Try all three on real Bengali and keep the one that understands best.</p>
        <Choice label="Hearing" options={HEARING} value={voice.hearing} name={(h) => HEARING_TEXT[h].label} disabled={act.busy} onPick={(h) => save({ hearing: h }, `Hearing: ${HEARING_TEXT[h].label}.`)} />
        <p className="text-[14px] text-ink-2">{HEARING_TEXT[voice.hearing].does}</p>
        {missing && <p role="alert" className="text-[14px] font-semibold text-wrong-ink">Needs the {HEARING_TEXT[voice.hearing].label} key: without it the mic button can't hear.</p>}
      </div>
      {voice.hearing === 'deepgram' && (
        <div className="space-y-2 border-t border-line pt-3">
          <p className="font-semibold">Deepgram language</p>
          <Choice
            label="Deepgram language"
            options={DEEPGRAM_LANGUAGES}
            value={voice.deepgramLanguage}
            name={(l) => DEEPGRAM_LANGUAGE_TEXT[l].label}
            disabled={act.busy}
            onPick={(l) => save({ deepgramLanguage: l }, `Deepgram language: ${DEEPGRAM_LANGUAGE_TEXT[l].label}.`)}
          />
          <p className="text-[14px] text-ink-2">{DEEPGRAM_LANGUAGE_TEXT[voice.deepgramLanguage].does}</p>
        </div>
      )}
      <div className="space-y-2 border-t border-line pt-3">
        <p className="font-semibold">Tutor's speaking speed</p>
        <p className="text-[14px] text-ink-3">
          How fast the Sarvam voice ({SARVAM_TTS_MODEL}, {SPEAKERS['bn-IN']}) reads the tutor's answers (not the Gemini talk).
        </p>
        <Choice label="Speaking speed" options={VOICE_SPEEDS} value={voice.speed} name={(s) => `${s.toFixed(1)}×`} disabled={act.busy} onPick={(s) => save({ speed: s }, `Speaking speed: ${s.toFixed(1)}×.`)} />
      </div>
      {act.done && <Note>{act.done}</Note>}
      <ErrorText error={act.error} />
    </section>
  );
}

const ROLES: { role: ModelRole; title: string; does: string }[] = [
  {
    role: 'chat',
    title: 'Tutor answers',
    does: "Answers typed and mic questions (not the Gemini talk). OpenRouter models are sent with thinking off so the voice starts quickly. Gemini 3 and 4 can't switch thinking off, so they think a little (low), which delays the first word a bit.",
  },
  {
    role: 'grader',
    title: 'Examiner',
    does: 'Grades every submission and decides passes. It must read answer photos.',
  },
];

const SORTS: [ModelSort, string][] = [
  ['default', 'Chosen and default first'],
  ['price', 'Cheapest first'],
  ['name', 'By name'],
];
const SHOW_MAX = 40;

function Price({ m }: { m: ModelInfo }) {
  return (
    <span className="whitespace-nowrap font-mono text-[13.5px] text-ink-2" title="USD for 1M tokens in / out">
      {m.priceIn === 0 && m.priceOut === 0 ? 'free' : `${formatPrice(m.priceIn)} / ${formatPrice(m.priceOut)}`}
    </span>
  );
}

function ModelPicker({ role, current, models, costs, busy, onPick }: { role: ModelRole; current: ChosenModel; models: ModelInfo[]; costs: GraderCost[]; busy: boolean; onPick: (id: string) => void }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<ModelSort>('default');
  const shown = useMemo(() => filterModels(models, { query, sort, first: [current.id, current.default] }), [models, query, sort, current.id, current.default]);
  const costOf = new Map(costs.map((c) => [c.model, c]));
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search models" spellCheck={false} aria-label="Search models" className={`${input} flex-1`} />
        <select value={sort} onChange={(e) => setSort(e.target.value as ModelSort)} aria-label="Order of the list" className={`${input} w-auto`}>
          {SORTS.map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <ul className="max-h-[26rem] divide-y divide-line overflow-y-auto rounded-lg border border-line" aria-label="Models">
        {shown.slice(0, SHOW_MAX).map((m) => {
          const problem = modelProblem(m, role);
          const on = m.id === current.id;
          const cost = role === 'grader' ? costOf.get(m.id) : undefined;
          return (
            <li key={m.id}>
              <button
                type="button"
                aria-pressed={on}
                disabled={busy || on || problem?.block}
                onClick={() => onPick(m.id)}
                className={`flex w-full flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-3 py-2 text-left disabled:cursor-default ${on ? 'bg-[var(--subject-science-tint)]' : 'hover:bg-muted'} ${problem?.block ? 'opacity-50' : ''}`}
              >
                <span className="min-w-0">
                  <span className="font-semibold">{m.name}</span>
                  {on && <span className="text-ok-ink"> ✓</span>}
                  <span className="block truncate font-mono text-[12.5px] text-ink-3">{m.id}</span>
                </span>
                <span className="flex flex-wrap items-center gap-1.5">
                  {m.id === current.default && <Badge>Default</Badge>}
                  {problem && <Badge tone={problem.block ? 'bad' : 'warn'}>{problem.text}</Badge>}
                  {cost && <Badge tone="ok">{`${usd(cost.avgUsd)} per grading here (${cost.submissions})`}</Badge>}
                  {m.context ? <span className="text-[13px] text-ink-3">{formatContext(m.context)}</span> : null}
                  <Price m={m} />
                </span>
              </button>
            </li>
          );
        })}
        {!shown.length && <li className="px-3 py-2 text-[14px] text-ink-3">Nothing matches.</li>}
      </ul>
      {shown.length > SHOW_MAX && <p className="text-[13.5px] text-ink-3">And {shown.length - SHOW_MAX} more. Search to find them.</p>}
    </div>
  );
}

const THINKING_TEXT: Record<Thinking, string> = {
  low: 'Cheapest and quickest. More likely to miss a wrong step in a calculation or to misread handwriting.',
  medium: 'Costs less than high and answers a little faster. Usually enough for short answers.',
  high: 'The most careful, and the dearest: thinking is billed as output. Gemini 4 models think this much by default.',
};

function GraderThinking({ value, agent, onSaved }: { value: Thinking; agent: boolean; onSaved: () => void }) {
  const act = useAction();
  const name = (t: Thinking) => t[0].toUpperCase() + t.slice(1);
  return (
    <div className="space-y-2">
      <p className="font-semibold">Thinking</p>
      <Choice
        label="Examiner thinking"
        options={THINKING}
        value={value}
        name={name}
        disabled={act.busy}
        onPick={(t) => void act.run(() => mentorAction({ action: 'setThinking', grader: t }), `Examiner thinking: ${name(t)}. Students get it within 30 seconds.`).then((ok) => ok && onSaved())}
      />
      <p className="text-[14px] text-ink-2">{THINKING_TEXT[value]}</p>
      <p className="text-[14px] text-ink-3">
        {agent
          ? "The Antigravity agent can't be given a thinking level: it ignores this."
          : 'Models without a thinking setting ignore it. Compare the green cost badge per grading before and after a change.'}
      </p>
      {act.done && <Note>{act.done}</Note>}
      <ErrorText error={act.error} />
    </div>
  );
}

const PROVIDER_LABEL: Record<Provider, string> = { openrouter: 'OpenRouter', gemini: 'Google AI Studio' };
const PROVIDER_KEY: Record<Provider, KeyName> = { openrouter: 'openrouter', gemini: 'gemini' };

function RoleModel({
  role,
  title,
  does,
  chosen,
  lists,
  keys,
  thinking,
  onSaved,
}: {
  role: ModelRole;
  title: string;
  does: string;
  chosen: RoleModels;
  lists: Record<Provider, { data: { models: ModelInfo[]; graderCosts: GraderCost[] } | null; error: string }>;
  keys: Record<KeyName, KeyStatus>;
  thinking: Thinking;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const act = useAction();
  const provider = chosen.provider;
  const c = chosen[provider];
  const list = lists[provider].data;
  const m = list?.models.find((x) => x.id === c.id);
  const problem = m && modelProblem(m, role);
  const keyMissing = !hasKey(keys[PROVIDER_KEY[provider]]);
  const done = (what: string) => `${title}: ${what}. Students get it within 30 seconds.`;

  async function pick(id: string) {
    const name = list?.models.find((x) => x.id === id)?.name ?? id;
    if (await act.run(() => mentorAction({ action: 'setModels', provider, [role]: id }), done(name))) {
      setOpen(false);
      onSaved();
    }
  }

  function choose(p: Provider) {
    setOpen(false);
    void act.run(() => mentorAction({ action: 'setProvider', [role]: p }), done(PROVIDER_LABEL[p])).then((ok) => ok && onSaved());
  }

  return (
    <div id={`job-${role}`} className="space-y-2 border-t border-line pt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-semibold">{title}</span>
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[14px]">{m?.name ?? c.id}</span>
          {c.id === c.default && <Badge>Default</Badge>}
          {m && <Price m={m} />}
        </span>
      </div>
      <p className="text-[14px] text-ink-3">{does}</p>
      <Choice label={`${title}: service`} options={PROVIDERS} value={provider} name={(p) => PROVIDER_LABEL[p]} disabled={act.busy} onPick={choose} />
      {keyMissing && <p role="alert" className="text-[14px] font-semibold text-wrong-ink">Needs the {PROVIDER_LABEL[provider]} key: without it this stops working for all your students.</p>}
      {list && !m && <p role="alert" className="text-[14px] font-semibold text-wrong-ink">{PROVIDER_LABEL[provider]} doesn't list {c.id} now: choose another model.</p>}
      {problem && <p role="alert" className="text-[14px] font-semibold text-wrong-ink">{problem.text}.</p>}
      {m?.agent && (
        <p className="text-[14px] text-ink-2">
          The Antigravity agent works in its own sandbox with tools (code, search), takes no system prompt and has no JSON mode, and Google says its tasks can take minutes. A grading that
          runs past the 4-minute limit fails and asks him to send it again later. Watch the first gradings; if they time out or can't be read, go back to a plain model.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={open ? btnGhost : btn} disabled={!list} onClick={() => setOpen(!open)}>
          {open ? 'Done' : 'Change model'}
        </button>
        {c.id !== c.default && (
          <button type="button" className={btn} disabled={act.busy || !list} onClick={() => void pick(c.default)}>
            Use the default
          </button>
        )}
      </div>
      {role === 'grader' && <GraderThinking value={thinking} agent={Boolean(m?.agent)} onSaved={onSaved} />}
      {open && list && <ModelPicker role={role} current={c} models={list.models} costs={list.graderCosts} busy={act.busy} onPick={(id) => void pick(id)} />}
      {act.done && <Note>{act.done}</Note>}
      <ErrorText error={act.error} />
    </div>
  );
}

function Models({ chosen, keys, thinking, onSaved }: { chosen: Record<ModelRole, RoleModels>; keys: Record<KeyName, KeyStatus>; thinking: Thinking; onSaved: () => void }) {
  const [refresh, setRefresh] = useState(0);
  const geminiKey = hasKey(keys.gemini) ? `${keys.gemini.source}${keys.gemini.tail}` : '';
  const openrouter = useLoad(() => modelList('openrouter', refresh > 0), [refresh]);
  const gemini = useLoad(() => (geminiKey ? modelList('gemini', refresh > 0) : Promise.resolve(null)), [refresh, geminiKey]);
  const lists = { openrouter, gemini };
  const usesGemini = chosen.chat.provider === 'gemini' || chosen.grader.provider === 'gemini';

  return (
    <section className={`${card} space-y-4`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg">AI models</h2>
        <button type="button" className={btnSm} disabled={openrouter.loading || gemini.loading} onClick={() => setRefresh((n) => n + 1)}>
          {openrouter.loading || gemini.loading ? 'Loading…' : 'Load the lists again'}
        </button>
      </div>
      <p className="text-[14px] text-ink-3">
        Each job runs on OpenRouter or on Google AI Studio (Gemini, with the Google AI Studio key). Prices are in USD for 1 million tokens: input / output, and thinking counts as
        output. OpenRouter's are its own; Google's are the paid-tier list prices from its pricing page, and the AI usage page counts Gemini calls at them. The examiner's green badge is
        the real average cost of gradings in this app with that model.
      </p>
      {usesGemini && (
        <Note>
          On AI Studio's free tier these calls cost nothing, but each model has a small daily limit for the whole Google project (see aistudio.google.com/rate-limit). When it runs
          out, the tutor or examiner tells him to try later. Google may use free-tier requests to improve its products.
        </Note>
      )}
      <ErrorText error={openrouter.error} onRetry={openrouter.reload} />
      <ErrorText error={gemini.error} onRetry={gemini.reload} />
      {ROLES.map(({ role, title, does }) => (
        <RoleModel key={role} role={role} title={title} does={does} chosen={chosen[role]} lists={lists} keys={keys} thinking={thinking} onSaved={onSaved} />
      ))}
    </section>
  );
}

function Extras({ switches, keys, chatProvider, onSaved }: { switches: Switches; keys: Record<KeyName, KeyStatus>; chatProvider: Provider; onSaved: () => void }) {
  const act = useAction();
  const flip = (patch: Partial<Switches>, done: string) => void act.run(() => mentorAction({ action: 'setSwitches', ...patch }), `${done} Students get it within 30 seconds.`).then((ok) => ok && onSaved());
  return (
    <section id="job-extras" className={`${card} space-y-4`}>
      <h2 className="text-lg">Tutor extras</h2>
      <Toggle
        checked={switches.questionHelp}
        disabled={act.busy}
        onChange={(v) => flip({ questionHelp: v }, v ? 'Question helper on.' : 'Question helper off.')}
        label="Question helper on the assignment page"
        hint="Each question he hasn't sent yet gets “প্রশ্নটা বুঝতে পারছ না?”. The tutor explains what the question asks and the hard words, and names the page to read again; the server's rules forbid it to give the answer, its points or any step of a sum. Uses the tutor's model (or the Gemini talk)."
      />
      {switches.questionHelp && !hasKey(keys[PROVIDER_KEY[chatProvider]]) && !(switches.talk && hasKey(keys.gemini)) && (
        <p role="alert" className="text-[14px] font-semibold text-wrong-ink">Needs the tutor's {PROVIDER_LABEL[chatProvider]} key: without it the button doesn't show.</p>
      )}
      <div className="border-t border-line pt-3">
        <Toggle
          checked={switches.talk}
          disabled={act.busy}
          onChange={(v) => flip({ talk: v }, v ? 'Talking on.' : 'Talking off.')}
          label="Talking with the tutor (Gemini Live)"
          hint={`The “দিদির সাথে মুখে কথা বলো” switch in the tutor sheet: a live spoken talk through ${LIVE_MODEL} (voice Kore, Bengali). Off hides it for all your students; typed and mic questions still work.`}
        />
        {switches.talk && !hasKey(keys.gemini) && <p role="alert" className="mt-2 text-[14px] font-semibold text-wrong-ink">Needs the Google AI Studio key: without it the switch doesn't show.</p>}
      </div>
      {act.done && <Note>{act.done}</Note>}
      <ErrorText error={act.error} />
    </section>
  );
}

interface Job {
  id: string;
  job: string;
  uses: string;
  state: 'ready' | 'off' | 'missing';
  needs: KeyName;
}

/** One line per AI job: what runs it, and whether it can run. */
function jobsOf(d: ServerKeys): Job[] {
  const state = (k: KeyName, on = true): Job['state'] => (!on ? 'off' : hasKey(d.keys[k]) ? 'ready' : 'missing');
  const role = (r: ModelRole) => {
    const m = d.models[r];
    return { uses: `${PROVIDER_LABEL[m.provider]} · ${m[m.provider].id}`, needs: PROVIDER_KEY[m.provider] };
  };
  const examiner = role('grader');
  const tutor = role('chat');
  const hearing: Record<Hearing, string> = {
    sarvam: `Sarvam · ${SARVAM_STT_MODEL}`,
    deepgram: `Deepgram · ${DEEPGRAM_STT_MODEL} · ${DEEPGRAM_LANGUAGE_TEXT[d.voice.deepgramLanguage].label}`,
    gemini: `Google AI Studio · ${TRANSCRIBE_MODEL}`,
  };
  const ears = HEARING_TEXT[d.voice.hearing].key;
  return [
    { id: 'job-grader', job: 'Examiner', uses: `${examiner.uses} · thinking ${d.thinking.grader}`, state: state(examiner.needs), needs: examiner.needs },
    { id: 'job-chat', job: 'Tutor answers', uses: tutor.uses, state: state(tutor.needs), needs: tutor.needs },
    { id: 'job-extras', job: 'Question helper', uses: "The tutor's model, with rules that never give the answer", state: state(tutor.needs, d.switches.questionHelp), needs: tutor.needs },
    { id: 'job-voice', job: 'Hearing (mic)', uses: hearing[d.voice.hearing], state: state(ears), needs: ears },
    { id: 'job-voice', job: "Tutor's voice", uses: `Sarvam · ${SARVAM_TTS_MODEL} · ${d.voice.speed.toFixed(1)}×`, state: state('sarvam'), needs: 'sarvam' },
    { id: 'job-extras', job: 'Talking', uses: `Google AI Studio · ${LIVE_MODEL}`, state: state('gemini', d.switches.talk), needs: 'gemini' },
    { id: 'job-photo', job: 'Photo check', uses: `Google AI Studio · ${DECISION_MODEL}`, state: state('gemini', d.photoCheck), needs: 'gemini' },
  ];
}

const SERVICE_LABEL: Record<KeyName, string> = { openrouter: 'OpenRouter', sarvam: 'Sarvam', deepgram: 'Deepgram', gemini: 'Google AI Studio' };

function Overview({ data }: { data: ServerKeys }) {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <section className={`${card} space-y-3`}>
      <h2 className="text-lg">Who does what</h2>
      <p className="text-[14px] text-ink-3">Every AI job in the app, the service and model it runs on now, and whether it can run. “Change” jumps to its controls.</p>
      <ul className="divide-y divide-line rounded-lg border border-line">
        {jobsOf(data).map((j) => (
          <li key={j.job} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2">
            <span className="min-w-0">
              <span className="font-semibold">{j.job}</span>
              <span className="block truncate font-mono text-[12.5px] text-ink-3">{j.uses}</span>
            </span>
            <span className="flex items-center gap-2">
              {j.state === 'ready' && <Badge tone="ok">Ready</Badge>}
              {j.state === 'off' && <Badge>Off</Badge>}
              {j.state === 'missing' && <Badge tone="bad">{`Needs the ${SERVICE_LABEL[j.needs]} key`}</Badge>}
              <button type="button" className={btnSm} onClick={() => go(j.id)}>
                Change
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function KeysPage() {
  const { data, error, reload } = useLoad(serverKeys, []);
  if (!data) return error ? <ErrorText error={error} onRetry={reload} /> : <Loading />;
  return (
    <div lang="en" className="space-y-5">
      <PageHead title="AI keys" desc="The AI and voice keys the server uses for all your students. Students never see them." />
      <ErrorText error={error} onRetry={reload} />
      <Note>
        Keys are write-only: once saved, only the last 4 characters are shown. They are stored encrypted in the database, and only the server can read them. A key set here
        wins over one in the server environment.
      </Note>
      <Overview data={data} />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={`${card} space-y-3`}>
          <h2 className="text-lg">AI and voice keys</h2>
          {KEYS.map((k) => (
            <KeyRow key={k.name} {...k} status={data.keys[k.name]} onSaved={reload} />
          ))}
        </section>
        <div className="space-y-4">
          <KeyCheck key={KEYS.map((k) => `${data.keys[k.name].source}${data.keys[k.name].tail}`).join()} />
          <Voice voice={data.voice} keys={data.keys} onSaved={reload} />
          <Extras switches={data.switches} keys={data.keys} chatProvider={data.models.chat.provider} onSaved={reload} />
          <PhotoCheck on={data.photoCheck} hasKey={hasKey(data.keys.gemini)} onSaved={reload} />
        </div>
      </div>
      <Models chosen={data.models} keys={data.keys} thinking={data.thinking.grader} onSaved={reload} />
    </div>
  );
}
