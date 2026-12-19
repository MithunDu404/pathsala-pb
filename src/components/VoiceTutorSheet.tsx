import { useEffect, useRef, useState } from 'react';
import { askTutor, contextBlock, glossaryTerms, questionLines, tutorMode, visibleReply, type ChatMessage, type TutorContext } from '../lib/ai/tutor';
import { startTalk, type Talk } from '../lib/voice/geminiLive';
import { geminiHear, type Hearing } from '../lib/voice/gemini';
import { mixedPieces, PieceCutter, splitSentences, toSpeakable } from '../lib/voice/speakable';
import { hearingChoice, serverStatus, voiceSpeedOf, type Piece, type ServerStatus } from '../lib/voice/speech';
import { primeAudio, Speaker } from '../lib/voice/speaker';
import { listenOnce, NothingHeardError, transcribe, type Listen } from '../lib/voice/conversation';
import { logDoubt } from '../state/store';
import { subjectStyle } from '../lib/subjectTheme';
import { isCloud } from '../lib/cloud/client';
import { useOnline } from '../lib/useOnline';
import { toBnDigits } from '../lib/bn';
import { childMessage } from '../lib/childMessage';
import RichText from './RichText';
import Icon from './Icon';
import Sheet from './Sheet';
import Notice from './Notice';
import Character, { type Act } from './play/Character';

interface Props {
  open: boolean;
  onClose: () => void;
  context: TutorContext & { chapterId: string };
}

type Phase = 'idle' | 'opening' | 'listening' | 'hearing' | 'transcribing' | 'thinking' | 'answering';

const STARTERS = ['আমার উত্তরে কোথায় ভুল হয়েছে, বুঝিয়ে দাও', 'এটা বুঝতে কোন পাতা আবার পড়ব?', 'একটা ইঙ্গিত দাও, আমি নিজে লিখব'];
const HELP_STARTERS = ['প্রশ্নটা সহজ করে বুঝিয়ে দাও', 'এই প্রশ্নে কী ধরনের উত্তর চাইছে?', 'কোন পাতাটা আবার পড়ব?'];

const OFFLINE = 'অফলাইন — পড়া চালু আছে, দিদির সঙ্গে কথা বলতে ইন্টারনেট লাগবে।';

/** Once the voice has failed, replies stay silent until he asks to hear one: the same error after every reply only annoys. */
let voiceOff = false;

