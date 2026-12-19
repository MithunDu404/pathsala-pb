import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { getLessonRef, type LessonRef } from '../content/registry';
import type { AssignmentQuestion } from '../schemas/curriculum';
import { getSnapshot, recordSubmission, saveAnswer, useStore } from '../state/store';
import { blockingLessonId, isLessonUnlocked, tutorAllowed } from '../state/progress';
import type { QuestionResult } from '../state/schema';
import { gradeAssignment, hasAnswer, MAX_IMAGES_PER_QUESTION, photoToDataUrl, ReplyLostError, splitForUpload, type GradeAnswer } from '../lib/ai/grader';
import { loadPhotoDrafts, savePhotoDraft } from '../lib/photoDrafts';
import { isCloud } from '../lib/cloud/client';
import { syncNow } from '../lib/cloud/sync';
import { childMessage } from '../lib/childMessage';
import { toBnDigits } from '../lib/bn';
import { subjectStyle } from '../lib/subjectTheme';
import { forgetServerStatus, listenBengali, serverStatus, type Listening } from '../lib/voice/speech';
import { useOnline } from '../lib/useOnline';
import RichText from '../components/RichText';
import Icon from '../components/Icon';
import Lightbox from '../components/Lightbox';
import VoiceTutorSheet from '../components/VoiceTutorSheet';
import NotFoundPage from './NotFoundPage';
import { LockedLesson } from './LessonPlayer';
import Notice from '../components/Notice';
import Sky from '../components/play/Sky';
import Character from '../components/play/Character';
import Scraps from '../components/play/Scraps';
import { DidiFace } from '../components/play/art';

type Status = 'passed' | 'failed' | 'ready' | 'empty';

const STATUS_WORD: Record<Status, string> = { passed: 'ঠিক হয়েছে', failed: 'আবার করতে হবে', ready: 'উত্তর লেখা হয়েছে', empty: 'উত্তর বাকি' };

/** Gradings still waiting for the examiner, by lesson: leaving the page and coming back must not send them again. */
const waiting = new Map<string, Promise<void>>();

const HOW: Record<AssignmentQuestion['answerOn'], string> = {
  any: 'লিখে, মুখে বলে বা খাতার ছবি তুলে উত্তর দাও',
  paper: 'খাতায় লেখো, তারপর ছবি তোলো',
  draw: 'খাতায় নিজে এঁকে নাম লেখো, তারপর ছবি তোলো',
};

function StatusMark({ status, n }: { status: Status; n: number }) {
  const base = 'grid size-9 shrink-0 place-items-center rounded-[12px_8px_13px_7px] font-display text-[17px] font-bold';
  if (status === 'passed')
    return (
      <span className={`${base} bg-ok text-card`}>
        <Icon name="check" size={18} />
      </span>
    );
  if (status === 'failed') return <span className={`${base} border-2 border-wrong bg-card text-wrong-ink`}>{toBnDigits(n)}</span>;
  if (status === 'ready') return <span className={`${base} bg-[var(--sun)] text-ink`}>{toBnDigits(n)}</span>;
  return <span className={`${base} border border-line-strong bg-card text-ink-2`}>{toBnDigits(n)}</span>;
}

