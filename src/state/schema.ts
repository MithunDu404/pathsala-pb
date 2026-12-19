import { z } from 'zod';

export const RecallGradeSchema = z.enum(['missed', 'shaky', 'solid']);
export type RecallGrade = z.infer<typeof RecallGradeSchema>;

export const SrsRecordSchema = z.object({
  dueDate: z.string(),
  intervalDays: z.number(),
  easeFactor: z.number(),
  repetitions: z.number().int(),
  lastGrade: RecallGradeSchema,
  updatedAt: z.string().optional(),
});
export type SrsRecord = z.infer<typeof SrsRecordSchema>;

export const AssignmentSchema = z.object({
  id: z.string(),
  subjectId: z.string(),
  chapterId: z.string(),
  lessonId: z.string().optional(),
  noteBn: z.string().optional(),
  dueDate: z.string().optional(),
  status: z.enum(['pending', 'completed']),
  createdAt: z.string(),
  completedAt: z.string().optional(),
});
export type Assignment = z.infer<typeof AssignmentSchema>;

export const QuestionResultSchema = z.object({
  pass: z.boolean(),
  photoIssueBn: z.string().optional(),
  readBn: z.string().optional(),
  goodBn: z.string().optional(),
  mistakesBn: z.array(z.string()),
  feedbackBn: z.string(),
  gradedAt: z.string(),
  /** What he sent for this grading, so he can compare it with the examiner's words. */
  sentText: z.string().optional(),
  sentPhotos: z.number().int().min(0).optional(),
});
export type QuestionResult = z.infer<typeof QuestionResultSchema>;

export const LessonWorkSchema = z.object({
  attempts: z.number().int().min(0),
  passedAt: z.string().optional(),
  answers: z.record(z.string(), z.string()),
  results: z.record(z.string(), QuestionResultSchema),
});
export type LessonWork = z.infer<typeof LessonWorkSchema>;

export const VOICE_SPEEDS = [0.8, 1, 1.2] as const;

export const StudyStateSchema = z.object({
  version: z.literal(1),
  updatedAt: z.string(),
  lastVisited: z.object({ lessonId: z.string(), cardIndex: z.number().int().min(0) }).optional(),
  completedLessons: z.record(z.string(), z.object({ completedAt: z.string(), stars: z.number().int().min(1).max(3) })),
  viewedCards: z.record(z.string(), z.literal(true)),
  lessonWork: z.record(z.string(), LessonWorkSchema).default({}),
  bookmarks: z.array(z.string()),
  notes: z.record(z.string(), z.object({ text: z.string(), updatedAt: z.string() })),
  streak: z.object({
    currentDays: z.number().int(),
    longestDays: z.number().int(),
    lastActiveDate: z.string(),
    activeDates: z.array(z.string()),
  }),
  assignments: z.array(AssignmentSchema),
  preferences: z.object({ voiceSpeed: z.union([z.literal(0.8), z.literal(1), z.literal(1.2)]) }),
});
export type StudyState = z.infer<typeof StudyStateSchema>;

export const StudySessionEventSchema = z.object({
  type: z.literal('study_session'),
  id: z.string(),
  subjectId: z.string(),
  chapterId: z.string(),
  lessonId: z.string(),
  startedAt: z.string(),
  durationSec: z.number().int().min(0).max(14400),
  completed: z.boolean(),
});

/** Milestone 0 practice answers; no longer written, still read so early saves stay loadable. */
export const QuizAttemptEventSchema = z.object({
  type: z.literal('quiz_attempt'),
  id: z.string(),
  cardId: z.string(),
  subjectId: z.string(),
  chapterId: z.string(),
  isCorrect: z.boolean(),
  attemptNumber: z.number().int().min(1),
  userAnswer: z.string(),
  createdAt: z.string(),
});

export const AssignmentSubmissionEventSchema = z.object({
  type: z.literal('assignment_submission'),
  id: z.string(),
  subjectId: z.string(),
  chapterId: z.string(),
  lessonId: z.string(),
  attemptNumber: z.number().int().min(1),
  passed: z.boolean(),
  results: z.array(z.object({ questionId: z.string(), pass: z.boolean(), answerText: z.string(), photos: z.number().int().min(0) })),
  createdAt: z.string(),
});

export const DoubtLogEventSchema = z.object({
  type: z.literal('doubt_log'),
  id: z.string(),
  subjectId: z.string(),
  chapterId: z.string(),
  cardId: z.string(),
  questionText: z.string(),
  topicSummary: z.string(),
  createdAt: z.string(),
});

export const StudyEventSchema = z.discriminatedUnion('type', [StudySessionEventSchema, QuizAttemptEventSchema, AssignmentSubmissionEventSchema, DoubtLogEventSchema]);
export type StudyEvent = z.infer<typeof StudyEventSchema>;
export type StudySessionEvent = z.infer<typeof StudySessionEventSchema>;
export type AssignmentSubmissionEvent = z.infer<typeof AssignmentSubmissionEventSchema>;
export type DoubtLogEvent = z.infer<typeof DoubtLogEventSchema>;

export const BackupSchema = z.object({
  app: z.literal('pathshala-8'),
  exportedAt: z.string(),
  state: StudyStateSchema,
  events: z.array(StudyEventSchema),
});
export type Backup = z.infer<typeof BackupSchema>;
