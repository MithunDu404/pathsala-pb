import { describe, expect, it } from 'vitest';
import { mixedPieces, splitSentences, texToSpeech, toSpeakable } from '../src/lib/voice/speakable';
import { FRAME, toWav, Vad } from '../src/lib/voice/vad';
import { buildGraderMessages, hasAnswer, parseGraderReply } from '../src/lib/ai/graderCore';
import { isLessonUnlocked, starsForAttempts } from '../src/state/progress';
import type { StudyState } from '../src/state/schema';
import { contextBlock, questionLines, splitTopic, tutorMode } from '../src/lib/ai/tutor';
import { mostTries } from '../src/lib/stars';
import { MAX_GRADE_BYTES, splitForUpload } from '../src/lib/ai/grader';
import { fromBnDigits, toBnDigits } from '../src/lib/bn';
import { SUBJECTS } from '../src/content/catalog';
import { allLessonIds, doubtPlace, getChapterContent, getLessonRef } from '../src/content/registry';

describe('Bengali digits', () => {
  it('converts both ways', () => {
    expect(toBnDigits(19.6)).toBe('১৯.৬');
    expect(fromBnDigits('১৯.৬')).toBe('19.6');
  });
});

describe('speech text', () => {
  it('reads formulas as Bengali words', () => {
    expect(texToSpeech('F = m \\times a')).toBe('F সমান m গুণ a');
    expect(texToSpeech('\\frac{98}{0.25}')).toBe('98 ভাগ 0.25');
    expect(toSpeakable('চাপ $P = \\frac{F}{A}$ হয়।')).toBe('চাপ P সমান F ভাগ A হয়।');
  });

  it('reads maths symbols', () => {
    expect(texToSpeech('(2x + 4)(x - 5) = 2x^2 - 6x - 20')).toBe('(2x যোগ 4)(x বিয়োগ 5) সমান 2x এর বর্গ বিয়োগ 6x বিয়োগ 20');
    expect(texToSpeech('\\angle\\text{PQR} = 45^\\circ')).toBe('কোণ PQR সমান 45 ডিগ্রি');
    expect(texToSpeech('x^4 \\neq 194')).toBe('x এর ঘাত 4 সমান নয় 194');
  });

  it('splits Bengali sentences on the danda', () => {
    expect(splitSentences('বল কী? বল হলো ঠেলা বা টান। চলো দেখি!')).toEqual(['বল কী?', 'বল হলো ঠেলা বা টান।', 'চলো দেখি!']);
  });
});

describe('assignment examiner', () => {
  const ids = ['sci-1-1-l1-q1', 'sci-1-1-l1-q2'];

  it('reads a fenced JSON reply and keeps question order', () => {
    const reply = [
      '```json',
      '{"results":[{"id":"sci-1-1-l1-q2","pass":true,"mistakesBn":[],"feedbackBn":"ঠিক"},{"id":"sci-1-1-l1-q1","pass":false,"mistakesBn":["একক লেখোনি"],"feedbackBn":"আবার"}]}',
      '```',
    ].join('\n');
    expect(parseGraderReply(reply, ids).map((r) => [r.id, r.pass])).toEqual([['sci-1-1-l1-q1', false], ['sci-1-1-l1-q2', true]]);
  });

  it('refuses a reply that skips a question, so nothing passes by accident', () => {
    expect(() => parseGraderReply('{"results":[{"id":"sci-1-1-l1-q1","pass":true,"mistakesBn":[],"feedbackBn":""}]}', ids)).toThrow(/sci-1-1-l1-q2/);
    expect(() => parseGraderReply('not json', ids)).toThrow();
  });

  it('always tells the student what is wrong when an answer fails', () => {
    const [r] = parseGraderReply('{"results":[{"id":"a-q1","pass":false,"mistakesBn":[],"feedbackBn":"ওজনের হিসাবটা দেখাও"}]}', ['a-q1']);
    expect(r.mistakesBn).toEqual(['ওজনের হিসাবটা দেখাও']);
  });

  it('sends key points, the answer and photos to the model', () => {
    const [, user] = buildGraderMessages({
      mark: 'm4rk',
      subjectTitle: 'বিজ্ঞান',
      lessonTitle: 'বল',
      questions: [{ id: 'a-q1', promptBn: 'প্রশ্ন', marks: 2, answerOn: 'draw', kind: 'apply', modelAnswerBn: 'উত্তর', keyPointsBn: ['বিন্দু ১'], answerText: 'আমার উত্তর', images: ['data:image/jpeg;base64,AAA'] }],
    });
    const parts = user.content as { type: string; text?: string }[];
    expect(parts.some((p) => p.text?.includes('বিন্দু ১') && p.text.includes('আমার উত্তর'))).toBe(true);
    expect(parts.filter((p) => p.type === 'image_url')).toHaveLength(1);
    expect(parts.some((p) => p.text?.includes('<<answer m4rk>>\nআমার উত্তর\n<<end m4rk>>'))).toBe(true);
  });
});

