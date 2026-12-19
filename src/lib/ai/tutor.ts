import { plainText } from '../../components/RichText';
import { apiHeaders } from './keys';
import type { AssignmentQuestion, Card } from '../../schemas/curriculum';
import type { QuestionResult } from '../../state/schema';
import { getLessonRef } from '../../content/registry';
import { TOPIC_MARK } from './tutorRules';
import { failed } from '../childMessage';

export interface TutorContext {
  subjectId: string;
  lessonId: string;
  subjectTitle: string;
  chapterTitle: string;
  lessonTitle: string;
  /** The page he is reading, or the assignment question he is asking about. */
  card?: Card;
  /** `help`: the question helper, before he sends it: explain the question, never the answer. */
  question?: { q: AssignmentQuestion; n: number; answerText: string; result?: QuestionResult; help?: boolean };
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function pageText(c: Card): string {
  return plainText(
    c.kind === 'explain'
      ? [c.bodyBn, c.realLifeBn, c.keyIdeaBn && `মনে রাখো: ${c.keyIdeaBn}`].filter(Boolean).join('\n')
      : `${c.problemBn}\n${c.steps.map((s) => `${s.labelBn}: ${s.explanationBn}${s.mathLatex ? ` [$${s.mathLatex}$]` : ''}`).join('\n')}\nউত্তর: ${c.finalAnswerBn}`,
  );
}

function questionBlock(ctx: TutorContext): string {
  const { q, n, answerText, result } = ctx.question!;
  const pages = getLessonRef(ctx.lessonId)?.lesson.cards.filter((c) => q.covers.includes(c.id)) ?? [];
  const sentPhotos = result?.sentPhotos ?? 0;
  return [
    `এখন ও পাতা পড়ছে না: "পাঠের কাজ"-এর প্রশ্ন ${n} জমা দিয়েছে, পরীক্ষক (AI) দেখে বলেছে ${result?.pass ? 'ঠিক হয়েছে' : 'আবার করতে হবে'}। ও জানতে চায় কোথায় ভুল, কেন ভুল, আর কী পড়লে বুঝবে।
এই প্রশ্নে কী করবে:
- পরীক্ষকের বলা প্রতিটা ভুল কেন ভুল, সহজ করে বোঝাও, নীচের পাতার কথা দিয়ে। কোন পাতা আবার পড়তে হবে, নাম ধরে বলো।
- ঠিক উত্তরটা পুরো লিখে দেবে না। ধারণাটা বুঝিয়ে দাও, একটা ছোটো ইঙ্গিত দাও, তারপর নিজে লিখে আবার জমা দিতে বলো।
- পরীক্ষক ওর লেখা ভুল পড়েছে মনে হলে সেটা বলো, আর পরিষ্কার করে লিখে আবার ছবি তুলতে বলো।`,
    `প্রশ্ন ${n} (${q.marks} নম্বর): ${plainText(q.promptBn)}`,
    answerText.trim() && `ওর লেখা উত্তর: ${answerText.trim()}`,
    sentPhotos > 0 && `ও খাতার ${sentPhotos}টা ছবি দিয়েছিল।`,
    result?.readBn && `পরীক্ষক ওর উত্তর যেভাবে পড়েছে: ${result.readBn}`,
    result &&
      [
        'পরীক্ষকের কথা:',
        result.photoIssueBn && `ছবির সমস্যা: ${result.photoIssueBn}`,
        result.goodBn && `যা ঠিক: ${result.goodBn}`,
        ...result.mistakesBn.map((m, i) => `ভুল ${i + 1}: ${m}`),
        result.feedbackBn && `শেষ কথা: ${result.feedbackBn}`,
      ]
        .filter(Boolean)
        .join('\n'),
    pages.length > 0 && `এই প্রশ্ন যে পাতাগুলো থেকে:\n${pages.map((c) => `"${c.title}"\n${pageText(c)}`).join('\n\n')}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

const ANSWER_ON: Record<AssignmentQuestion['answerOn'], string> = {
  any: 'লিখে, মুখে বলে বা খাতার ছবি দিয়ে উত্তর দিতে পারে',
  paper: 'খাতায় লিখে ছবি দিতে হবে',
  draw: 'খাতায় নিজে এঁকে, নাম লিখে ছবি দিতে হবে',
};

/** The question helper sees the question and the names of its pages, not his answer and not the pages' text. */
function helpBlock(ctx: TutorContext): string {
  const { q, n } = ctx.question!;
  const pages = getLessonRef(ctx.lessonId)?.lesson.cards.filter((c) => q.covers.includes(c.id)) ?? [];
  return [
    `এখন ও "পাঠের কাজ"-এর প্রশ্ন ${n} এখনও জমা দেয়নি। প্রশ্নটা বুঝতে চায়।`,
    `প্রশ্ন ${n} (${q.marks} নম্বর): ${plainText(q.promptBn)}`,
    `কীভাবে উত্তর দেবে: ${ANSWER_ON[q.answerOn]}।${q.kind === 'creative' ? ' এই প্রশ্নে নিজের মতো ভাবনা চাই, অনেক রকম উত্তর ঠিক হতে পারে।' : ''}`,
    pages.length > 0 && `এই প্রশ্নের উত্তর যে পাতাগুলোয় পাওয়া যাবে: ${pages.map((c) => `"${c.title}"${c.bookPage ? ` (বইয়ের পৃষ্ঠা ${c.bookPage})` : ''}`).join(', ')}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** The question's sentences, so he can point at the one he doesn't follow. */
export function questionLines(promptBn: string): string[] {
  return plainText(promptBn)
    .split(/\n+|(?<=[।?!])\s+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 1);
}

export const tutorMode = (ctx: TutorContext): 'lesson' | 'question' => (ctx.question?.help ? 'question' : 'lesson');

/** The lesson's glossary words, Bengali and English, to help Gemini hearing spell them. */
export function glossaryTerms(lessonId: string): string[] {
  const ref = getLessonRef(lessonId);
  return ref ? ref.content.glossary.flatMap((t) => [t.termBn, t.termEn].filter((w): w is string => Boolean(w))) : [];
}

export function contextBlock(ctx: TutorContext): string {
  const ref = getLessonRef(ctx.lessonId);
  const earlier = ref
    ? ref.content.lessons
        .slice(0, ref.index)
        .map((l) => `- ${l.titleBn}: ${l.cards.flatMap((c) => (c.kind === 'explain' && c.keyIdeaBn ? [plainText(c.keyIdeaBn)] : [])).join(' ')}`)
        .join('\n')
    : '';
  const thisLesson = ref ? ref.lesson.cards.map((c, i) => `${i + 1}. ${c.title}${ctx.card && c === ctx.card ? '  ← এই পাতাটা এখন খোলা' : ''}`).join('\n') : '';
  const glossary = ref ? ref.content.glossary.map((t) => `${t.termBn}${t.termEn ? ` (${t.termEn})` : ''}: ${t.meaningBn}`).join('\n') : '';
  return [
    `বিষয়: ${ctx.subjectTitle} · অধ্যায়: ${ctx.chapterTitle} · পাঠ: ${ctx.lessonTitle}`,
    ctx.question
      ? ctx.question.help
        ? helpBlock(ctx)
        : questionBlock(ctx)
      : ctx.card && `এখন খোলা পাতা: "${ctx.card.title}"${ctx.card.bookPage ? ` (বইয়ের পৃষ্ঠা ${ctx.card.bookPage})` : ''}\n${pageText(ctx.card)}`,
    thisLesson && `এই পাঠের পাতাগুলো:\n${thisLesson}`,
    earlier && `এই অধ্যায়ের আগের পাঠগুলোর মূল কথা (যোগসূত্র দেখানোর জন্য):\n${earlier}`,
    glossary && `শব্দকোষ:\n${glossary}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function splitTopic(raw: string): { reply: string; topic: string } {
  const at = raw.lastIndexOf(TOPIC_MARK);
  if (at < 0) return { reply: raw.trim(), topic: '' };
  return { reply: raw.slice(0, at).trim(), topic: raw.slice(at + TOPIC_MARK.length).trim().split('\n')[0] };
}

/** Hides the topic line (and any start of it still arriving) from what the student sees and hears. */
export function visibleReply(raw: string): string {
  const at = raw.indexOf(TOPIC_MARK);
  return (at < 0 ? raw : raw.slice(0, at)).trimEnd();
}

/** The server takes 40 messages; the last few turns are enough to follow the talk. */
const KEEP_MESSAGES = 13;

/** Asks the tutor; `onText` gets the reply written so far, many times a second, while it streams in. */
export async function askTutor(
  ctx: TutorContext,
  history: ChatMessage[],
  signal: AbortSignal,
  onText: (soFar: string) => void,
): Promise<{ reply: string; topic: string }> {
  const r = await fetch('./api/ai/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(await apiHeaders()) },
    signal,
    body: JSON.stringify({
      messages: [{ role: 'system', content: contextBlock(ctx) }, ...history.slice(-KEEP_MESSAGES)],
      mode: tutorMode(ctx),
    }),
  });
  if (!r.ok || !r.body) {
    const json = (await r.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw failed('দিদি এখন উত্তর দিতে পারল না। একটু পরে আবার জিজ্ঞাসা করো।', json?.error?.message ?? `HTTP ${r.status}`);
  }
  const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
  let raw = '';
  let pending = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    pending += value;
    const lines = pending.split('\n');
    pending = lines.pop() ?? '';
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') continue;
      const chunk = JSON.parse(data) as { choices?: { delta?: { content?: string } }[]; error?: { message?: string } };
      if (chunk.error) throw failed('দিদি এখন উত্তর দিতে পারল না। একটু পরে আবার জিজ্ঞাসা করো।', chunk.error.message ?? 'unknown error');
      const delta = chunk.choices?.[0]?.delta?.content;
      if (delta) {
        raw += delta;
        onText(raw);
      }
    }
  }
  if (!raw.trim()) throw new Error('দিদি এবার কিছু বলেনি। প্রশ্নটা আবার জিজ্ঞাসা করো।');
  return splitTopic(raw);
}
