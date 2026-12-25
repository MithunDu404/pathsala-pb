<div align="center">

<img src="docs/media/landing.jpg" alt="Pathshala 8 landing page: 'Lessons not sinking in? Get the picture!' beside a big 3D number 8" width="100%">

# Pathshala 8 &nbsp;·&nbsp; পাঠশালা ৮

**A study app for Class 8 students in West Bengal. It explains the school textbooks in pictures, then has an AI examiner
check what the student wrote in their notebook.**

[Live site](https://pathsala-bay.vercel.app) &nbsp;·&nbsp; [Try it](#try-it) &nbsp;·&nbsp; [How it works](#how-it-is-built) &nbsp;·&nbsp; [Run it locally](#run-it-locally)

[![ci](https://github.com/MithunDu404/pathsala-pb/actions/workflows/ci.yml/badge.svg)](https://github.com/MithunDu404/pathsala-pb/actions/workflows/ci.yml)

</div>

---

## The idea

Class 8 textbooks in West Bengal (WBBSE board) are dense, and many students have no one at home to explain them.
Pathshala 8 turns each chapter into short lessons a child can read on a cheap phone, in Bengali:

1. **Read.** Each page teaches one idea: a drawn figure, the cause in a few lines, an everyday example, the key point.
2. **Write.** At the end of a lesson the student answers 2–5 questions on paper, photographs the page and sends it.
3. **Get checked.** An AI examiner reads the handwriting, checks every key point and says what is missing, in simple
   Bengali. A lesson counts as passed only when every answer passes.
4. **Ask.** Stuck? "Didi", the AI tutor, answers by voice or text. She explains the idea, but won't write the assignment answer for them.

<table>
<tr>
<td width="40%" align="center"><img src="docs/media/demo.gif" alt="Walk-through: landing page, home, a science lesson whose figure changes step by step, a maths lesson with a tiled floor and a worked example, an English story lesson, the chapter list" width="300"></td>
<td>

**What you are looking at**

- The **landing page**, then the student's **home**: today's lesson and the three subjects.
- A **science** page about what a force can do. Tapping the steps under the figure shows a ball starting, slowing,
  turning and getting squashed.
- A **maths** page that counts floor tiles to reach *area = length × width*, then a worked example with one move per step.
- An **English** story with every line in English, how it sounds in Bengali letters, and its Bengali meaning.
- The **chapter list**. Every lesson is open to read; a mentor can make a student go in order instead.

The figures are drawn in code and the story scenes were painted for the app. Nothing is scanned or copied from the
textbook's pictures.

</td>
</tr>
</table>

<table>
<tr>
<td>

**The AI examiner and Didi, recorded live**

- The student types an answer to "what does a force change when you ride a bicycle?" and covers three of the
  four cases.
- The **examiner** checks each key point. It says what was right and names the one case that is missing: turning
  the handle.
- The student taps **Ask Didi**. The tutor already knows the question, the answer and the examiner's words. She
  explains what turning the handle changes and asks the student to write it in their own words.
- The fixed answer goes back and **passes**, and question 1 gets its tick.

This is the app making real AI calls, and the replies are not edited. The captions were added for the recording, and
the wait while the examiner reads is sped up. [Video version (MP4)](docs/media/ai-demo.mp4).

</td>
<td width="40%" align="center"><img src="docs/media/ai-demo.gif" alt="Recording: a student answers a science question in Bengali, the AI examiner names the missing point, the student asks Didi the tutor, fixes the answer and passes" width="300"></td>
</tr>
</table>

<p align="center">
  <img src="docs/media/screens.jpg" alt="Four phone screens: home, a science lesson, a maths worked example, an English story page" width="100%">
</p>

## What is in it so far

| | |
|---|---|
| Chapters | 6 (two each of science, maths and English) |
| Lessons | 38, with 207 pages |
| Figures | 139, each an SVG React component |
| Assignment questions | 195, each with a model answer and checkable key points |
| Automated tests | 144 |

These numbers are for this copy. The live site has 21 chapters and 231 lessons, written the same way. A chapter starts from a typed transcript of the book pages, so no lesson
states a fact that is not in the textbook.

<p align="center">
  <img src="docs/media/figure-steps.gif" alt="A figure with four steps: a kicked ball starts moving, slows down, changes direction, gets squashed" width="440"><br>
  <sub>A figure with steps. Each figure is a small React component built from a shared kit (arrows, labels, a colour for each kind of force).</sub>
</p>

## How it is built

```mermaid
flowchart LR
    phone["Phone or browser<br/>React PWA, works offline"]
    fn["One Vercel function<br/>api/router.ts"]
    db[("Neon Postgres")]
    auth["Neon Auth<br/>logins"]
    llm["OpenRouter or Google AI Studio<br/>examiner and tutor"]
    speech["Sarvam and Deepgram<br/>speech to text, text to speech"]
    live["Gemini Live<br/>voice conversation"]

    phone -- "/api/* with a short-lived JWT" --> fn
    fn --> db
    fn --> auth
    fn --> llm
    fn --> speech
    phone -. "one-use token from the server" .-> live
```

The browser never talks to the database or holds an AI key. Every request goes through one server function, which
checks the login and who owns the data before doing anything.

### Parts I am glad I got right

- **Grading the browser cannot fake.** Model answers are stripped out of the browser bundle by a Vite plugin, and only
  the server can mark a lesson as passed. If the examiner's reply is not valid JSON or skips a question, the result is
  an error, never a pass. Sending the same answer again returns the saved result instead of paying for a new check.
- **Lessons are data, with a strict checker.** Lessons are YAML. `npm run validate` rejects missing or misnumbered ids,
  pages over the word limit, broken KaTeX, formulas too long for a phone screen, a question mark on a reading page, and
  any page that no assignment question tests.
- **A tutor that starts speaking quickly.** The chat reply streams in, gets cut into sentences as it arrives, and each
  sentence is turned into speech two sentences ahead. Playback runs without gaps in a single AudioContext.
- **Many mentors, kept apart.** Anyone can sign up as a mentor (a parent or teacher) and add students. Every server
  action checks that the student belongs to the caller, and another mentor's student simply does not exist (404).
  Each mentor's AI keys are stored with AES-256-GCM encryption.
- **Fast on a cheap phone.** The next page and its figure load while the student is still reading, KaTeX output is
  cached, and saving writes only the part of the progress that changed. `authoring/perf/` holds the measuring scripts.
- **Strict security headers.** The Content Security Policy allows only the app's own scripts and exactly one outside
  connection (Gemini Live).

### Stack

| Area | Tools |
|---|---|
| App | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Zod, KaTeX, vite-plugin-pwa |
| Server | One Vercel function in Node (`server/`), `@neondatabase/serverless` |
| Data and login | Neon Postgres, Neon Auth (Better Auth) with JWTs checked against JWKS |
| AI | OpenRouter or Google AI Studio (examiner, tutor), Sarvam and Deepgram (speech), Gemini Live (voice talk) |
| Landing page | Plain HTML, CSS and JavaScript with WebGL2, in Bengali and English |
| Quality | Vitest, a content validator, `npm run check` before every change |

## Try it

Student accounts are made by a mentor (a parent or teacher), so there is no open student sign-up. To try the whole app:

1. Open https://pathsala-bay.vercel.app and press **I teach** (or go to `/#/mentor`).
2. Choose **New mentor? Create an account** and sign up with any email and password.
3. On **Students**, press **+ New student** and pick a username and password.
4. Log out (name menu, top right), press **Start studying** on the front page and log in as that student. The lessons
   and figures work right away.
5. To have answers graded and to ask Didi, add your own key on the mentor page under **AI keys**
   (an [OpenRouter](https://openrouter.ai) key is enough). Each mentor pays for their own students' AI use, and the
   cost is shown on the mentor page.

## Run it locally

```
npm install
npm run dev        # http://localhost:5173, no login and no database needed
npm run check      # content check, tests, type check, build
```

Without keys, lessons work but answers cannot be graded. To grade, copy [`.env.example`](.env.example) to
`.env.local` and set `OPENROUTER_API_KEY`, or type a key in the app's Settings (local mode only). For the full setup
with logins, see [`db/SETUP.md`](db/SETUP.md).

```
src/content/            lessons as YAML, one folder per chapter
src/components/figures/ the drawn figures (Fig<Name>.tsx)
src/pages/              student screens        src/mentor/   mentor pages
server/                 the API: auth, grading, tutor, voice, mentor actions
public/welcome/         the landing page (no build step)
scripts/                content validator, rubric builder
docs/, authoring/       design notes, teaching rules, chapter plans and transcripts
```

`AGENTS.md` lists every command and the rules the code follows.

## Testing

`npm run check` runs on every push (the badge at the top): the content validator, 144 Vitest tests, the TypeScript
check and a production build. The tests cover:

- **Who may call what:** students reach only their own data, a mentor only their own students (another mentor's
  student is a 404), and only the admin sees AI keys and other mentors. Account creation goes through the server's
  own admin login, never a mentor's.
- **The examiner:** prompts, strict reading of the model's reply, photo checks, the lesson gate, and answers the
  mentor counts as right.
- **The voice tutor:** cutting a streamed reply into sentences, what is spoken and what is hidden, and the question
  helper that must never give the answer away.
- **Sync:** merging progress from two devices, and what a child sees when something fails.

The server tests run against an in-memory copy of the database and fake AI providers, so they need no keys.

## About this repository

This is a public copy of the app's code, made for sharing. Development happens in a private repository, whose history
also holds the textbook scans, so that history is not included here.

## Textbook content

The lessons follow the WBBSE Class 8 textbooks. Typed lines from the English textbook (stories and "Let's learn"
lines) and the transcripts of book pages (`authoring/*/TRANSCRIPT.md`) are the West Bengal Board of Secondary
Education's work, not mine, and are not covered by the licence. This repository has no scans of book pages and no
pictures from the books.

## Licence

The code is under the [MIT licence](LICENSE). The textbook content above is not included in it.
