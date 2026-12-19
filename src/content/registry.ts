import type { ChapterContent, GlossaryTerm, Lesson, SubjectId } from '../schemas/curriculum';
import { SUBJECTS, type ChapterMeta, type SubjectMeta } from './catalog';
import { toBnDigits } from '../lib/bn';

const files = import.meta.glob<{ default: ChapterContent }>('./*/*/lessons.yaml', { eager: true });

const CHAPTERS = new Map<string, ChapterContent>();
for (const [path, mod] of Object.entries(files)) {
  const chapter = mod.default;
  const [, subjectDir, chapterDir] = path.split('/');
  if (subjectDir !== chapter.subjectId || chapterDir !== chapter.chapterId) {
    throw new Error(`${path} says ${chapter.subjectId}/${chapter.chapterId}; the folder must match.`);
  }
  CHAPTERS.set(`${chapter.subjectId}/${chapter.chapterId}`, chapter);
}

export interface LessonRef {
  lesson: Lesson;
  subject: SubjectMeta;
  chapter: ChapterMeta;
  content: ChapterContent;
  index: number;
}

const LESSONS = new Map<string, LessonRef>();
const ORDER: string[] = [];
for (const subject of SUBJECTS) {
  for (const chapter of subject.chapters) {
    const content = CHAPTERS.get(`${subject.id}/${chapter.id}`);
    if (!content) continue;
    content.lessons.forEach((lesson, index) => {
      const prefix = `${subject.lessonPrefix}-${chapter.id}-l`;
      if (!lesson.id.startsWith(prefix)) throw new Error(`Lesson ${lesson.id} must start with ${prefix}`);
      if (LESSONS.has(lesson.id)) throw new Error(`Duplicate lesson id ${lesson.id}`);
      LESSONS.set(lesson.id, { lesson, subject, chapter, content, index });
      ORDER.push(lesson.id);
    });
  }
}

export function getChapterContent(subjectId: SubjectId | string, chapterId: string): ChapterContent | undefined {
  return CHAPTERS.get(`${subjectId}/${chapterId}`);
}

export function isChapterLive(subjectId: string, chapterId: string): boolean {
  return CHAPTERS.has(`${subjectId}/${chapterId}`);
}

export function getLessonRef(lessonId: string | undefined): LessonRef | undefined {
  return lessonId ? LESSONS.get(lessonId) : undefined;
}

export function allLessonIds(): readonly string[] {
  return ORDER;
}

export function lessonIdsOf(subjectId: string, chapterId?: string): string[] {
  return ORDER.filter((id) => {
    const ref = LESSONS.get(id)!;
    return ref.subject.id === subjectId && (chapterId === undefined || ref.chapter.id === chapterId);
  });
}

export function findCard(cardId: string) {
  for (const ref of LESSONS.values()) {
    const card = ref.lesson.cards.find((c) => c.id === cardId);
    if (card) return { card, ref };
  }
  return undefined;
}

/** Where a doubt was asked: a page title, or the assignment question it was about. */
export function doubtPlace(id: string): string | undefined {
  const found = findCard(id);
  if (found) return found.card.title;
  const ref = LESSONS.get(id.replace(/-q\d+$/, ''));
  const n = ref ? ref.lesson.assignment.questions.findIndex((q) => q.id === id) : -1;
  return ref && n >= 0 ? `${ref.lesson.titleBn} · পাঠের কাজ, প্রশ্ন ${toBnDigits(n + 1)}` : undefined;
}

export function glossaryTerm(id: string): GlossaryTerm | undefined {
  for (const chapter of CHAPTERS.values()) {
    const term = chapter.glossary.find((t) => t.id === id);
    if (term) return term;
  }
  return undefined;
}
