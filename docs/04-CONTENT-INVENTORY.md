# 04 — Content Inventory (WBBSE Class VIII Books)

This document records the verified structure of all 3 textbooks in `actual-books/`, inspected with `py -3.12` and PyMuPDF (`fitz`).

---

## 1. Summary & PDF Technical Notes

| Subject | File in `actual-books/` | PDF Pages | Bookmarks | Text Layer | Units / Chapters | Avg Length |
|---|---|---:|---:|---|---|---|
| **ইংরেজি (English)** | `Blossome Class VIII.pdf` | 136 | 0 | **Scanned image** (0 text chars) | 14 (Revision + Lessons 1–13) | ~8.8 pp/lesson |
| **গণিত (Mathematics)** | `Ganitprabha Class VIII.pdf` | 256 | 0 | **Scanned image** (0 text chars) | 24 content + Ch 25 Answers | ~9.5 pp/chapter |
| **পরিবেশ ও বিজ্ঞান (Science)** | `Poribesh O Bigyan Class VIII.pdf` | 312 | 0 | **Scanned image** (0 text chars) | 11 main (17 teaching units) | ~17.2 pp/unit |

> **Page Offset Rule:** Across all 3 PDFs, **Book Page `1` = PDF Page `11`** (`PDF page = Book page + 10`).
>
> **Authoring Workflow for Scanned Books:** Because the PDFs have 0 selectable text characters, authoring any chapter starts by rendering that chapter's PDF pages to PNGs via `py -3.12` + PyMuPDF, reading them visually (including diagrams, tables, `কষে দেখি` sums, and `Activity` exercises), and then writing the structured `lessons.yaml` + compressing the same pages to `public/book-pages/` WebPs.

---

## 2. পরিবেশ ও বিজ্ঞান (Poribesh O Bigyan — Science & Environment)

- **File:** `actual-books/Poribesh O Bigyan Class VIII.pdf` (312 PDF pages)
- **Recommended Pilot:** Unit `1.1` (`বল ও চাপ`, Book pp. 1–16) in Milestone 0.

| Unit / Ch | Bengali Title | English Topic | Book Pages | Length |
|---|---|---|---:|---:|
| **1** | **ভৌত পরিবেশ** | **Physical Environment** | **1–53** | **53** |
| **1.1** ★ | **বল ও চাপ** | **Force & Pressure (Pilot)** | **1–16** | **16** |
| 1.2 | স্পর্শ ছাড়া ক্রিয়াশীল বল | Non-contact Forces | 17–28 | 12 |
| 1.3 | তাপ | Heat | 29–45 | 17 |
| 1.4 | আলো | Light | 46–53 | 8 |
| **2** | **মৌল, যৌগ ও রাসায়নিক বিক্রিয়া** | **Elements, Compounds & Chemical Reactions** | **54–117** | **64** |
| 2.1 | পদার্থের প্রকৃতি | Nature of Matter | 54–78 | 25 |
| 2.2 | পদার্থের গঠন | Structure of Matter | 79–91 | 13 |
| 2.3 | রাসায়নিক বিক্রিয়া | Chemical Reactions | 92–109 | 18 |
| 2.4 | তড়িতের রাসায়নিক প্রভাব | Chemical Effects of Electricity | 110–117 | 8 |
| 3 | কয়েকটি গ্যাসের পরিচিতি | Introduction to Some Gases | 118–133 | 16 |
| 4 | কার্বন ও কার্বনঘটিত যৌগ | Carbon & Carbon Compounds | 134–159 | 26 |
| 5 | প্রাকৃতিক ঘটনা ও তার বিশ্লেষণ | Natural Phenomena & Their Analysis | 160–172 | 13 |
| 6 | দেহের গঠন | Structure of the Body | 173–190 | 18 |
| 7 | অণুজীবের জগৎ | World of Microorganisms | 191–201 | 11 |
| 8 | মানুষের খাদ্য ও খাদ্য উৎপাদন | Human Food & Food Production | 202–227 | 26 |
| 9 | অন্তঃক্ষরা তন্ত্র ও বয়ঃসন্ধি | Endocrine System & Adolescence | 228–242 | 15 |
| 10 | পরিবেশের সংকট ও সংরক্ষণ | Environmental Crisis & Conservation | 243–279 | 37 |
| 11 | আমাদের চারপাশের পরিবেশ ও উদ্ভিদজগৎ | Our Surrounding Environment & Plant Kingdom | 280–293 | 14 |
| — | পাঠ্যসূচি ও নমুনা প্রশ্ন | Syllabus & Sample Questions | 294–301 | 8 |
| — | শিখন পরামর্শ | Learning Tips | 302 | 1 |

---

## 3. গণিতপ্রভা (Ganitprabha — Mathematics)

- **File:** `actual-books/Ganitprabha Class VIII.pdf` (256 PDF pages)