function Review({ result, sent, onView, onAsk }: { result: QuestionResult; sent: string[]; onView: (src: string) => void; onAsk?: () => void }) {
  const sentPhotos = result.sentPhotos ?? 0;
  return (
    <div className="space-y-3 rounded-xl border border-line bg-card p-4">
      {(result.sentText || sentPhotos > 0 || result.readBn) && (
        <div className="space-y-2 border-b border-line pb-3">
          <p className="text-[14px] font-semibold text-ink-2">তুমি যা জমা দিয়েছিলে</p>
          {result.sentText && <p className="whitespace-pre-wrap rounded-lg bg-input-tint px-3 py-2 text-[16px] leading-relaxed">{result.sentText}</p>}
          {sent.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {sent.map((src, i) => (
                <button key={i} type="button" onClick={() => onView(src)} aria-label={`জমা দেওয়া ছবি ${toBnDigits(i + 1)} বড়ো করে দেখো`}>
                  <img src={src} alt="" className="h-28 w-20 rounded-lg border border-line object-cover" />
                </button>
              ))}
            </div>
          ) : (
            sentPhotos > 0 && <p className="text-[14px] text-ink-3">খাতার {toBnDigits(sentPhotos)}টা ছবি দিয়েছিলে (ছবিগুলো এই ফোনে নেই)।</p>
          )}
          {result.readBn && (
            <details className="text-[14.5px] text-ink-3">
              <summary className="cursor-pointer py-1 font-semibold">পরীক্ষক তোমার উত্তর যেভাবে পড়েছে</summary>
              <p className="mt-1 border-l-2 border-line pl-3">{result.readBn}</p>
              <p className="mt-1">ভুল পড়ে থাকলে আরও পরিষ্কার করে লিখে ছবি তোলো।</p>
            </details>
          )}
        </div>
      )}
      <p className="text-[14px] font-semibold text-ink-2">পরীক্ষকের কথা</p>
      {result.photoIssueBn && (
        <p className="flex gap-2 rounded-lg bg-hint-tint px-3 py-2 text-[15.5px] text-hint-ink">
          <Icon name="camera" size={20} className="mt-0.5 shrink-0" />
          <span>{result.photoIssueBn}</span>
        </p>
      )}
      {result.goodBn && (
        <p className="flex gap-2 text-[15.5px] text-ok-ink">
          <Icon name="check" size={20} className="mt-0.5 shrink-0" />
          <span>{result.goodBn}</span>
        </p>
      )}
      {result.mistakesBn.length > 0 && (
        <div>
          <p className="mb-1.5 text-[14px] font-semibold text-wrong-ink">যা ঠিক করতে হবে</p>
          <ol className="space-y-2">
            {result.mistakesBn.map((m, i) => (
              <li key={i} className="flex gap-2.5 text-[16px] leading-relaxed">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-wrong-tint text-[13px] font-bold text-wrong-ink">{toBnDigits(i + 1)}</span>
                <span>{m}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {result.feedbackBn && <p className="text-[15px] text-ink-2">{result.feedbackBn}</p>}
      {onAsk && (
        <button
          type="button"
          onClick={onAsk}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[13px_9px_14px_8px] bg-[var(--sun)] px-3 py-1 text-[15.5px] font-semibold text-ink"
        >
          <DidiFace size={32} />
          বুঝতে পারোনি? দিদিকে জিজ্ঞাসা করো
        </button>
      )}
    </div>
  );
}

function Question({
  q,
  n,
  answer,
  photos,
  sent,
  result,
  status,
  disabled,
  onPhotos,
  onView,
  onAsk,
  onHelp,
}: {
  q: AssignmentQuestion;
  n: number;
  answer: string;
  photos: string[];
  sent: string[];
  result?: QuestionResult;
  status: Status;
  disabled: boolean;
  onPhotos: (photos: string[]) => void;
  onView: (src: string) => void;
  onAsk?: () => void;
  onHelp?: () => void;
}) {
  const [listening, setListening] = useState<Listening | null>(null);
  const [busy, setBusy] = useState<'' | 'mic' | 'voice' | 'photo'>('');
  const [error, setError] = useState('');
  const [removed, setRemoved] = useState<{ src: string; at: number } | null>(null);
  useEffect(() => {
    if (disabled) setRemoved(null);
  }, [disabled]);
  const lessonId = q.id.replace(/-q\d+$/, '');
  const onPaper = q.answerOn !== 'any';
  const latest = useRef(answer);
  latest.current = answer;
  const photosNow = useRef(photos);
  photosNow.current = photos;
  const mic = useRef<Listening | null>(null);
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      mic.current?.stop();
    };
  }, []);

  async function toggleVoice() {
    setError('');
    if (listening) {
      setBusy('voice');
      listening.stop();
      return;
    }
    setBusy('mic');
    try {
      const l = await listenBengali();
      mic.current = l;
      if (gone.current) l.stop();
      setBusy('');
      setListening(l);
      const text = await l.result;
      setListening(null);
      const typed = latest.current.trim();
      if (text) saveAnswer(lessonId, q.id, typed ? `${typed} ${text}` : text);
      else setError('কিছু শোনা যায়নি। আবার বলো।');
    } catch (err) {
      setListening(null);
      console.error('The spoken answer was not taken.', err);
      setError(childMessage(err));
    } finally {
      mic.current = null;
      setBusy('');
    }
  }

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    setError('');
    setBusy('photo');
    try {
      const chosen = Array.from(files);
      const added = await Promise.all(chosen.slice(0, MAX_IMAGES_PER_QUESTION - photos.length).map((f) => photoToDataUrl(f)));
      const all = [...photosNow.current, ...added];
      onPhotos(all.slice(0, MAX_IMAGES_PER_QUESTION));
      const left = photos.length + chosen.length - MAX_IMAGES_PER_QUESTION;
      if (left > 0) setError(`একটা প্রশ্নে ${toBnDigits(MAX_IMAGES_PER_QUESTION)}টার বেশি ছবি দেওয়া যায় না, তাই শেষের ${toBnDigits(left)}টা নেওয়া হয়নি।`);
    } catch (err) {
      console.error('The photo could not be read.', err);
      setError('ছবিটা নেওয়া গেল না। আবার তোলো, বা গ্যালারি থেকে অন্য ছবি দাও।');
    } finally {
      setBusy('');
    }
  }

  const full = photos.length >= MAX_IMAGES_PER_QUESTION;
  const picker = (big: boolean, fromCamera: boolean) => (
    <label
      className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold ${
        big
          ? `min-h-24 flex-1 border-2 text-[16px] text-[var(--accent)] ${fromCamera ? 'border-dashed border-[var(--accent)]' : 'border-line'}`
          : 'min-h-11 border border-line-strong px-3 text-[15px] text-ink-2'
      } has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--sem-input)] ${disabled || busy !== '' || full ? 'pointer-events-none opacity-40' : ''}`}
    >
      <Icon name={fromCamera ? 'camera' : 'image'} size={big ? 24 : 19} />
      {busy === 'photo' && fromCamera
        ? 'ছবি তৈরি হচ্ছে…'
        : fromCamera
          ? big
            ? result
              ? 'ঠিক করে নতুন ছবি তোলো'
              : 'খাতার ছবি তোলো'
            : photos.length
              ? 'আরেকটা ছবি'
              : 'খাতার ছবি'
          : 'গ্যালারি থেকে'}
      <input
        type="file"
        accept="image/*"
        {...(fromCamera ? { capture: 'environment' as const } : {})}
        multiple
        disabled={disabled || busy !== '' || full}
        className="sr-only"
        onChange={(e) => void addPhotos(e.target.files).then(() => (e.target.value = ''))}
      />
    </label>
  );

  if (status === 'passed') {
    return (
      <section id={q.id} className="scroll-mt-24 border-t border-line pt-4">
        <div className="flex items-start gap-3">
          <StatusMark status={status} n={n} />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-ok-ink">প্রশ্ন {toBnDigits(n)} · ঠিক হয়েছে</p>
            <RichText text={q.promptBn} className="mt-0.5 text-[15px] leading-relaxed text-ink-2" />
            {(result?.goodBn || result?.feedbackBn) && <p className="mt-1.5 text-[15px] text-ok-ink">{result.goodBn || result.feedbackBn}</p>}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={q.id} className="scroll-mt-24 space-y-3 border-t border-line pt-5" aria-labelledby={`${q.id}-title`}>
      <div className="flex items-center gap-3">
        <StatusMark status={status} n={n} />
        <div className="min-w-0 flex-1">
          <p id={`${q.id}-title`} className={`text-[15px] font-bold ${status === 'failed' ? 'text-wrong-ink' : 'text-[var(--accent)]'}`}>
            প্রশ্ন {toBnDigits(n)}
            {status === 'failed' && ' · আবার করো'}
          </p>
          <p className="text-[13px] text-ink-3">
            {toBnDigits(q.marks)} নম্বর · বই পৃ. {toBnDigits(q.bookPage)}
          </p>
        </div>
      </div>
      <RichText text={q.promptBn} className="text-[17.5px] font-medium leading-relaxed" />
      <p className="flex items-center gap-2 text-[14.5px] font-semibold text-ink-2">
        <Icon name={q.answerOn === 'draw' ? 'pencil' : q.answerOn === 'paper' ? 'notes' : 'mic'} size={17} />
        {HOW[q.answerOn]}
      </p>
      {onHelp && !result && (
        <button
          type="button"
          onClick={onHelp}
          className="flex min-h-12 items-center gap-2 rounded-[13px_9px_14px_8px] bg-[var(--sun)] px-3 py-1 text-left text-[15px] font-semibold text-ink"
        >
          <DidiFace size={32} />
          প্রশ্নটা বুঝতে পারছ না? দিদিকে জিজ্ঞাসা করো
        </button>
      )}

      {result && <Review result={result} sent={sent} onView={onView} onAsk={onAsk} />}

      {!onPaper && (
        <textarea
          value={answer}
          onChange={(e) => {
            saveAnswer(lessonId, q.id, e.target.value);
            setError('');
          }}
          disabled={disabled}
          rows={4}
          maxLength={3000}
          aria-label={`প্রশ্ন ${toBnDigits(n)}-এর উত্তর`}
          placeholder={result ? 'ভুলগুলো ঠিক করে আবার লেখো…' : 'উত্তর লেখো…'}
          className="block w-full resize-y rounded-lg border border-line-strong bg-card px-3 py-2.5 text-[17px] leading-relaxed outline-none focus:border-[var(--accent)]"
        />
      )}

      {onPaper && photos.length === 0 ? (
        <div className="flex gap-2">
          {picker(true, true)}
          {picker(true, false)}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {!onPaper && (
            <button
              type="button"
              onClick={toggleVoice}
              disabled={disabled || busy !== ''}
              className={`flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-[15px] font-semibold ${
                listening ? 'border-wrong bg-wrong-tint text-wrong-ink' : 'border-line text-ink-2'
              } disabled:opacity-40`}
            >
              <Icon name={listening ? 'stop' : 'mic'} size={19} />
              {busy === 'voice' ? 'লিখছি…' : listening ? 'বলা শেষ' : busy === 'mic' ? 'মাইক চালু হচ্ছে…' : 'বলে দাও'}
            </button>
          )}
          {picker(false, true)}
          {picker(false, false)}
        </div>
      )}
      {photos.length > 0 && (
        <p className="text-[13.5px] text-ink-3">
          {toBnDigits(photos.length)}/{toBnDigits(MAX_IMAGES_PER_QUESTION)}টা ছবি · এই ফোনে রাখা আছে
        </p>
      )}

      {photos.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {photos.map((src, i) => (
            <div key={i} className="relative">
              <button type="button" onClick={() => onView(src)} aria-label={`ছবি ${toBnDigits(i + 1)} বড়ো করে দেখো`}>
                <img src={src} alt="" className="h-36 w-28 rounded-lg border border-line object-cover" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setRemoved({ src, at: i });
                  onPhotos(photos.filter((_, j) => j !== i));
                }}
                disabled={disabled}
                aria-label={`ছবি ${toBnDigits(i + 1)} সরাও`}
                className="absolute -right-3 -top-3 grid size-11 place-items-center"
              >
                <span className="grid size-8 place-items-center rounded-full border border-line-strong bg-card text-ink-2 shadow-sm">
                  <Icon name="cross" size={15} />
                </span>
              </button>
            </div>
          ))}
        </div>
      )}
      {removed && !full && (
        <p className="flex flex-wrap items-center gap-2 text-[15px] text-ink-2" role="status">
          একটা ছবি সরানো হলো।
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              const next = [...photos];
              next.splice(Math.min(removed.at, next.length), 0, removed.src);
              onPhotos(next);
              setRemoved(null);
            }}
            className="min-h-11 rounded-lg px-2 font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            ফিরিয়ে আনো
          </button>
        </p>
      )}
      {error && <Notice>{error}</Notice>}
    </section>
  );
}

function Passed({ refData, stars }: { refData: LessonRef; stars: number }) {
  const next = refData.content.lessons[refData.index + 1];
  return (
    <div className="mb-6 space-y-4 border-b border-line pb-5 text-center">
      <Scraps mode="burst" className="fixed inset-0 z-30 h-full w-full" />
      <div className="flex items-end justify-center gap-2" aria-hidden="true">
        <Character who="pal" act="cheer" className="h-[150px] sm:h-[190px]" />
        <Character who={tutorAllowed() ? 'didi' : 'girl'} act="cheer" className="h-[190px] sm:h-[235px]" />
        <Character who="kite" act="cheer" className="h-[150px] sm:h-[190px]" />
      </div>
      <div className="flex justify-center gap-2 text-5xl text-[#e58a00]" aria-label={`${toBnDigits(stars)} তারা`}>
        {[1, 2, 3].map((n) => (
          <span key={n} className={n <= stars ? 'star-pop' : 'opacity-20 grayscale'} style={{ animationDelay: `${n * 140}ms` }}>
            ★
          </span>
        ))}
      </div>
      <h2 className="text-[38px]">পাস করেছ!</h2>
      <p className="text-ink-2">{next ? `পরের পাঠ “${next.titleBn}” খুলে গেছে।` : `“${refData.chapter.titleBn}” অধ্যায়ের সব পাঠ শেষ।`}</p>
      <div className="mx-auto flex max-w-sm flex-col gap-2">
        {next && (
          <Link to={`/lesson/${next.id}`} className="btn-primary flex items-center justify-center bg-[var(--accent)]">
            পরের পাঠ শুরু করো
          </Link>
        )}
        <Link to={`/chapter/${refData.subject.id}/${refData.chapter.id}`} className="min-h-12 py-3 text-ink-3">
          অধ্যায়ে ফিরে যাও
        </Link>
      </div>
    </div>
  );
}

function Assignment({ refData }: { refData: LessonRef }) {
  const { lesson, subject, chapter } = refData;
  const navigate = useNavigate();
  const { state } = useStore();
  const work = state.lessonWork[lesson.id];
  const questions = lesson.assignment.questions;
  const [photos, setPhotos] = useState<Record<string, string[]>>({});
  const [sentPhotos, setSentPhotos] = useState<Record<string, string[]>>({});
  const [chatFor, setChatFor] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatReady, setChatReady] = useState(false);
  const [helpReady, setHelpReady] = useState(false);
  const [chatHelp, setChatHelp] = useState(false);
  const [viewing, setViewing] = useState<string | null>(null);
  const [photosLoaded, setPhotosLoaded] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'grading'>('idle');
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [graderReady, setGraderReady] = useState<boolean | null>(null);
  const [statusTry, setStatusTry] = useState(0);
  const [photoLoad, setPhotoLoad] = useState(0);
  const offline = !useOnline();
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (offline) return;
    let live = true;
    void serverStatus().then((s) => {
        if (!live) return;
        setGraderReady(s.grader);
        setChatReady(s.chat || s.geminiTalk);
        setHelpReady(s.questionHelp);
        setError(s.error ? `পরীক্ষকের সঙ্গে যোগাযোগ হলো না। ${s.error}` : '');
      });
    return () => {
      live = false;
    };
  }, [offline, statusTry]);

  useEffect(() => {
    let live = true;
    loadPhotoDrafts(
      lesson.id,
      questions.map((q) => q.id),
    )
      .then(async (saved) => {
        const sent = await loadPhotoDrafts(
          lesson.id,
          questions.map((q) => q.id),
          'sent',
        );
        if (!live) return;
        setPhotos((now) => (photoLoad ? saved : { ...saved, ...now }));
        setSentPhotos(sent);
      })
      .catch((err: unknown) => {
        console.error('Saved photos could not be opened.', err);
        if (live) setError('আগে তোলা ছবিগুলো খোলা গেল না। পাতাটা বন্ধ করে আবার খোলো।');
      })
      .finally(() => live && setPhotosLoaded(true));
    return () => {
      live = false;
    };
  }, [lesson.id, questions, photoLoad]);

  useEffect(() => {
    void syncNow();
    const earlier = waiting.get(lesson.id);
    if (!earlier) return;
    let live = true;
    setPhase('grading');
    void earlier.then(() => {
      if (!live) return;
      setPhase('idle');
      setPhotoLoad((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [lesson.id]);

  function keepSent(questionId: string, list: string[]) {
    setSentPhotos((p) => ({ ...p, [questionId]: list }));
    savePhotoDraft(lesson.id, questionId, list, 'sent').catch((err: unknown) => {
      console.error('The sent photos were not kept on this device.', err);
      setError('জমা দেওয়া ছবি ফোনে রাখা গেল না। ফোনে জায়গা আছে কি না দেখো।');
    });
  }

  function changePhotos(questionId: string, list: string[]) {
    setPhotos((p) => ({ ...p, [questionId]: list }));
    savePhotoDraft(lesson.id, questionId, list).catch((err: unknown) => {
      console.error('The photo was not kept on this device.', err);
      setError('ছবিটা ফোনে রাখা গেল না। পাতা ছাড়ার আগে জমা দাও।');
    });
  }

  const passedAll = Boolean(state.completedLessons[lesson.id]);
  const answerOf = (id: string) => work?.answers[id] ?? '';
  const answered = (q: AssignmentQuestion) => hasAnswer({ answerOn: q.answerOn, answerText: answerOf(q.id), images: photos[q.id] ?? [] });
  const statusOf = (q: AssignmentQuestion): Status => {
    const r = work?.results[q.id];
    if (r?.pass || passedAll) return 'passed';
    if (r) return 'failed';
    return answered(q) ? 'ready' : 'empty';
  };
  const statuses = questions.map(statusOf);
  const pending = questions.filter((q) => !work?.results[q.id]?.pass);
  /** An answer the examiner already refused goes again only after he changed it: each try costs a star. */
  const changed = (q: AssignmentQuestion) => {
    const r = work?.results[q.id];
    return !r || (photos[q.id]?.length ?? 0) > 0 || answerOf(q.id).trim() !== (r.sentText ?? '');
  };
  // Every question is right but the lesson is still open (its last save failed): sending them again, free, closes it.
  const confirming = !passedAll && pending.length === 0;
  const toSend = confirming ? questions : pending.filter((q) => answered(q) && changed(q));
  const passedCount = statuses.filter((s) => s === 'passed').length;
  const wrongCount = statuses.filter((s) => s === 'failed').length;
  const undone = questions.length - passedCount - wrongCount;
  const missing = confirming ? 0 : pending.length - toSend.length;
  const graded = Boolean(work && work.attempts > 0);

  function submit() {
    const job = send().finally(() => waiting.delete(lesson.id));
    waiting.set(lesson.id, job);
  }

  const tries = () => getSnapshot().state.lessonWork[lesson.id]?.attempts ?? 0;

  /** The reply was lost on the way: the server keeps the result, so it is fetched from there for up to a minute. */
  async function findLostReply(sent: GradeAnswer[], before: number): Promise<boolean> {
    setProgress('নেট কেটে গেছিল। পরীক্ষকের কথা খুঁজে দেখছি…');
    for (let i = 0; i < 8; i++) {
      await new Promise((resolve) => setTimeout(resolve, 8000));
      await syncNow();
      const now = getSnapshot().state;
      if (tries() <= before && !now.completedLessons[lesson.id]) continue;
      for (const a of sent) {
        const passed = now.completedLessons[lesson.id] || now.lessonWork[lesson.id]?.results[a.questionId]?.pass;
        keepSent(a.questionId, passed ? [] : a.images);
        changePhotos(a.questionId, []);
      }
      return true;
    }
    return false;
  }

  async function send() {
    setError('');
    setPhase('grading');
    let current: GradeAnswer[] = [];
    let triesBefore = 0;
    const batches = splitForUpload(
      lesson.id,
      toSend.map((q) => ({ questionId: q.id, text: answerOf(q.id), images: photos[q.id] ?? [] })),
    );
    try {
      for (const [i, sent] of batches.entries()) {
        current = sent;
        triesBefore = tries();
        setProgress(batches.length > 1 ? `পরীক্ষক তোমার খাতা দেখছে (${toBnDigits(i + 1)}/${toBnDigits(batches.length)} ভাগ)। আধ মিনিটের মতো লাগতে পারে…` : '');
        const { results, lesson: outcome } = await gradeAssignment(lesson.id, sent);
        const gradedAt = new Date().toISOString();
        const sentOf = new Map(sent.map((a) => [a.questionId, a]));
        recordSubmission({
          subjectId: subject.id,
          chapterId: chapter.id,
          lessonId: lesson.id,
          questionIds: questions.map((q) => q.id),
          results: Object.fromEntries(
            results.map((r) => [
              r.id,
              {
                pass: r.pass,
                photoIssueBn: r.photoIssueBn,
                readBn: r.readBn,
                goodBn: r.goodBn,
                mistakesBn: r.mistakesBn,
                feedbackBn: r.feedbackBn,
                gradedAt,
                sentText: sentOf.get(r.id)?.text.trim() || undefined,
                sentPhotos: sentOf.get(r.id)?.images.length || undefined,
              },
            ]),
          ),
          submitted: sent.map((q) => ({ questionId: q.questionId, answerText: q.text, photos: q.images.length })),
          server: isCloud() ? outcome : undefined,
        });
        const passedNow = new Set(results.filter((r) => r.pass).map((r) => r.id));
        for (const a of sent) {
          keepSent(a.questionId, passedNow.has(a.questionId) ? [] : a.images);
          changePhotos(a.questionId, []);
        }
      }
      topRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      if (isCloud() && err instanceof ReplyLostError && (await findLostReply(current, triesBefore))) return;
      setError(childMessage(err));
    } finally {
      setPhase('idle');
      setProgress('');
    }
  }

  const grading = phase === 'grading';
  const chatQuestion = questions.find((q) => q.id === chatFor);

  return (
    <div className="reading mx-auto flex min-h-dvh max-w-2xl flex-col" style={subjectStyle(subject.id)}>
      <Sky name="exam" />
      <header className="paper paper-accent strip-top">
        <div className="flex h-[52px] items-center gap-1 px-1.5">
          <button type="button" onClick={() => navigate(`/lesson/${lesson.id}`, { replace: true })} aria-label="পাঠে ফিরে যাও" className="grid size-11 place-items-center rounded-full hover:bg-white/15">
            <Icon name="back" />
          </button>
          <p className="min-w-0 flex-1 truncate font-display text-[18px] font-bold">{lesson.titleBn}</p>
        </div>
        <nav className="flex gap-1 px-3 pb-2" aria-label="প্রশ্নগুলো">
          {questions.map((q, i) => (
            <button
              key={q.id}
              type="button"
              onClick={() => document.getElementById(q.id)?.scrollIntoView({ behavior: 'smooth' })}
              aria-label={`প্রশ্ন ${toBnDigits(i + 1)}: ${STATUS_WORD[statuses[i]]}`}
              className="grid size-11 place-items-center"
            >
              <StatusMark status={statuses[i]} n={i + 1} />
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 space-y-6 px-5 pb-[calc(var(--lesson-bar-h)+140px+env(safe-area-inset-bottom))] pt-9">
        <div ref={topRef} className="scroll-mt-32">
          {passedAll && <Passed refData={refData} stars={state.completedLessons[lesson.id].stars} />}
          <h1 className="text-[32px]">পাঠের কাজ</h1>
          {!graded && !passedAll && (
            <p className="mt-2 text-[16px] leading-relaxed text-ink-2">
              যে কটা প্রশ্নের উত্তর হয়েছে, জমা দাও। পরীক্ষক দেখে বলে দেবে কোনটা ঠিক, কোনটা আবার করতে হবে। সব প্রশ্ন ঠিক হলে পরের পাঠ খুলবে।
            </p>
          )}
          {!passedAll && (
            <p className="mt-1.5 text-[14px] text-ink-3">
              তোমার লেখা আর ছবি এই ফোনে রাখা থাকে। বেরিয়ে গেলেও পরে এসে বাকিটা করতে পারবে।
              {isCloud() && ' জমা দেওয়া উত্তর, খাতার ছবি আর পরীক্ষকের কথা তোমার শিক্ষকও দেখতে পান।'}
            </p>
          )}
          {graded && !passedAll && (
            <div className="mt-3 rounded-xl border border-line bg-card p-4">
              <p className="text-[17px] font-semibold">
                {toBnDigits(questions.length)}টার মধ্যে {toBnDigits(passedCount)}টা ঠিক হয়েছে
              </p>
              <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <span className="bg-ok" style={{ width: `${(passedCount / questions.length) * 100}%` }} />
              </div>
              <p className="mt-2 text-[15px] text-ink-2">
                {wrongCount > 0 && `${toBnDigits(wrongCount)}টা নীচে দেওয়া কথাগুলো দেখে ঠিক করো, তারপর আবার জমা দাও। `}
                {undone > 0 && `${toBnDigits(undone)}টার উত্তর এখনও দাওনি। `}
                ঠিক হওয়া প্রশ্নগুলো আর করতে হবে না।
              </p>
              {wrongCount > 0 && <p className="mt-1 text-[14px] text-ink-3">একই প্রশ্ন বারবার জমা দিলে তারা কমে, তাই আগে ভুলটা ভালো করে দেখে নাও। বারবার আটকে গেলে শিক্ষক বা মা-বাবাকে দেখাও।</p>}
              <p className="mt-1 text-[13.5px] text-ink-3">জমা দিয়েছ {toBnDigits(work!.attempts)} বার</p>
            </div>
          )}
        </div>

        {questions.map((q, i) => (
          <Question
            key={q.id}
            q={q}
            n={i + 1}
            answer={answerOf(q.id)}
            photos={photos[q.id] ?? []}
            sent={sentPhotos[q.id] ?? []}
            result={work?.results[q.id]}
            status={statuses[i]}
            disabled={grading}
            onPhotos={(list) => changePhotos(q.id, list)}
            onView={setViewing}
            onAsk={
              chatReady && !offline
                ? () => {
                    setChatFor(q.id);
                    setChatHelp(false);
                    setChatOpen(true);
                  }
                : undefined
            }
            onHelp={
              helpReady && !offline
                ? () => {
                    setChatFor(q.id);
                    setChatHelp(true);
                    setChatOpen(true);
                  }
                : undefined
            }
          />
        ))}

      </main>

      {!passedAll && (
        <nav className="paper strip-bottom safe-bottom">
          <div className="relative mx-auto max-w-2xl px-3 py-2">
            {grading && <Character who={tutorAllowed() ? 'didi' : 'girl'} act="think" className="absolute bottom-full right-4 -mb-1 h-[150px]" />}
            {offline ? (
              <Notice tone="hint" className="mb-2">
                ইন্টারনেট নেই। উত্তর লেখা থাকছে, নেট এলে জমা দিও।
              </Notice>
            ) : (
              (error || graderReady === false) && (
                <Notice
                  className="mb-2"
                  action={
                    graderReady === false
                      ? {
                          label: 'আবার দেখো',
                          onClick: () => {
                            forgetServerStatus();
                            setGraderReady(null);
                            setStatusTry((n) => n + 1);
                          },
                        }
                      : undefined
                  }
                >
                  {error || (isCloud() ? 'পরীক্ষক এখন চালু নেই। দাদাকে জানাও। তোমার উত্তর লেখা থাকছে।' : 'পরীক্ষক এখন চালু নেই: OpenRouter key নেই। সেটিংসে key বসাও।')}
                </Notice>
              )
            )}
            {grading && (
              <p className="mb-2 text-center text-[14.5px] text-ink-2" role="status">
                {progress || 'পরীক্ষক তোমার খাতা দেখছে। আধ মিনিটের মতো লাগতে পারে…'}
              </p>
            )}
            {!grading && graderReady === null && !offline && (
              <p className="mb-2 text-center text-[14px] text-ink-3" role="status">
                পরীক্ষকের সঙ্গে যোগাযোগ হচ্ছে…
              </p>
            )}
            {!grading && toSend.length > 0 && missing > 0 && (
              <p className="mb-2 text-center text-[14px] text-ink-3">বাকি {toBnDigits(missing)}টা পরে করলেও চলবে</p>
            )}
            <button
              type="button"
              onClick={submit}
              disabled={toSend.length === 0 || grading || !photosLoaded || graderReady !== true || offline}
              className="btn-primary flex w-full items-center justify-center bg-[var(--accent)]"
            >
              {grading
                ? 'দেখা হচ্ছে…'
                : confirming
                  ? 'পাসটা সেভ করো'
                  : toSend.length === 0
                  ? wrongCount > 0 && undone === 0
                    ? 'ভুলগুলো ঠিক করো, তারপর জমা দাও'
                    : 'উত্তর লেখো বা ছবি দাও, তারপর জমা দাও'
                  : missing > 0
                    ? `${toBnDigits(toSend.length)}টা উত্তর জমা দাও`
                    : wrongCount > 0
                      ? 'আবার জমা দাও'
                      : 'জমা দাও'}
            </button>
          </div>
        </nav>
      )}

      {chatQuestion && (
        <VoiceTutorSheet
          open={chatOpen}
          onClose={() => setChatOpen(false)}
          context={{
            subjectId: subject.id,
            chapterId: chapter.id,
            lessonId: lesson.id,
            subjectTitle: subject.titleBn,
            chapterTitle: chapter.titleBn,
            lessonTitle: lesson.titleBn,
            question: {
              q: chatQuestion,
              n: questions.indexOf(chatQuestion) + 1,
              answerText: work?.results[chatQuestion.id]?.sentText ?? answerOf(chatQuestion.id),
              result: chatHelp ? undefined : work?.results[chatQuestion.id],
              help: chatHelp,
            },
          }}
        />
      )}

      {viewing && <Lightbox src={viewing} alt="তোমার উত্তরের ছবি" closeLabel="বন্ধ করো" onClose={() => setViewing(null)} />}
    </div>
  );
}

export default function AssignmentPage() {
  const { lessonId } = useParams();
  const { state } = useStore();
  const refData = getLessonRef(lessonId);
  if (!refData) return <NotFoundPage />;
  if (!isLessonUnlocked(state, refData.lesson.id)) return <LockedLesson refData={refData} blocking={blockingLessonId(state, refData.lesson.id)} />;
  return <Assignment key={refData.lesson.id} refData={refData} />;
}
