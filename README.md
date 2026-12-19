# Pathshala 8 — পাঠশালা ৮

A study app for Class 8 students in West Bengal, India (WBBSE board). It turns the science, maths and English
textbooks into short picture pages in Bengali. After each lesson the student writes answers in a notebook and
photographs them, and an AI examiner checks every answer. The next lesson opens only once every answer passes.
An AI tutor, "Didi", answers doubts by voice or text.

**Live:** https://pathsala-bay.vercel.app

<p>
  <img src="docs/screenshots/home-phone.jpg" width="260" alt="Home screen on a phone: today's lesson and the subjects">
  <img src="docs/screenshots/lesson-phone.jpg" width="260" alt="A lesson page: a drawn figure of a kicked football, then the explanation">
</p>
<img src="docs/screenshots/home-desktop.jpg" width="640" alt="Home screen on a wide screen">

## What it does

- **Lessons as pictures.** Each page has one drawn figure (React SVG, no photos), a short explanation, a real-life
  example and the key idea. Maths has step-by-step worked examples with KaTeX.
- **AI examiner.** Typed answers and notebook photos are graded on the server against a rubric of key points. A reply
  that is not valid JSON or skips a question counts as an error, never a pass.
- **Voice tutor.** Speech to text (Sarvam, Deepgram or Gemini), a streaming chat reply cut into sentences and spoken
  back as it arrives, or a live voice conversation with Gemini Live through one-use tokens.
- **Mentors.** Anyone can sign up as a mentor, add students, watch their work and enter their own AI keys
  (stored encrypted). The admin also manages mentors.
- **Works offline.** Installable PWA; progress is kept on the device and synced when online.
- **Landing page** (`public/welcome/`): plain HTML/CSS/JS with a WebGL2 sky and animated characters, in Bengali and English.

## How it is built

- **Front end:** Vite, React 19, TypeScript, Tailwind CSS 4, Zod. Lessons are YAML files checked by a validator
  (`scripts/validate-content.mjs`) for ids, word limits, maths layout and coverage.
- **Server:** one Vercel function (`api/router.ts` → `server/`). The browser never talks to the database.
- **Data and login:** Neon Postgres and Neon Auth (Better Auth). The server checks a short-lived JWT on every call.
- **AI:** OpenRouter or Google AI Studio for the examiner and tutor; Sarvam for Bengali speech; every call's cost is
  recorded per student.
- **Security:** strict CSP (`script-src 'self'`), model answers removed from the browser bundle, passes written only
  by the server.

More detail: `AGENTS.md` (commands and rules), `docs/` (design, content, teaching, accounts and security),
`db/SETUP.md` (database and login setup).

## Run it

```
npm install
npm run dev        # http://localhost:5173, local mode: no login, no database needed
npm run check      # content check, tests, type check, build
```

Without keys, lessons work but answers cannot be graded. To grade, put `OPENROUTER_API_KEY` in `.env.local`
or type a key in the app's Settings (local mode only). For the full cloud setup with logins, see `db/SETUP.md`.

## Textbook content

The lesson text follows the WBBSE Class 8 textbooks. Typed lines from the English textbook (stories and "Let's learn"
lines) and transcripts of the book pages (`authoring/*/TRANSCRIPT.md`) are the West Bengal Board of Secondary
Education's work, not mine, and are not covered by the licence below. Scans of the book pages and pictures from the
book are not included in this repository.

## Licence

The code is under the MIT licence (`LICENSE`). The textbook content above is excluded.