| Ch | Bengali Title | English Topic | Start Book Page | Length |
|---:|---|---|---:|---:|
| 1 | পূর্বপাঠের পুনরালোচনা | Revision of Previous Lessons | 1 | 20 |
| 2 | পাই চিত্র | Pie Chart | 21 | 10 |
| 3 | মূলদ সংখ্যার ধারণা | Concept of Rational Numbers | 31 | 11 |
| 4 | বীজগাণিতিক সংখ্যামালার গুণ ও ভাগ | Multiplication & Division of Algebraic Expressions | 42 | 8 |
| 5 | ঘনফল নির্ণয় | Finding Cube | 50 | 15 |
| 6 | পূরক কোণ, সম্পূরক কোণ ও সন্নিহিত কোণ | Complementary, Supplementary & Adjacent Angles | 65 | 7 |
| 7 | বিপ্রতীপ কোণের ধারণা | Vertically Opposite Angles | 72 | 7 |
| 8 | সমান্তরাল সরলরেখা ও ছেদকের ধর্ম | Parallel Lines & Transversal | 79 | 12 |
| 9 | ত্রিভুজের দুটি বাহু ও তাদের বিপরীত কোণের সম্পর্ক | Sides & Opposite Angles of a Triangle | 91 | 7 |
| 10 | ত্রৈরাশিক | Rule of Three | 98 | 7 |
| 11 | শতকরা | Percentage | 105 | 8 |
| 12 | মিশ্রণ | Mixture | 113 | 7 |
| 13 | বীজগাণিতিক সংখ্যামালার উৎপাদকে বিশ্লেষণ | Factorisation of Algebraic Expressions | 120 | 12 |
| 14 | বীজগাণিতিক সংখ্যামালার গ.সা.গু. ও ল.সা.গু. | HCF & LCM of Algebraic Expressions | 132 | 5 |
| 15 | বীজগাণিতিক সংখ্যামালার সরলীকরণ | Simplification of Algebraic Expressions | 137 | 6 |
| 16 | ত্রিভুজের কোণ ও বাহুর মধ্যে সম্পর্কের যাচাই | Verification of Angle-Side Relations in Triangle | 143 | 16 |
| 17 | সময় ও কার্য | Time & Work | 159 | 13 |
| 18 | লেখচিত্র | Graphs | 172 | 11 |
| 19 | সমীকরণ গঠন ও সমাধান | Formation & Solution of Equations | 183 | 10 |
| 20 | জ্যামিতিক প্রমাণ | Geometric Proof | 193 | 15 |
| 21 | ত্রিভুজ অঙ্কন | Construction of Triangles | 208 | 6 |
| 22 | সমান্তরাল সরলরেখা অঙ্কন | Construction of Parallel Lines | 214 | 6 |
| 23 | প্রদত্ত সরলরেখাংশকে সমান তিনটি, পাঁচটি ভাগে বিভক্ত করা | Dividing Line Segment into 3 or 5 Equal Parts | 220 | 4 |
| 24 | মজার অঙ্ক | Fun Math | 224 | 5 |
| 25 | মিলিয়ে দেখি | Answers / Let's Match | 229 | ~18 |

---

## 4. Blossoms (English)

- **File:** `actual-books/Blossome Class VIII.pdf` (136 PDF pages)

| # | Lesson Title | Author / Note | Book Pages | Length |
|---:|---|---|---:|---:|
| 0 | Revision Lesson | — | 1–5 | 5 |
| 1 | The Wind Cap | Jane Yolen | 6–15 | 10 |
| 2 | Clouds | Intizar Hussain | 16–24 | 9 |
| 3 | An April Day | Henry Wadsworth Longfellow | 25–30 | 6 |
| 4 | The Great Escape | Sugata Bose | 31–39 | 9 |
| 5 | Princess September | W. Somerset Maugham | 40–52 | 13 |
| 6 | The Sea | James Reeves | 53–59 | 7 |
| 7 | A King's Tale | (a popular British legend) | 60–69 | 10 |
| 8 | The Happy Prince | Oscar Wilde | 70–83 | 14 |
| 9 | Summer Friends | Mary Lamb | 84–88 | 5 |
| 10 | Tales of Childhood | Roald Dahl | 89–98 | 10 |
| 11 | Midnight Express | Alfred Noyes | 99–109 | 11 |
| 12 | Someone | Walter-de-la Mark | 110–114 | 5 |
| 13 | The Man who planted Trees | Jean Giono | 115–123 | 9 |
| — | Teachers' Guidelines | — | 124–126 | 3 |

---

## 5. Chapter Grouping Note (WBBSE 3 Summative Exams)

In `SubjectPage.tsx`, chapters are listed in textbook order and tagged with their WBBSE Summative term badge (`১ম পর্যায়` / `২য় পর্যায়` / `৩য় পর্যায়`) using the syllabus table in `পরিবেশ ও বিজ্ঞান` (pp. 294–301) and standard WBBSE Class 8 term splits so the student can filter or see which chapters belong to his upcoming school exam.
