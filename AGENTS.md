# AGENTS.md — পাঠশালা ৮ (WBBSE Class 8 PWA)

## Commands
- `npm run dev` — dev server (port 5173) running the API (`server/*` via `aiProxy.ts`). Without `DATABASE_URL` + `NEON_AUTH_BASE_URL`: local mode (no login).
- `npm run preview` — serves `dist/` with the production security headers from `vercel.json` (tests the CSP).
- `npm run validate` — checks every `src/content/<subject>/<chapter>/lessons.yaml` (schema, ids, pages, word limits, KaTeX, glossary links, YAML escapes)
  and that `server/generated/rubrics.ts` is current. After changing assignment questions run `npm run rubrics`.
- `npm test` (Vitest), `npm run typecheck`, `npm run build`.
- `npm run check` — all of the above in order. Must pass before calling work done.
- `npm run db:schema` — applies `db/schema.sql` to Neon (idempotent).
- `py -3.12 scripts/extract-book-pages.py <science|math|english> <startPage> <endPage> [--png-dir authoring/<x>]` — book pages to `public/book-pages/<subject>/pNNN.webp` (book page = PDF page − 10).
- This public copy has no book images: no `public/book-pages/` (the validator then skips its page check, the book-page sheet says so) and no pictures cropped from the book (`BookPicture` shows a placeholder).

