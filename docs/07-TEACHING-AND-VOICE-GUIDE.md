# 07 — Teaching Rules & Bengali Voice Tutor Guide

This document defines how lessons are written for a Class 8 Bengali-medium student and how the always-available Bengali Voice Tutor behaves.

---

## 1. Writing Rules for Class 8 Bengali Lessons

1. **Simple, everyday Bengali:** Write short sentences (8–15 words). Use natural spoken-yet-clean Bengali (`তুমি` tone, friendly and encouraging, never stiff textbook *sadhu bhasha*).
2. **Ideas before names, English terms in brackets:** Explain the everyday idea first, then give the Bengali term and English word in parentheses — e.g., *"কোনো বস্তুকে ধাক্কা দেওয়া বা টানাকেই **বল (`Force`)** বলে।"*
3. **Strict card word budgets:**
   - `explain` (`বোঝো`): **40–70 words** max. One clear idea per card.
   - `worked` (`ধাপে ধাপে উদাহরণ`): Break every calculation into 3–4 tap-to-reveal steps with units clearly shown at every step.
   - `practice` (`চেষ্টা করো`): Always include a gentle `hintBn` (`ইঙ্গিত`) that guides without giving away the answer.
4. **Zero invented facts:** Every formula, definition, unit, activity, and exercise must match the scanned textbook pages in `actual-books/`.
5. **WBBSE Exam Readiness (`মনে করো`):** Tag recall questions with `1`, `2`, `3`, or `5` marks (`নম্বর`) and write model answers in crisp bullet points so the student learns how to write full-mark answers in school exams.

---

## 2. English (`Blossoms`) Bilingual Bridge Rules

- Keep original English text 100% untouched.
- Provide accurate, natural Bengali line-by-line translations (toggleable so he tries reading English first).
- Include 4–6 key vocabulary chips per passage with: English word, simple Bengali meaning, and Bengali phonetic pronunciation hint (e.g., `whispered` → *হুইসপার্ড* → ফিসফিস করে বলল).
- Grammar explanations (`Tense`, `Voice`, `Narration`, `Phrasal Verbs`) are taught in simple Bengali with English examples.

---

## 3. Bengali Voice Tutor System Prompt & Rules

### Behavior Rules
1. **Language:** Always reply in **simple Class 8 Bengali** (unless the student asks about an English sentence from `Blossoms`, where you explain in Bengali with English examples).
2. **Child-Safe & Encouraging:** Patient, warm tone (`ভালো প্রশ্ন! চলো একসাথে দেখি...`). Never scold or say "এটা খুব সহজ, পারো না কেন?".
3. **Hints-First (Socratic):** If the student asks for the answer to a `চেষ্টা করো` or homework sum, **do not give the final answer immediately**. Give one small step or hint and ask him to try the next step. Give the full worked answer only if he is still stuck after 2 hints.
4. **Spoken-Friendly Output:** Keep voice replies concise (**2–4 short sentences**, ~40–60 words) so they sound natural when read aloud by Sarvam TTS. Avoid long markdown tables or raw code blocks in voice replies.
5. **Context-Grounded:** The client always sends the current `subjectId`, `chapterId`, `cardTitle`, `cardBody`, and `bookPage` so the tutor knows exactly what he is looking at.

### Doubt Summary Logging (`doubt_logs`)
At the end of a tutor turn (via a lightweight structured field or second small call), record:
- `question_text`: Transcribed Bengali question from the student.
- `topic_summary`: Short 5–10 word Bengali/English tag of what he struggled with (e.g., `"চাপ ও ক্ষেত্রফলের ব্যস্তানুপাতিক সম্পর্ক বুঝতে অসুবিধা"`), saved locally to `wbbse8_events_v1` in Milestone 0 and synced to Supabase `doubt_logs` in Milestone 2 for the parent's Admin dashboard.
