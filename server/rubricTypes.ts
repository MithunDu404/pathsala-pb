export interface RubricQuestion {
  id: string;
  promptBn: string;
  marks: number;
  answerOn: 'any' | 'paper' | 'draw';
  kind: 'core' | 'apply' | 'calc' | 'creative';
  modelAnswerBn: string;
  keyPointsBn: string[];
}

export interface Rubrics {
  subjects: Record<string, string>;
  chapters: Record<string, { titleBn: string; lessonIds: string[] }>;
  lessons: Record<string, { subjectId: string; chapterId: string; titleBn: string; questions: RubricQuestion[] }>;
}