export default function VoiceTutorSheet({ open, onClose, context }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [level, setLevel] = useState(0);
  const [error, setError] = useState('');
  const [chatReady, setChatReady] = useState<boolean | null>(null);
  const [statusError, setStatusError] = useState('');
  const [statusTry, setStatusTry] = useState(0);
  const session = useRef(0);
  const listen = useRef<Listen | null>(null);
  const hearing = useRef<Hearing | null>(null);
  const talk = useRef<Talk | null>(null);
  const [talking, setTalking] = useState(false);
  const [talkSpeaking, setTalkSpeaking] = useState(false);
  const [talkReady, setTalkReady] = useState(false);
  const request = useRef<AbortController | null>(null);
  const history = useRef<ChatMessage[]>([]);
  const ctxRef = useRef(context);
  const bottom = useRef<HTMLDivElement>(null);
  const speaker = useRef<Speaker | null>(null);
  const server = useRef<ServerStatus | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [joke, setJoke] = useState<string | null>(null);
  ctxRef.current = context;
  const focusId = context.question?.q.id ?? context.card?.id ?? '';
  const help = Boolean(context.question?.help);
  const focusTitle = context.question ? `পাঠের কাজ · প্রশ্ন ${toBnDigits(context.question.n)}${help ? ' · প্রশ্ন বোঝা' : ''}` : (context.card?.title ?? '');
  const lines = help && context.question ? questionLines(context.question.q.promptBn) : [];

  function stopVoice() {
    speaker.current?.stop();
    speaker.current = null;
    setSpeaking(false);
  }

  function startVoice(): Speaker {
    stopVoice();
    const s = new Speaker(server.current ? voiceSpeedOf(server.current) : 1);
    speaker.current = s;
    setSpeaking(true);
    setVoiceError('');
    s.done.then(
      () => {
        if (speaker.current !== s) return;
        speaker.current = null;
        setSpeaking(false);
      },
      (err: unknown) => {
        if (speaker.current !== s) return;
        console.error('Speaking the answer failed.', err);
        speaker.current = null;
        setSpeaking(false);
        voiceOff = true;
        setVoiceError(`${childMessage(err)} উত্তর লেখা থাকছে; “শোনো” টিপলে আবার শোনাবে।`);
      },
    );
    return s;
  }

  function toPieces(text: string): Piece[] {
    return ctxRef.current.subjectId === 'english'
      ? mixedPieces(text)
      : splitSentences(toSpeakable(text)).map((t) => ({ text: t, lang: 'bn-IN' as const }));
  }

  function reset() {
    session.current += 1;
    listen.current?.cancel();
    listen.current = null;
    hearing.current?.cancel();
    hearing.current = null;
    talk.current?.stop();
    talk.current = null;
    setTalking(false);
    setTalkSpeaking(false);
    if (request.current) {
      request.current.abort();
      request.current = null;
      const asked = history.current.at(-1)?.content ?? '';
      history.current = history.current.slice(0, -1);
      setMessages(history.current);
      setDraft((now) => now || asked);
    }
    stopVoice();
    setLevel(0);
    setPhase('idle');
  }

  function speak(text: string) {
    voiceOff = false;
    primeAudio();
    const s = startVoice();
    s.push(...toPieces(text));
    s.end();
  }

  async function send(question: string) {
    const q = question.trim();
    if (!q) return;
    primeAudio();
    const mine = session.current;
    const ctrl = new AbortController();
    request.current = ctrl;
    setError('');
    setDraft('');
    history.current = [...history.current, { role: 'user', content: q }];
    setMessages(history.current);
    setPhase('thinking');
    stopVoice();
    setVoiceError('');
    const voice = voiceOff ? null : startVoice();
    const cutter = new PieceCutter();
    let latest = '';
    try {
      const ctx = ctxRef.current;
      const { reply, topic } = await askTutor(ctx, history.current, ctrl.signal, (soFar) => {
        if (session.current !== mine) return;
        latest = visibleReply(soFar);
        setPhase('answering');
        setMessages([...history.current, { role: 'assistant', content: latest }]);
        for (const piece of cutter.next(latest)) voice?.push(...toPieces(piece));
      });
      if (session.current !== mine) return;
      for (const piece of cutter.next(latest, true)) voice?.push(...toPieces(piece));
      voice?.end();
      history.current = [...history.current, { role: 'assistant', content: reply }];
      setMessages(history.current);
      logDoubt({ subjectId: ctx.subjectId, chapterId: ctx.chapterId, cardId: focusId, questionText: q, topicSummary: topic || focusTitle });
    } catch (err) {
      voice?.stop();
      if (session.current !== mine) return;
      // The unanswered question goes back into the box, ready to send again.
      history.current = history.current.slice(0, -1);
      setMessages(history.current);
      setDraft((now) => now || q);
      console.error('Tutor request failed.', err);
      setError(childMessage(err));
    } finally {
      if (session.current === mine) {
        request.current = null;
        setPhase('idle');
      }
    }
  }

  async function micTap() {
    if (listen.current) {
      listen.current.finish();
      return;
    }
    if (phase !== 'idle') return;
    primeAudio();
    stopVoice();
    setError('');
    const mine = session.current;
    setPhase('opening');
    try {
      const gemini = server.current && hearingChoice(server.current) === 'gemini' ? await geminiHear(glossaryTerms(ctxRef.current.lessonId)) : null;
      hearing.current = gemini;
      if (session.current !== mine) return gemini?.cancel();
      const l = await listenOnce(
        setLevel,
        (talking) => session.current === mine && setPhase(talking ? 'hearing' : 'listening'),
        gemini ? (frame) => gemini.push(frame) : undefined,
      );
      if (session.current !== mine) return l.cancel();
      listen.current = l;
      setPhase('listening');
      const wav = await l.audio;
      listen.current = null;
      if (session.current !== mine) return;
      setPhase('transcribing');
      const text = gemini ? await gemini.finish() : await transcribe(wav);
      hearing.current = null;
      if (session.current !== mine) return;
      if (!text) throw new NothingHeardError();
      await send(text);
    } catch (err) {
      listen.current = null;
      hearing.current?.cancel();
      hearing.current = null;
      if (session.current !== mine || (err instanceof DOMException && err.name === 'AbortError')) return;
      if (!(err instanceof NothingHeardError)) console.error('Voice question failed.', err);
      setError(childMessage(err));
      setPhase('idle');
    }
  }

  /** Voice in, voice out through Gemini Live; each exchange is shown and logged like a typed doubt. */
  async function startTalking() {
    if (phase !== 'idle' || talk.current) return;
    primeAudio();
    stopVoice();
    setError('');
    const mine = session.current;
    const ctx = ctxRef.current;
    let heardNow = '';
    let saidNow = '';
    const show = () =>
      setMessages([
        ...history.current,
        ...(heardNow ? [{ role: 'user' as const, content: heardNow }] : []),
        ...(saidNow ? [{ role: 'assistant' as const, content: saidNow }] : []),
      ]);
    const earlier = history.current.map((m) => `${m.role === 'user' ? 'ছাত্র' : 'দিদি'}: ${m.content}`).join('\n');
    setPhase('opening');
    try {
      const t = await startTalk(earlier ? `${contextBlock(ctx)}\n\nএই কথোপকথনে আগে যা হয়েছে:\n${earlier}` : contextBlock(ctx), {
        onHeard: (text) => {
          if (session.current !== mine) return;
          heardNow = text;
          show();
        },
        onSaid: (text) => {
          if (session.current !== mine) return;
          saidNow = text;
          show();
        },
        onTurn: (heard, said) => {
          if (session.current !== mine) return;
          history.current = [...history.current, ...(heard ? [{ role: 'user' as const, content: heard }] : []), ...(said ? [{ role: 'assistant' as const, content: said }] : [])];
          heardNow = '';
          saidNow = '';
          setMessages(history.current);
          if (heard) logDoubt({ subjectId: ctx.subjectId, chapterId: ctx.chapterId, cardId: focusId, questionText: heard, topicSummary: focusTitle });
        },
        onLevel: (l) => session.current === mine && setLevel(l),
        onSpeaking: (s) => session.current === mine && setTalkSpeaking(s),
        onEnd: (err) => {
          if (session.current !== mine) return;
          talk.current = null;
          setTalking(false);
          setTalkSpeaking(false);
          setLevel(0);
          setMessages(history.current);
          if (err) setError(childMessage(err));
        },
      }, tutorMode(ctx));
      if (session.current !== mine) return t.stop();
      talk.current = t;
      setTalking(true);
    } catch (err) {
      if (session.current !== mine) return;
      console.error('Talking with the tutor could not start.', err);
      setError(childMessage(err));
    } finally {
      if (session.current === mine) setPhase('idle');
    }
  }

  function stopTalking() {
    talk.current?.stop();
    talk.current = null;
  }

  useEffect(() => {
    reset();
    setDraft('');
    history.current = [];
    setMessages([]);
    setError('');
    setVoiceError('');
  }, [focusId, help]);

  const offline = !useOnline();

  useEffect(() => {
    if (!open) reset();
  }, [open]);

  useEffect(() => {
    if (!open || offline) return;
    let live = true;
    void serverStatus().then((s) => {
      if (!live) return;
      server.current = s;
      setStatusError(s.error ?? '');
      setChatReady(s.chat);
      setTalkReady(s.geminiTalk);
    });
    return () => {
      live = false;
    };
  }, [open, offline, statusTry]);

  useEffect(() => () => reset(), []);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, phase]);

  const blocked = offline || chatReady === false;
  const micOpen = phase === 'listening' || phase === 'hearing';
  const status = talking
    ? talkSpeaking
      ? 'দিদি বলছে… মাঝখানে কিছু বলতে চাইলে বলো'
      : 'বলো, দিদি শুনছে…'
    : phase === 'opening'
      ? 'মাইক চালু হচ্ছে…'
      : phase === 'listening'
        ? 'বলো, শুনছি… বলা শেষ হলে একটু থামো'
        : phase === 'hearing'
          ? 'শুনছি… শেষ হলে থামো বা মাইক টিপো'
          : phase === 'transcribing'
            ? 'তোমার কথা বুঝছি…'
            : phase === 'thinking'
              ? 'দিদি ভাবছে…'
              : '';

  const act: Act =
    phase === 'thinking' || phase === 'transcribing'
      ? 'think'
      : talkSpeaking || speaking || phase === 'answering'
        ? 'talk'
        : talking || micOpen || phase === 'opening'
          ? 'listen'
          : blocked || error
            ? 'sorry'
            : messages.length
              ? 'idle'
              : 'wave';
  const words: Record<Act, string> = {
    talk: 'শোনো, বলছি…',
    listen: 'বলো, শুনছি!',
    think: 'হুম… ভাবছি।',
    sorry: error ? 'এই রে! আবার বলবে?' : 'এখন কথা বলতে পারছি না।',
    idle: 'আর কিছু জানতে চাও?',
    wave: help ? 'কোনখানটা বুঝতে পারছ না?' : 'বলো, কোথায় আটকে গেছ?',
    cheer: '',
    search: '',
    point: '',
  };

  return (
    <Sheet open={open} onClose={onClose} title="দিদিকে জিজ্ঞাসা করো" full>
      <div className="flex h-full min-h-0 flex-col" style={subjectStyle(context.subjectId)}>
        <div className="didi-corner didi-sky relative -mx-4 -mt-4 mb-3 flex h-[158px] shrink-0 items-center justify-end gap-5 overflow-hidden pl-4 pr-6" aria-hidden="true">
          <p key={joke ?? words[act]} className="bubble bubble-in max-w-[210px]">
            {joke ?? words[act]}
          </p>
          <Character who="didi" act={act} onSay={setJoke} className="mt-[118px] h-[258px] shrink-0" />
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pb-3">
          <p className="text-[14px] text-ink-3">
            {context.question ? '' : 'পাতা: '}
            <span className="text-ink-2">{focusTitle}</span>
          </p>
          {messages.length === 0 && !blocked && (
            <p className="text-[15.5px] text-ink-2">
              {help
                ? 'প্রশ্নটার কোন অংশ বুঝতে পারছ না, বলো। দিদি প্রশ্নটা বুঝিয়ে দেবে, কিন্তু উত্তর বলবে না: উত্তরটা তুমি নিজে ভেবে লিখবে।'
                : context.question
                ? 'দিদি তোমার উত্তর আর পরীক্ষকের কথা দেখে নিয়েছে। কী বুঝতে পারোনি, মাইক টিপে বলো বা লিখে পাঠাও।'
                : 'কোথাও আটকে গেলে মাইক টিপে মুখে জিজ্ঞাসা করো, বা লিখে পাঠাও। দিদি উত্তর দেবে, আর পড়েও শোনাবে।'}
            </p>
          )}
          {messages.length === 0 && !blocked && context.question && (
            <div className="flex flex-wrap gap-2">
              {(help ? HELP_STARTERS : STARTERS).map((t) => (
                <button
                  key={t}
                  type="button"
                  disabled={phase !== 'idle' || talking}
                  onClick={() => void send(t)}
                  className="min-h-11 rounded-xl border border-[var(--accent)] px-3 text-left text-[15px] font-semibold text-[var(--accent)] disabled:opacity-40"
                >
                  {t}
                </button>
              ))}
            </div>
          )}
          {messages.length === 0 && !blocked && lines.length > 1 && (
            <div className="space-y-2">
              <p className="text-[14.5px] font-semibold text-ink-2">কোন লাইনটা বুঝতে পারছ না? টিপে দেখাও:</p>
              {lines.map((l) => (
                <button
                  key={l}
                  type="button"
                  disabled={phase !== 'idle' || talking}
                  onClick={() => void send(`এই লাইনটা বুঝতে পারছি না: "${l}"`)}
                  className="block min-h-11 w-full rounded-xl border border-line bg-card px-3 py-2 text-left text-[15.5px] leading-relaxed hover:bg-muted disabled:opacity-40"
                >
                  {l}
                </button>
              ))}
            </div>
          )}
          {offline && <Notice tone="hint">{OFFLINE}</Notice>}
          {statusError && !offline && (
            <Notice action={{ label: 'আবার চেষ্টা করো', onClick: () => setStatusTry((n) => n + 1) }}>দিদির সঙ্গে যোগাযোগ হলো না। {statusError}</Notice>
          )}
          {chatReady === false && !offline && !statusError && (
            <Notice tone="hint">
              {talkReady
                ? 'লিখে বা মাইক টিপে জিজ্ঞাসা এখন চলছে না। নীচের বোতাম টিপে দিদির সাথে মুখে কথা বলো।'
                : isCloud()
                  ? 'দিদি এখন চালু নেই। দাদাকে জানাও।'
                  : 'দিদি এখনও চালু হয়নি: সেটিংসে OpenRouter key বসাও।'}
            </Notice>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`max-w-[88%] rounded-xl p-3 ${m.role === 'user' ? 'ml-auto bg-input-tint' : 'border border-line bg-card'}`}>
              {m.role === 'assistant' ? <RichText text={m.content} /> : <p>{m.content}</p>}
              {m.role === 'assistant' && i === messages.length - 1 && speaking ? (
                <button type="button" onClick={stopVoice} className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-[var(--accent)]">
                  <Icon name="stop" size={16} /> থামাও
                </button>
              ) : (
                m.role === 'assistant' && (
                  <button type="button" onClick={() => speak(m.content)} className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-[var(--accent)]">
                    <Icon name="speaker" size={16} /> শোনো
                  </button>
                )
              )}
            </div>
          ))}
          {error && <Notice>{error}</Notice>}
          {voiceError && <Notice tone="hint">{voiceError}</Notice>}
          <div ref={bottom} />
        </div>

        <div className="border-t border-line pt-2">
          {status && (
            <div className="mb-2 flex items-center gap-2 text-[14.5px] text-ink-2" aria-live="polite">
              {(micOpen || talking) && (
                <span className="h-1.5 w-16 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <span className="block h-full bg-[var(--accent)]" style={{ width: `${Math.round(Math.min(1, level * 1.6) * 100)}%` }} />
                </span>
              )}
              {status}
            </div>
          )}
          {talkReady && !offline && (
            <button
              type="button"
              onClick={() => (talking ? stopTalking() : void startTalking())}
              disabled={!talking && phase !== 'idle'}
              aria-pressed={talking}
              className={`mb-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border font-semibold disabled:opacity-40 ${talking ? 'border-wrong bg-wrong text-card' : 'border-[var(--accent)] text-[var(--accent)]'}`}
            >
              <Icon name={talking ? 'stop' : 'mic'} size={18} />
              {talking ? 'কথা বলা শেষ করো' : 'দিদির সাথে মুখে কথা বলো'}
            </button>
          )}
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (phase === 'idle' && !talking) void send(draft);
            }}
          >
            <button
              type="button"
              onClick={() => void micTap()}
              disabled={blocked || talking || (phase !== 'idle' && !micOpen)}
              aria-label={micOpen ? 'বলা শেষ' : 'মাইক টিপে মুখে জিজ্ঞাসা করো'}
              className={`grid size-12 shrink-0 place-items-center rounded-full text-card disabled:opacity-40 ${micOpen ? 'bg-wrong' : 'bg-[var(--accent)]'}`}
            >
              <Icon name={micOpen ? 'stop' : 'mic'} size={22} />
            </button>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={Math.min(4, Math.max(1, draft.split('\n').length, Math.ceil(draft.length / 32)))}
              enterKeyHint="send"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia('(pointer: fine)').matches) {
                  e.preventDefault();
                  if (phase === 'idle' && !talking && draft.trim() && !blocked) void send(draft);
                }
              }}
              aria-label="তোমার প্রশ্ন"
              placeholder="প্রশ্ন লেখো…"
              className="min-h-12 min-w-0 flex-1 resize-none rounded-lg border border-line-strong bg-card px-3 py-2.5 text-[16px] outline-none focus:border-[var(--accent)]"
            />
            <button type="submit" className="btn-primary min-h-12 shrink-0 bg-[var(--accent)]" disabled={talking || phase !== 'idle' || !draft.trim() || blocked}>
              পাঠাও
            </button>
          </form>
        </div>
      </div>
    </Sheet>
  );
}