## .env.local (never commit, never print)
`DATABASE_URL`, `NEON_AUTH_BASE_URL` (from `neon env pull`, see `db/SETUP.md`), `NEON_AUTH_SERVICE_EMAIL`/`NEON_AUTH_SERVICE_PASSWORD` (the server's own Neon Auth admin login), optional `OPENROUTER_API_KEY`, `SARVAM_API_KEY`,
`DEEPGRAM_API_KEY`, `GEMINI_API_KEY` (Google AI Studio). In cloud mode each mentor enters his own AI keys on the mentor page (`KeysPage`, `server/settings.ts`: encrypted
in `mentor_settings` per mentor, page wins over env, cached 30 s per mentor); env keys are a fallback for the admin's own students only (user decision: no keys in Vercel; other mentors pay with their own keys). In local mode only, keys typed in Settings (localStorage `wbbse8_keys_v1`, never in backups) are sent as
`x-openrouter-key`/`x-sarvam-key`/`x-deepgram-key` headers and win over `.env.local`. No AI limits anywhere (user decision).
OpenRouter models: the admin AI keys page picks the tutor's (`chat_model`, default `CHAT_MODEL`, sent with thinking off) and the examiner's
(`grader_model`, default `DEFAULT_GRADER_MODEL` = `google/gemini-4-hydrogen`, the model's own thinking) from OpenRouter's public model list
(`server/models.ts`, cached 1 h); null in `app_settings` = default. Saving refuses ids OpenRouter doesn't list and examiners that can't read images.
Google AI Studio instead of OpenRouter (admin "AI models" section, per job: `chat_provider`/`grader_provider` = openrouter|gemini,
`gemini_chat_model`/`gemini_grader_model`, default `gemini-4-hydrogen`): `server/geminiText.ts`. Plain models use `generateContent`
(examiner: JSON mode; tutor: `streamGenerateContent?alt=sse` re-sent in OpenRouter's SSE shape, thinking low, Gemini 4 can't
turn it off). Cost = Google's paid list price (`PRICES`, unknown model = $0 logged; free tier really costs nothing). The Antigravity agent
(`antigravity-preview-09-2026`, Interactions API, sandbox + tools, no system prompt, no JSON mode, "can take minutes") is examiner-only and
experimental: one prompt, last `model_output` step parsed strictly; it must finish inside the 240 s grading limit.
Examiner thinking level (`grader_thinking` low|medium|high, default high, admin page): OpenRouter `reasoning.effort`, Gemini `thinkingLevel`; the agent ignores it.
Admin AI keys page starts with "Who does what" (`jobsOf` in `KeysPage.tsx`): every AI job, its service + model, Ready / Off / needs a key.
Admin switches `talk_enabled` (Gemini Live talk) and `question_help`; `deepgram_language` multi|bn. A new AI job gets a row there.
Question helper: assignment questions not yet graded get "প্রশ্নটা বুঝতে পারছ না?" → the tutor sheet with `question.help` (context = the
question + its page names only, never his answer or the pages' text) and `mode: 'question'`, for which the server adds `QUESTION_RULES`
(`tutorRules.ts`: explain the question, never the answer, its points or a step); chat and the Live token both take `mode`.
Without keys lessons still work: read-aloud falls back to a device Bengali voice if one exists, else shows "বাংলা ভয়েস পাওয়া যায়নি".
Without `OPENROUTER_API_KEY` assignments cannot be graded, so no lesson can be passed (by design: no offline pass).

## Cloud (Neon + Vercel) — open to mentors: anyone signs up as a mentor and adds his own students; the admin (owner) is a mentor who also manages mentors. Owner steps `db/SETUP.md`
- Modes (`server/config.ts`): cloud (DATABASE_URL + NEON_AUTH_BASE_URL: login required, keys from the admin page or env),
  local (dev without them), unconfigured (deployment without them: every API call 503). The build learns only
  "cloud or not" (`VITE_PATHSHALA_CLOUD`, defined in `aiProxy.ts`); browser side `src/lib/cloud/client.ts`.
- The browser never talks to the database. Login = Neon Auth (Managed Better Auth) through `/api/auth/*`
  (`server/neonAuth.ts` proxies it: Neon refuses Vercel's forwarded host). get-session returns a ~15 min JWT in
  `set-auth-jwt`; the app sends it as Bearer to `/api/*`; the server checks it against Neon's JWKS (`verifyToken`).
  Data: `server/backend.ts` (SQL with `@neondatabase/serverless`); student sync `/api/student`, admin `/api/mentor`.
- One Vercel function `api/router.ts` → `server/router.ts`; `vercel.json` rewrites `/api/*` to it. Server files import
  with `.js` extensions (Node ESM on Vercel); `aiProxy.ts` imports them as `.ts`.
- One device, several students: `claimDevice` (`src/lib/cloud/sync.ts`) runs before any student page shows; it swaps the local data
  (`switchLocalData`, one copy per student); photo drafts carry the student's id. After every await in sync call `mustStillBe`. The saved student opens at once (`openOffline` in `startAuth`), before get-session + `/api/me` confirm the login or sign him out;
  offline with an expired login he may still study.
- Speed (`authoring/PERF-AUDIT.md`, harness there): study pages are fetched while idle and render without a Suspense round once fetched
  (`preloadable`, also figures; the next page's figure is fetched ahead); KaTeX output is cached; the store writes only the changed
  localStorage key; the main fonts are asked for at start once the service worker has them (`lib/warmFonts.ts`; an HTML preload made first visits on slow 4G ~1 s slower). Keep these when changing those files.
- `/api/ai/grade` never refuses an already passed question: it returns the saved result free and re-writes a missing pass; the same
  answer sent again (`answerHash`) also gets its saved result. The cost is booked before the call (`reserve`) and corrected after. Provider errors go
  through `serviceError` (details to the log, friendly Bengali to the child); grading and chat are not aborted when the phone goes away.
- The server's submissions decide single questions too: sync rebuilds `lessonWork.results` of every open lesson from them (`mergeStates`), which
  brings back a lost reply, a reopened lesson and `acceptAnswer` (the teacher counts a refused answer as right, `acceptedByMentor`).
- The tutor's rules live in `src/lib/ai/tutorRules.ts` and are added by the server; the browser sends only the lesson context.
- Errors shown to a child go through `childMessage` (`src/lib/childMessage.ts`), details to the console: it shows only Bengali and
  drops bracketed parts with no Bengali, so write `Bengali lead (technical detail)` or use `failed(lead, serverMessage)`.
  Show them with `<Notice>` (`src/components/Notice.tsx`: `error` red / `hint` yellow, role alert/status, optional retry
  button), never a bare red `<p>`. A missing key on the server is `notSetUp()` (`server/http.ts`): cloud says only
  "… এখন চালু নেই। দাদাকে জানাও।", local names the key. Offline and "not set up" are hints, not errors.
- Grading is server-side only: rubric from `server/generated/rubrics.ts`; model answers are blanked out of the browser
  bundle by the YAML plugin in `vite.config.ts`. Passes are written only by the server (`lesson_passes`).
- Roles (`server/auth.ts` `loadProfile`): admin (the owner; first login of a Neon Auth user with role admin), mentor (first login of
  anyone else who signed up on `/#/mentor`), student (username login; hidden email `<username>@students.pathshala.invalid`,
  `src/lib/cloud/studentLogin.ts`; `profiles.mentor_id` = his mentor, refused when that mentor is turned off). The mentor page is
  `/#/mentor` (`src/mentor/*`, `server/mentor.ts`): every action checks the student is the caller's own (`aStudent`, `ownIds`;
  another mentor's student is a 404); the admin also gets Mentors (`MentorsPage`, `requireAdmin`). Student/mentor create / password / ban /
  remove call Neon Auth admin endpoints with the server's own admin login (`adminCall` signs in `NEON_AUTH_SERVICE_EMAIL`), never a
  mentor's cookie: mentors must never get Neon Auth's admin role.
- AI usage is only recorded (`ai_usage`, `Meter`), shown on the admin page (AI usage tab); nothing ever refuses for cost.
- Console pages: number boxes through `toNumber` (empty = NaN, never 0);
  `useLoad` keeps old data when a reload fails, so write `if (!data) return error ? <ErrorText/> : <Loading/>` and show `error` above the content.
- UI language: admin page = English; student app = Bengali with তুমি, only a few English words. Shared console UI: `src/mentor/ui.tsx`.
- Buttons: one `btnPrimary` per form; `btn` = changes, loses nothing; `btnGhost` = Cancel/Done/Hide; red (`btnDanger`,
  `btnSmDanger`) only for losing data or locking out, and it opens `useConfirm` (`src/components/ConfirmDialog.tsx`,
  button named by the action, never OK). No `window.confirm`. Logout sits in the header name menu. Small undo beats a dialog.
- `db/schema.sql` is idempotent: edit it, then run `npm run db:schema`. Logins live in Neon's own `neon_auth` schema.
- CSP is `script-src 'self'`: no inline scripts, no blob: workers/worklets (static files in `public/` instead).
  `connect-src` allows exactly one outside address, `wss://generativelanguage.googleapis.com` (Gemini Live/Transcribe).
- Gemini (Google AI Studio, `server/gemini.ts`): the key never reaches the browser, not even in cloud mode's Settings.
  The browser only gets one-use tokens (`/api/voice/gemini-token` hearing, `/api/voice/gemini-live-token` talking;
  `server/geminiVoice.ts`), each locked to a setup the server builds (talking: `TUTOR_RULES` + `LIVE_RULES` + the lesson
  context). It opens the WebSocket itself (`src/lib/voice/gemini.ts`, `geminiLive.ts`) and reports the session's last
  `usageMetadata` (a running total) to `/api/voice/gemini-usage`, priced in `sessionCost`. Model ids: `gemini-transcribe-live-1`,
  `gemini-4-live` (voice `Kore`, `bn-IN`), `gemini-decision-2`. Decision only checks answer photos before the examiner
  (admin switch `app_settings.photo_check`, off by default); it never passes or fails, and when it fails grading goes on
  and `ai_usage.decision_failures` counts it. Its price is not published, so it is counted, not priced.

## Landing page (`public/welcome/`, plain HTML/CSS/JS + WebGL2, no build step)
- `public/start.js` (first script in `index.html`) sends a visitor at `/` with no saved account to `/welcome/`; only in cloud builds
  (`data-cloud`), never for deep links, the installed app or offline. Its buttons open `/#/login` and `/#/mentor`.
- Fonts in `welcome/fonts` are cut by `py -3.12 scripts/welcome-fonts.py` from `authoring/welcome-fonts` (the CSP blocks Google Fonts): run it again when text brings
  new letters, or the wobbling title word or a book name changes, and raise `V` (browsers keep them a year) there, in `style.css` and the preloads. Not in the service worker's precache.
- Speed rules: no `innerWidth`/`scrollY`/rect reads after style writes in a frame (use `S.vw`/`S.vh`); the title's wobble stops off screen (it lays out the page every frame);
  `scene.js` starts after the first paint, draws the sky's clouds small (`FIELD`) and the grain once (`GRAIN`), lowers pixels only for a slow GPU and reuses targets on a slow processor (`busy`).
- The only page search engines may list. A new domain must be changed in its canonical link, `robots.txt` and `sitemap.xml`.
- `puppet.js` draws and moves the people (springs; expressions in `FACE`; kinds girl|boy|kite|pal|didi) and is shared with the app; `characters.js`: `Kids` holds what each does in its scene.
- Two languages: Bengali is the page itself, `lang.js` has the English for each `data-t` and both versions of changing text (`LANG.now`).
  New text needs both. `/en` (redirect in `vercel.json`) and `/welcome/?lang=en` open in English.
- `data.js` holds a copy of the chapter list: update `BOOKS` and the counts in `index.html` when chapters are added.

## Login page speed
- The login page must not import Home, the store or the lessons: those load through `src/studentPages.ts` (`warmStudentApp` at start for a saved account, else when Login is pressed).
  With no saved account the form shows before get-session answers (`hasSavedAccount`). The landing page fetches the login files while idle.

## Student app look (`src/styles/play.css`, `src/components/play/`)
- `StudentGate` puts `play` on `<html>`: paper tokens, fonts and buttons apply to student screens only; the mentor pages stay plain.
- `paper` = torn sheet (drawn in `::before/::after`; unlayered CSS beats Tailwind's `fixed`/`sticky`, so use `strip-top`/`strip-bottom`). `Sky` = background per page/subject.
- `Character` (`who`, `act`) is the living figure; it loads `/welcome/puppet.js`, which must stay in the precache (`vite.config.ts`). Didi shows only
  where `tutorAllowed()`, else the schoolgirl. Lesson pages: no figure beside the text, only calm paper (the play stays in the bars around it).

## Gotchas
- `vite`, `vitest`, `tailwindcss`, `@tailwindcss/vite` are pinned exactly: Windows Application Control on this PC blocks
  newer rolldown native binaries (rolldown 1.4.0 failed with "An Application Control policy has blocked this file").
  vite 8.3.8 → rolldown 1.2.19 loads. Don't bump without checking `npx vitest run` still starts.
- Lesson content: zero invented facts. Author from a transcript of the scanned pages (`authoring/<chapter>/TRANSCRIPT.md`).
- YAML math: in double-quoted strings write `\\times`, `\\frac` (a single `\t`/`\f` becomes a tab/form-feed);
  in `|` blocks write single backslashes. The validator rejects both mistakes.
- Ids: lesson `<sci|math|eng>-<chapterId>-l<n>`, page `<lessonId>-c<n>`, question `<lessonId>-q<n>`, numbered in
  order (validator enforces).
- A lesson = read-only pages (`cards`: `explain` | `worked`, everything visible, no taps needed) + `assignment`
  (2–5 questions with `modelAnswerBn` and checkable `keyPointsBn`). Pages never ask: the validator rejects "?" in
  page text. Explain page: visual → `bodyBn` (cause first, bold term last, ≤ 60–70 words) → `realLifeBn` →
  `keyIdeaBn`. Teaching rules: `authoring/RESEARCH-visual-pedagogy.md`.
- Lessons unlock strictly in order per subject (`isLessonUnlocked`); a lesson is passed only when the AI examiner
  (`/api/ai/grade`, prompt + strict parsing in `src/lib/ai/grader.ts`) passes every question. A reply that is not
  valid JSON or skips a question is an error, never a pass.
- Figures are auto-registered by filename (`src/components/figures/Fig<Name>.tsx` → `visual: fig-<name>`), use
  `figures/kit.tsx` (shared colour language for forces). Prefer one static picture; only a real sequence or
  comparison gets steps (`useStages` + `StageSteps` tap buttons). No timers, no transitions (user decision).
  Spec per chapter in `authoring/<chapter>/FIGURES.md`.
- Progress lives in `localStorage`: `wbbse8_state_v1` (current state incl. `lessonWork` answers/results) and
  `wbbse8_events_v1` (append-only sessions / assignment submissions / doubts, shaped like the database
  tables). Ungraded answer photos are kept on the device only, in IndexedDB `wbbse8_photos` (`lib/photoDrafts.ts`),
  and deleted once graded; never in backups. In cloud mode the server keeps graded photos for the admin in the
  `answer_photos` table (`backend.savePhotos`, mentor page `WorkTab`). Answers may be sent a few at a time (stars count the most
  tries on one question, `mostTries`); uploads over 4.4 MB are split (`splitForUpload`). Unreadable saves are kept under `<key>_unreadable_<timestamp>`.
- `vite --host` exposes the AI/voice proxy (and its keys' budget) to the whole Wi-Fi: trusted home network only.
- `actual-books/` is read-only and must never be bundled; `authoring/**/*.png` is git-ignored scratch.
- `aiProxy.ts` imports `src/lib/ai/grader.ts` into the Vite config bundle (Node): modules it pulls in must not touch
  browser globals at import time (`keys.ts` reads localStorage lazily for this reason).
- Doubt tutor (`VoiceTutorSheet`): mic (`openMic`/`listenOnce` in `lib/voice/conversation.ts` + `vad.ts`; Gemini hearing gets the frames while he talks) →
  `/api/voice/stt` (Sarvam or Deepgram) → `/api/ai/chat`. Configuration lives on the admin page, never the student's: in cloud mode the
  hearing service and speaking speed are `app_settings.stt_provider`/`voice_speed` (admin Voice section, sent in `/api/status`;
  `hearingChoice`/`voiceSpeedOf` in `speech.ts`); only local mode uses the phone's Settings and `x-stt-provider`.
  It only answers doubts: no page read-aloud anywhere in lessons (user decision). Now a chat page with one mic
  button (`listenOnce` in `lib/voice/conversation.ts`: one question per tap, ends on a 0.8 s pause).
  The assignment page opens the same sheet per graded question (`TutorContext.question`: his answer, the examiner's words,
  the covered pages). A graded answer shows what was sent (`sentText`/`sentPhotos`; photos in IndexedDB slot `sent` until passed).
- Voice speed: `/api/ai/chat` streams SSE with `reasoning: { enabled: false }` (hidden thinking cost seconds);
  `PieceCutter` cuts the streaming reply into sentences (first at a comma); `Speaker` (`lib/voice/speaker.ts`) fetches
  `/api/voice/tts` (Sarvam `/text-to-speech/stream`, raw 24 kHz PCM) two sentences ahead and plays them gaplessly
  in one AudioContext. Call `primeAudio()` in the tap handler (phones block sound otherwise).
- Assignment questions: `kind` core|apply|calc|creative and `covers` (page ids). Validator: every explain page
  covered, ≥1 core, ≥1 creative, max 6 questions.
- Assignment `answerOn`: `any` | `paper` | `draw` (photo required for the last two; validator wants ≥1 draw and
  ≥2 on paper per lesson). Prefer why/predict/apply/compare/calculate questions; at most one plain definition. English subject replies are
  read with `mixedPieces` (English runs in the en-IN voice).
- Maths chapters: plan in `authoring/math-<n>/PLAN.md`; method on `worked` pages, most questions `answerOn: paper`.
  A question's `bookPage` may be any page of the chapter ("কষে দেখি" exercises sit after the lesson pages).
- Maths display (validator `checkLayout`): no words inside $...$ ("দৈর্ঘ্য × প্রস্থ", "$5$ মিটার"); inline formulas ≤ 26 chars,
  longer ones as their own `$$...$$` paragraph; titles/glossary plain text (90°, x²); worked `mathLatex` one equation per
  line (`\\` between lines, no `\quad`), ≤ 34 chars, only a unit in `\text{}`. Worked step = one move: label (what), math, why.
- No undefined symbols: no invented letters (L, w, d…); words + the book's numbers. Needed letters (x, n, F, P…) are
  defined in words on the same page ("যেখানে F = বল …", "এখানে n মানে …"); a number example comes before a general formula.
- A question must be answerable from its own lesson (and earlier ones), and the prompt must ask for everything in `keyPointsBn` (he must pass every
  question to go on). Calculations use numbers that are not in the lesson's worked page; give English helper words with Bengali meanings when the lesson did not teach them.
- Assignment questions are our own concept questions; the book's exercises (কষে দেখি, হাতেকলমে, Activity n, Let's talk…)
  go in a separate book-questions section later (validator rejects them in assignments).
- English chapters: plan in `authoring/eng-<n>/PLAN.md`. Every line of the book's teaching text (story, Let's start/share,
  Let's learn) as `bilingual.lines`: exact `en` (Word-nest words in **bold**), `pronBn` (sound in Bengali letters), `bn`.
  `vocab`: book Word-nest words (`meaningEn` = book meaning) + every other hard word on the page. Validator checks story
  coverage against `authoring/eng-<n>/TRANSCRIPT.md` ([P1]… paragraphs verbatim, in order). Book illustrations are not included here: `BookPicture` shows a placeholder naming the book page.
- `LOCK_LESSONS` in `src/state/progress.ts` is false while demo chapters are reviewed; set true before building the rest.
