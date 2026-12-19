import type { SubjectId } from '../schemas/curriculum';

export type Term = 1 | 2 | 3;

export interface ChapterMeta {
  id: string;
  numberBn: string;
  titleBn: string;
  titleEn: string;
  bookPages: [number, number];
  term?: Term;
  author?: string;
}

export interface SubjectMeta {
  id: SubjectId;
  lessonPrefix: 'sci' | 'math' | 'eng';
  titleBn: string;
  bookTitle: string;
  icon: string;
  chapters: ChapterMeta[];
}

function ch(id: string, numberBn: string, titleBn: string, titleEn: string, start: number, end: number, extra: Partial<ChapterMeta> = {}): ChapterMeta {
  return { id, numberBn, titleBn, titleEn, bookPages: [start, end], ...extra };
}

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'science',
    lessonPrefix: 'sci',
    titleBn: 'পরিবেশ ও বিজ্ঞান',
    bookTitle: 'পরিবেশ ও বিজ্ঞান',
    icon: '🧪',
    chapters: [
      ch('1-1', '১.১', 'বল ও চাপ', 'Force & Pressure', 1, 16, { term: 1 }),
      ch('1-2', '১.২', 'স্পর্শ ছাড়া ক্রিয়াশীল বল', 'Non-contact Forces', 17, 28, { term: 1 }),
      ch('1-3', '১.৩', 'তাপ', 'Heat', 29, 45, { term: 2 }),
      ch('1-4', '১.৪', 'আলো', 'Light', 46, 53, { term: 3 }),
      ch('2-1', '২.১', 'পদার্থের প্রকৃতি', 'Nature of Matter', 54, 78, { term: 1 }),
      ch('2-2', '২.২', 'পদার্থের গঠন', 'Structure of Matter', 79, 91, { term: 1 }),
      ch('2-3', '২.৩', 'রাসায়নিক বিক্রিয়া', 'Chemical Reactions', 92, 109, { term: 2 }),
      ch('2-4', '২.৪', 'তড়িতের রাসায়নিক প্রভাব', 'Chemical Effects of Electricity', 110, 117, { term: 2 }),
      ch('3', '৩', 'কয়েকটি গ্যাসের পরিচিতি', 'Introduction to Some Gases', 118, 133, { term: 3 }),
      ch('4', '৪', 'কার্বন ও কার্বনঘটিত যৌগ', 'Carbon & Carbon Compounds', 134, 159, { term: 3 }),
      ch('5', '৫', 'প্রাকৃতিক ঘটনা ও তার বিশ্লেষণ', 'Natural Phenomena & Their Analysis', 160, 172, { term: 2 }),
      ch('6', '৬', 'দেহের গঠন', 'Structure of the Body', 173, 190, { term: 1 }),
      ch('7', '৭', 'অণুজীবের জগৎ', 'World of Microorganisms', 191, 201, { term: 3 }),
      ch('8', '৮', 'মানুষের খাদ্য ও খাদ্য উৎপাদন', 'Human Food & Food Production', 202, 227, { term: 2 }),
      ch('9', '৯', 'অন্তঃক্ষরা তন্ত্র ও বয়ঃসন্ধি', 'Endocrine System & Adolescence', 228, 242, { term: 3 }),
      ch('10', '১০', 'পরিবেশের সংকট ও সংরক্ষণ', 'Environmental Crisis & Conservation', 243, 279, { term: 3 }),
      ch('11', '১১', 'আমাদের চারপাশের পরিবেশ ও উদ্ভিদজগৎ', 'Our Surrounding Environment & Plant Kingdom', 280, 293, { term: 3 }),
    ],
  },
  {
    id: 'math',
    lessonPrefix: 'math',
    titleBn: 'গণিত',
    bookTitle: 'গণিতপ্রভা',
    icon: '📐',
    chapters: [
      ch('1', '১', 'পূর্বপাঠের পুনরালোচনা', 'Revision of Previous Lessons', 1, 20),
      ch('2', '২', 'পাই চিত্র', 'Pie Chart', 21, 30),
      ch('3', '৩', 'মূলদ সংখ্যার ধারণা', 'Concept of Rational Numbers', 31, 41),
      ch('4', '৪', 'বীজগাণিতিক সংখ্যামালার গুণ ও ভাগ', 'Multiplication & Division of Algebraic Expressions', 42, 49),
      ch('5', '৫', 'ঘনফল নির্ণয়', 'Finding Cube', 50, 64),
      ch('6', '৬', 'পূরক কোণ, সম্পূরক কোণ ও সন্নিহিত কোণ', 'Complementary, Supplementary & Adjacent Angles', 65, 71),
      ch('7', '৭', 'বিপ্রতীপ কোণের ধারণা', 'Vertically Opposite Angles', 72, 78),
      ch('8', '৮', 'সমান্তরাল সরলরেখা ও ছেদকের ধর্ম', 'Parallel Lines & Transversal', 79, 90),
      ch('9', '৯', 'ত্রিভুজের দুটি বাহু ও তাদের বিপরীত কোণের সম্পর্ক', 'Sides & Opposite Angles of a Triangle', 91, 97),
      ch('10', '১০', 'ত্রৈরাশিক', 'Rule of Three', 98, 104),
      ch('11', '১১', 'শতকরা', 'Percentage', 105, 112),
      ch('12', '১২', 'মিশ্রণ', 'Mixture', 113, 119),
      ch('13', '১৩', 'বীজগাণিতিক সংখ্যামালার উৎপাদকে বিশ্লেষণ', 'Factorisation of Algebraic Expressions', 120, 131),
      ch('14', '১৪', 'বীজগাণিতিক সংখ্যামালার গ.সা.গু. ও ল.সা.গু.', 'HCF & LCM of Algebraic Expressions', 132, 136),
      ch('15', '১৫', 'বীজগাণিতিক সংখ্যামালার সরলীকরণ', 'Simplification of Algebraic Expressions', 137, 142),
      ch('16', '১৬', 'ত্রিভুজের কোণ ও বাহুর মধ্যে সম্পর্কের যাচাই', 'Verification of Angle-Side Relations in Triangle', 143, 158),
      ch('17', '১৭', 'সময় ও কার্য', 'Time & Work', 159, 171),
      ch('18', '১৮', 'লেখচিত্র', 'Graphs', 172, 182),
      ch('19', '১৯', 'সমীকরণ গঠন ও সমাধান', 'Formation & Solution of Equations', 183, 192),
      ch('20', '২০', 'জ্যামিতিক প্রমাণ', 'Geometric Proof', 193, 207),
      ch('21', '২১', 'ত্রিভুজ অঙ্কন', 'Construction of Triangles', 208, 213),
      ch('22', '২২', 'সমান্তরাল সরলরেখা অঙ্কন', 'Construction of Parallel Lines', 214, 219),
      ch('23', '২৩', 'প্রদত্ত সরলরেখাংশকে সমান তিনটি, পাঁচটি ভাগে বিভক্ত করা', 'Dividing a Line Segment into 3 or 5 Equal Parts', 220, 223),
      ch('24', '২৪', 'মজার অঙ্ক', 'Fun Math', 224, 228),
    ],
  },
  {
    id: 'english',
    lessonPrefix: 'eng',
    titleBn: 'ইংরেজি',
    bookTitle: 'Blossoms',
    icon: '📖',
    chapters: [
      ch('0', '০', 'Revision Lesson', 'Revision Lesson', 1, 5),
      ch('1', '১', 'The Wind Cap', 'The Wind Cap', 6, 15, { author: 'Jane Yolen' }),
      ch('2', '২', 'Clouds', 'Clouds', 16, 24, { author: 'Intizar Hussain' }),
      ch('3', '৩', 'An April Day', 'An April Day', 25, 30, { author: 'Henry Wadsworth Longfellow' }),
      ch('4', '৪', 'The Great Escape', 'The Great Escape', 31, 39, { author: 'Sugata Bose' }),
      ch('5', '৫', 'Princess September', 'Princess September', 40, 52, { author: 'W. Somerset Maugham' }),
      ch('6', '৬', 'The Sea', 'The Sea', 53, 59, { author: 'James Reeves' }),
      ch('7', '৭', "A King's Tale", "A King's Tale", 60, 69, { author: 'a popular British legend' }),
      ch('8', '৮', 'The Happy Prince', 'The Happy Prince', 70, 83, { author: 'Oscar Wilde' }),
      ch('9', '৯', 'Summer Friends', 'Summer Friends', 84, 88, { author: 'Mary Lamb' }),
      ch('10', '১০', 'Tales of Childhood', 'Tales of Childhood', 89, 98, { author: 'Roald Dahl' }),
      ch('11', '১১', 'Midnight Express', 'Midnight Express', 99, 109, { author: 'Alfred Noyes' }),
      ch('12', '১২', 'Someone', 'Someone', 110, 114, { author: 'Walter de la Mare' }),
      ch('13', '১৩', 'The Man who planted Trees', 'The Man who planted Trees', 115, 123, { author: 'Jean Giono' }),
    ],
  },
];

export function getSubject(id: string | undefined): SubjectMeta | undefined {
  return SUBJECTS.find((s) => s.id === id);
}

export function getChapter(subjectId: string | undefined, chapterId: string | undefined): ChapterMeta | undefined {
  return getSubject(subjectId)?.chapters.find((c) => c.id === chapterId);
}

export function lessonIdPrefix(subject: SubjectMeta, chapter: ChapterMeta): string {
  return `${subject.lessonPrefix}-${chapter.id}-l`;
}
