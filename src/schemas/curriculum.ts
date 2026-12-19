import { z } from 'zod';

export const SubjectIdSchema = z.enum(['science', 'math', 'english']);
export type SubjectId = z.infer<typeof SubjectIdSchema>;

const text = z.string().trim().min(1);
const page = z.number().int().positive();

export const BilingualSchema = z.object({
  /** pronBn: how the English line sounds, written in Bengali letters (required for the English subject). */
  lines: z.array(z.object({ en: text, pronBn: text.optional(), bn: text })).min(1),
  /** meaningEn: the book's own "Word nest" meaning, when it gives one. */
  vocab: z.array(z.object({ word: text, meaningBn: text, pronunciationBn: text, meaningEn: text.optional() })).default([]),
});

const visualId = z.string().regex(/^[a-z0-9-]+$/);

const cardBase = {
  id: z.string().regex(/^[a-z0-9-]+-c\d+$/, 'page id must look like <lessonId>-c<n>'),
  title: text,
  bookPage: page.optional(),
  ttsText: text.optional(),
  visual: visualId.optional(),
};

export const ExplainCardSchema = z.object({
  ...cardBase,
  kind: z.literal('explain'),
  bodyBn: text,
  realLifeBn: text.optional(),
  keyIdeaBn: text.optional(),
  bilingual: BilingualSchema.optional(),
});

export const WorkedCardSchema = z.object({
  ...cardBase,
  kind: z.literal('worked'),
  problemBn: text,
  steps: z.array(z.object({ labelBn: text, mathLatex: text.optional(), explanationBn: text })).min(1).max(8),
  finalAnswerBn: text,
});

export const CardSchema = z.discriminatedUnion('kind', [ExplainCardSchema, WorkedCardSchema]);

export const MarksSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(5)]);

export const AssignmentQuestionSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+-q\d+$/, 'question id must look like <lessonId>-q<n>'),
  promptBn: text,
  marks: MarksSchema,
  bookPage: page,
  /** any: type, speak or photo · paper: written in the exercise book, photo required · draw: a drawing on paper, photo required. */
  answerOn: z.enum(['any', 'paper', 'draw']).default('any'),
  /** core: state/explain a main idea of the lesson in his own words · apply: use it in a real situation ·
   *  calc: a calculation with working · creative: his own idea (design a test, invent an example, what-if). */
  kind: z.enum(['core', 'apply', 'calc', 'creative']),
  /** The lesson pages whose ideas this question tests (ids like sci-1-1-l1-c3). */
  covers: z.array(z.string().regex(/-c\d+$/, 'covers must list page ids like <lessonId>-c<n>')).min(1),
  modelAnswerBn: text,
  keyPointsBn: z.array(text).min(1).max(6),
});

export const LessonSchema = z.object({
  id: z.string().regex(/^(sci|math|eng)-[a-z0-9-]+-l\d+$/, 'lesson id must look like sci-1-1-l1'),
  titleBn: text,
  titleEn: text,
  bookPages: z.tuple([page, page]).refine(([a, b]) => a <= b, 'bookPages must be [start, end]'),
  estimatedMinutes: z.number().int().min(1).max(20),
  cards: z.array(CardSchema).min(3).max(16),
  assignment: z.object({ questions: z.array(AssignmentQuestionSchema).min(2).max(6) }),
});

export const GlossaryTermSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  termBn: text,
  termEn: text.optional(),
  meaningBn: text,
});

export const ChapterContentSchema = z
  .object({
    subjectId: SubjectIdSchema,
    chapterId: z.string().regex(/^[a-z0-9-]+$/),
    glossary: z.array(GlossaryTermSchema).default([]),
    lessons: z.array(LessonSchema).min(1),
  })
  .superRefine((chapter, ctx) => {
    const seen = new Set<string>();
    chapter.lessons.forEach((lesson, li) => {
      lesson.cards.forEach((card, ci) => {
        if (!card.id.startsWith(`${lesson.id}-`)) {
          ctx.addIssue({ code: 'custom', path: ['lessons', li, 'cards', ci, 'id'], message: `card id must start with ${lesson.id}-` });
        }
        if (seen.has(card.id)) ctx.addIssue({ code: 'custom', path: ['lessons', li, 'cards', ci, 'id'], message: `duplicate card id ${card.id}` });
        seen.add(card.id);
      });
      lesson.assignment.questions.forEach((q, qi) => {
        if (q.id !== `${lesson.id}-q${qi + 1}`) {
          ctx.addIssue({ code: 'custom', path: ['lessons', li, 'assignment', 'questions', qi, 'id'], message: `question ${qi + 1} must have id ${lesson.id}-q${qi + 1}` });
        }
      });
    });
  });

export type Bilingual = z.infer<typeof BilingualSchema>;
export type ExplainCard = z.infer<typeof ExplainCardSchema>;
export type WorkedCard = z.infer<typeof WorkedCardSchema>;
export type AssignmentQuestion = z.infer<typeof AssignmentQuestionSchema>;
export type Card = z.infer<typeof CardSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>;
export type ChapterContent = z.infer<typeof ChapterContentSchema>;