describe('lesson gate', () => {
  const state = (passed: string[]) => ({ completedLessons: Object.fromEntries(passed.map((id) => [id, { completedAt: '', stars: 3 }])) }) as unknown as StudyState;

  it('opens lessons strictly in order', () => {
    expect(isLessonUnlocked(state([]), 'sci-1-1-l1', true)).toBe(true);
    expect(isLessonUnlocked(state([]), 'sci-1-1-l2', true)).toBe(false);
    expect(isLessonUnlocked(state(['sci-1-1-l1']), 'sci-1-1-l2', true)).toBe(true);
    expect(isLessonUnlocked(state(['sci-1-1-l1']), 'sci-1-1-l3', true)).toBe(false);
    expect(isLessonUnlocked(state(['sci-1-1-l1', 'sci-1-1-l3']), 'sci-1-1-l3', true)).toBe(true);
  });

  it('gives fewer stars for more attempts', () => {
    expect([1, 2, 3, 7].map(starsForAttempts)).toEqual([3, 2, 1, 1]);
  });

  it('counts tries per question when answers are sent a few at a time', () => {
    expect(mostTries(['q1', 'q2', 'q3'], [['q1'], ['q2', 'q3']])).toBe(1);
    expect(mostTries(['q1', 'q2'], [['q1', 'q2'], ['q2'], ['q2']])).toBe(3);
  });

  it('splits big uploads into groups that fit, in order', () => {
    const photo = 'x'.repeat(Math.floor(MAX_GRADE_BYTES / 3));
    const answers = ['a', 'b', 'c', 'd'].map((questionId) => ({ questionId, text: '', images: [photo] }));
    const groups = splitForUpload('l1', answers);
    expect(groups.map((g) => g.map((a) => a.questionId))).toEqual([['a', 'b'], ['c', 'd']]);
    expect(splitForUpload('l1', answers.slice(0, 1).map((a) => ({ ...a, images: [] })))).toHaveLength(1);
  });
});

describe('tutor reply parsing', () => {
  it('hides the topic line from the student', () => {
    expect(splitTopic('ভালো প্রশ্ন! চলো দেখি।\nবিষয়: চাপ ও ক্ষেত্রফল')).toEqual({ reply: 'ভালো প্রশ্ন! চলো দেখি।', topic: 'চাপ ও ক্ষেত্রফল' });
    expect(splitTopic('শুধু উত্তর')).toEqual({ reply: 'শুধু উত্তর', topic: '' });
  });
});

describe('catalog and content', () => {
  it('lists all 55 study chapters (17 + 24 + 14)', () => {
    expect(SUBJECTS.map((s) => s.chapters.length)).toEqual([17, 24, 14]);
    for (const s of SUBJECTS) expect(new Set(s.chapters.map((c) => c.id)).size).toBe(s.chapters.length);
  });

  it('loads the pilot chapter with globally unique lesson ids', () => {
    const chapter = getChapterContent('science', '1-1');
    expect(chapter?.lessons.length).toBe(6);
    expect(allLessonIds()[0]).toBe('sci-1-1-l1');
    expect(getLessonRef('sci-1-1-l4')?.chapter.titleBn).toBe('বল ও চাপ');
  });
});

describe('voice tutor', () => {
  const frame = (level: number) => new Float32Array(FRAME).fill(level);

  it('finds a spoken turn after a pause, and drops a short click', () => {
    const vad = new Vad();
    for (let i = 0; i < 50; i++) expect(vad.push(frame(0.001))).toBeNull();
    const events = [];
    for (let i = 0; i < 40; i++) events.push(vad.push(frame(0.2)));
    for (let i = 0; i < 50; i++) events.push(vad.push(frame(0.001)));
    const kinds = events.filter(Boolean).map((e) => e!.type);
    expect(kinds).toEqual(['start', 'end']);

    for (let i = 0; i < 5; i++) vad.push(frame(0.2));
    const after = [];
    for (let i = 0; i < 50; i++) after.push(vad.push(frame(0.001)));
    expect(after.filter(Boolean).map((e) => e!.type)).toEqual(['drop']);
  });

  it('ignores quieter sound while the tutor is speaking', () => {
    const vad = new Vad();
    vad.strict = true;
    for (let i = 0; i < 20; i++) expect(vad.push(frame(0.02))).toBeNull();
  });

  it('writes a 16 kHz mono WAV', async () => {
    const wav = toWav(new Float32Array(1600));
    expect(wav.size).toBe(44 + 3200);
    expect(new TextDecoder().decode(new Uint8Array(await wav.arrayBuffer()).slice(0, 4))).toBe('RIFF');
  });

  it('reads English sentences in the English voice and Bengali in the Bengali voice', () => {
    const pieces = mixedPieces('এই লাইনটার মানে হলো: The boy ran home quickly. এখানে quickly মানে তাড়াতাড়ি।');
    expect(pieces.map((p) => p.lang)).toEqual(['bn-IN', 'en-IN', 'bn-IN']);
    expect(pieces[1].text).toContain('The boy ran home quickly');
    expect(pieces[2].text).toContain('quickly');
  });

  it('gives the tutor the open page, the lesson plan and earlier lessons', () => {
    const id = allLessonIds().find((l) => l.startsWith('sci-'))!.replace(/-l1$/, '-l2');
    const ref = getLessonRef(id)!;
    const block = contextBlock({ subjectId: 'science', lessonId: id, subjectTitle: 'বিজ্ঞান', chapterTitle: 'x', lessonTitle: ref.lesson.titleBn, card: ref.lesson.cards[0] });
    expect(block).toContain('এই পাতাটা এখন খোলা');
    expect(block).toContain(ref.content.lessons[0].titleBn);
  });

  it('gives the tutor a graded question with his answer, the examiner\'s words and its pages', () => {
    const id = allLessonIds().find((l) => l.startsWith('sci-'))!;
    const ref = getLessonRef(id)!;
    const q = ref.lesson.assignment.questions[0];
    const result = { pass: false, readBn: 'পড়া লেখা', mistakesBn: ['কারণটা বলা হয়নি'], feedbackBn: 'আবার দেখো', gradedAt: '2026-01-01', sentPhotos: 2 };
    const block = contextBlock({ subjectId: 'science', lessonId: id, subjectTitle: 'বিজ্ঞান', chapterTitle: 'x', lessonTitle: ref.lesson.titleBn, question: { q, n: 1, answerText: 'আমার উত্তর', result } });
    expect(block).toContain('আমার উত্তর');
    expect(block).toContain('ভুল 1: কারণটা বলা হয়নি');
    expect(block).toContain('পড়া লেখা');
    expect(block).toContain('2টা ছবি');
    expect(block).toContain(ref.lesson.cards.find((c) => c.id === q.covers[0])!.title);
    expect(block).not.toContain('এই পাতাটা এখন খোলা');
    expect(doubtPlace(q.id)).toContain('প্রশ্ন ১');
    expect(doubtPlace(ref.lesson.cards[0].id)).toBe(ref.lesson.cards[0].title);
  });
});

describe('the question helper', () => {
  it('sees the question and its page names, never his answer, a result or the pages\' text', () => {
    const id = allLessonIds().find((l) => l.startsWith('sci-'))!;
    const ref = getLessonRef(id)!;
    const q = ref.lesson.assignment.questions[0];
    const page = ref.lesson.cards.find((c) => c.id === q.covers[0])!;
    const ctx = { subjectId: 'science', lessonId: id, subjectTitle: 'বিজ্ঞান', chapterTitle: 'x', lessonTitle: ref.lesson.titleBn, question: { q, n: 1, answerText: 'আমার গোপন উত্তর', help: true } };
    const block = contextBlock(ctx);
    expect(block).toContain('এখনও জমা দেয়নি');
    expect(block).toContain(page.title);
    expect(block).not.toContain('আমার গোপন উত্তর');
    expect(block).not.toContain('পরীক্ষক (AI) দেখে');
    if (page.kind === 'explain') expect(block).not.toContain(page.bodyBn.slice(0, 40));
    expect(tutorMode(ctx)).toBe('question');
    expect(tutorMode({ ...ctx, question: { ...ctx.question, help: false } })).toBe('lesson');
  });

  it('splits a question into lines he can point at', () => {
    expect(questionLines('বল কী? একটা উদাহরণ দাও।\nকারণ লেখো।')).toEqual(['বল কী?', 'একটা উদাহরণ দাও।', 'কারণ লেখো।']);
  });
});

describe('answers on paper', () => {
  it('needs a photo for paper and drawing questions, not for the others', () => {
    expect(hasAnswer({ answerOn: 'draw', answerText: 'আমি এঁকেছি', images: [] })).toBe(false);
    expect(hasAnswer({ answerOn: 'paper', answerText: '', images: ['data:image/jpeg;base64,AAA'] })).toBe(true);
    expect(hasAnswer({ answerOn: 'any', answerText: 'উত্তর', images: [] })).toBe(true);
  });

  it('every lesson asks for a drawing and at least two answers on paper', () => {
    for (const id of allLessonIds()) {
      const on = getLessonRef(id)!.lesson.assignment.questions.map((q) => q.answerOn);
      expect(on).toContain('draw');
      expect(on.filter((a) => a !== 'any').length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('examiner review', () => {
  it('treats an unusable photo as not passed, and keeps what it read', () => {
    const [r] = parseGraderReply(
      JSON.stringify({ results: [{ id: 'a-q1', pass: true, photoIssueBn: 'ছবিটা ঝাপসা। আবার তোলো।', readBn: 'পড়া গেল না', mistakesBn: [], feedbackBn: '' }] }),
      ['a-q1'],
    );
    expect(r.pass).toBe(false);
    expect(r.readBn).toBe('পড়া গেল না');
  });
});
