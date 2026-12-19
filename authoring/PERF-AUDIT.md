# Speed audit — পাঠশালা ৮ (2026-12-17)

The owner said the live app feels slow and laggy. This file records what was measured, what changed, and what was left alone
with the evidence for it. Nothing visible or functional was removed. Every figure and motion is unchanged, and so is the UI.

## How it was measured

- **Builds:** production builds (`vite build`), served with `vite preview` and the real CSP headers from `vercel.json`. Before = HEAD `f774768`;
  after = this change.
- **Local mode:** pages were measured in local mode (no login) through `authoring/perf/vite.measure.config.ts`. That config is the real
  production build with only the "local mode in a production build" switch on. It exists because a password must not be typed by a tool.
- **Cloud start:** the cloud-mode start was measured with `authoring/perf/vite.cloud.config.ts`, which serves a fake `/api` that answers after
  fixed delays taken from the live site. `PERF_OLD_AUTH=1` puts the old start back for the "before" numbers.
- **Browser:** headless Chrome over CDP (`authoring/perf/cdp.mjs`, no npm packages) on a phone viewport (390×844, DPR 3), with the
  **CPU slowed 4×**, which is about a mid-range Android phone.
  - **Cold** = first ever visit on "slow 4G" (150 ms RTT, 1.6 Mbit/s).
  - **Warm** = the next open, served by the service worker, which is what the installed app does every day.
- **Runs:** 3 runs per number, median. Scripts:

  | Script | What it measures |
  |---|---|
  | `authoring/perf/perf.mjs` | Loads and interactions |
  | `authoring/perf/trace.mjs` | Where the main thread spends its time |
  | `authoring/perf/typing-metrics.mjs` | Main-thread cost per typed character |
  | `authoring/perf/next-page.mjs` | Page turns |
  | `authoring/perf/cloud-open.mjs` | App start in cloud mode |

- **"Seeded":** about 490 kB of study history saved first (800 study sessions, 400 doubts, 150 graded submissions), which is roughly a
  school year of use. A fresh profile hides costs that grow with use.

## Results (before → after)

### Opening the app (cloud mode, returning student)

| | before | after |
|---|---|---|
| Open → Home shows "এবার পড়বে" (fake server: get-session 300 ms, `/api/me` 400 ms) | 1236 ms | **663 ms** |
| Same, with 150 ms extra network delay per request | 1300 ms | **859 ms** |
| First ever login on a device (no saved account) | 1358 ms | 1387 ms (unchanged: nothing saved to open from) |

On the live site, `get-session` alone took 205–280 ms after the scripts started, measured on a fast desktop connection to
https://pathsala-bay.vercel.app. `/api/me` follows it and adds a JWT check plus a database read in Singapore. The old start waited for both
before showing anything ("লোড হচ্ছে…"). On a phone network and after a Vercel cold start, that wait is one to several seconds. The new start
removes all of it.

### Page loads

| Page | cold FCP | cold LCP | warm FCP | warm LCP | warm longest task |
|---|---|---|---|---|---|
| Home | 2400 → 2344 | 2400 → 2344 | 904 → **588** | 904 → **588** | 255 → 200 |
| Home, seeded | — | — | 684 → **456** | — | 296 → **130** |
| Lesson (science) | 2040 → 1956 | 3200 → 3076 | 592 → **448** | 1200 → **964** | 241 → 190 |
| Lesson (maths, KaTeX) | 2068 → 1956 | 3392 → 3200 | 604 → **448** | 1180 → **936** | 262 → 196 |
| Assignment | 1988 → 1956 | 3516 → 3420 | 500 → **428** | 1076 → **896** | 219 → 190 |
| Subject | 2192 → 2200 | 2344 → 2332 | 600 → **484** | 872 → **796** | 196 → 187 |
| Admin shell `#/mentor` | 2012 → 1984 | 2184 → 2180 | 468 → 416 | 772 → 764 | 191 → 188 |

All values are in ms. Cold loads did not get worse, and that was checked on purpose (see "Font preload in the HTML" below).
- **Layout on warm Home** (`trace.mjs`): 248 → **150 ms**. Text shaping was 155–163 → 127–133 ms.
- **Cold transfer:** grew slightly, for example Home 261 → 277 kB. The service worker would download these files anyway; the study pages
  are now fetched while the phone is idle.

### Taps and typing (warm, 4× CPU)

| | before | after |
|---|---|---|
| **Typing an answer, seeded: main-thread time per character** | 35–43 ms | **13 ms** (script 21–25 → 4.7 ms) |
| Typing 48 characters, seeded (whole input loop) | 2911 ms | **1373 ms** |
| Typing, fresh profile, per character | 15–19 ms | 13 ms |
| **Next page that has a figure: tap → page drawn with its figure** | 347–392 ms, grey placeholder in between | **160–238 ms, no placeholder** |
| Next page without a new figure | 64–134 ms | 62–126 ms (same) |
| Home → subject (tap → page shown) | 229 ms | **155 ms** |
| Home → lesson (tap → lesson shown) | 269 ms | 228 ms |
| Open the tutor sheet (input delay / shown) | 224 / 79 ms | 216 / 86 ms (same) |
| Scrolling Home, lesson, assignment, admin (frames over 33 ms) | 0 | 0 |

## What changed

1. **The saved student opens at once** (`src/lib/cloud/session.ts`).
   - `startAuth` now calls `openOffline()` immediately. Before, that only happened after 4 s.
   - `load()` still confirms the login in the background. It signs him out if the session ended, and it refreshes the profile.
   - Every server call is still checked on the server, and the device only shows the student's own local data. That data was already shown
     offline in exactly this way.
2. **The store writes only what changed** (`src/state/store.ts`).
   - Each keystroke in an answer used to stringify both the state *and* the whole append-only event log into localStorage. The event log
     grows with every study session and doubt, so typing got slower the longer he used the app.
   - Now each key is written only when its object changed.
3. **KaTeX output is cached and `RichText` is memoized** (`src/components/RichText.tsx`).
   - Formulas were re-rendered with `katex.renderToString` on every re-render: every keystroke, every mic level tick in the tutor sheet, and
     every streamed word of a reply.
4. **Study pages and figures render without a Suspense round once their code is fetched** (`src/lib/preloadable.tsx`, `src/App.tsx`,
   `src/components/visuals/index.ts`).
   - `React.lazy` suspends on every first render, and React 19 keeps a fallback on screen for at least 300 ms once it has shown it. That is
     the grey box on every page turn with a new figure.
   - The lesson, assignment, chapter and subject pages are fetched while the phone is idle on the list pages (not on a lesson, where that
     work landed on his first page turn).
   - The lesson player fetches the next and the previous page's figure ahead of time.
5. **Fonts asked for at start once the service worker has them** (`src/lib/warmFonts.ts`).
   - Before, the Bengali faces were only requested by the first layout. The text was shaped in a system font, then shaped again when the
     fonts arrived, and visibly jumped.
   - On the first visit nothing changes; see "Font preload in the HTML" below.
6. **Fewer round trips one after another on the server and in sync.**
   - `server/router.ts`: the caller's profile and the live settings (two database reads, each cached 30 s per instance) are read together,
     not in turn. Calls without a login still never touch the database, so they don't wake Neon.
   - `server/student.ts`: sessions and doubts are inserted together.
   - `src/lib/cloud/sync.ts`: progress sync, event upload and the tasks refresh are sent together. The task cache is keyed by student, so a
     student switch mid-sync cannot show the wrong tasks.

## Measured and not changed (with the evidence)

- **`backdrop-blur` on the sticky and fixed bars, shadows, large repaints**
  - 0 dropped frames while scrolling any page, 95th-percentile frame 7 ms.
  - The bars are 95 % opaque, so the blur is barely visible. Removing it would still change the look, so it stays.
  - Caveat: headless Chrome draws without the phone's GPU. If a real phone janks while scrolling, test this first.
- **Font preload in the HTML (`<link rel=preload>` for 6 faces), tried and reverted**
  - It made the first-ever visit on slow 4G about 1 s slower: cold FCP 2.0–2.4 s → 3.1–3.3 s, because ~250 kB of fonts competed with the
    scripts.
  - `warmFonts.ts` gets the warm-load gain without that cost.
- **The YAML content as `JSON.parse('…')` instead of an object literal, tried and reverted**
  - Evaluating the start-up scripts took 182–195 ms before and 183–186 ms after, which is no measurable gain.
- **The whole content registry (389 kB, 73 kB gzip) is in the start-up bundle**
  - With three chapters this costs part of the ~185 ms start-up script time.
  - Loading chapters lazily needs the synchronous registry API (73 call sites) to become asynchronous. That is a separate piece of work.
    It becomes necessary as chapters are added, since each adds 130–200 kB to every start.
- **Zod at start-up (94 kB)**
  - It checks the saved progress before anything is shown, so a damaged save is quarantined instead of crashing.
  - The seeded start-up long task is now 130 ms anyway.
- **Text layout of a new page**
  - 30–110 ms per page turn at 4× CPU is layout and Bengali text shaping of the new content (`next-page.mjs`: `layout=` column), not
    script.
  - Making it cheaper means fewer font faces or less text per page, which is a visual change.
- **Tutor sheet opening (~220 ms input delay)**
  - This is the native `<dialog>` `showModal()`, the top layer and the backdrop being painted. The sheet is on screen in ~80 ms.
  - Unchanged because the dialog is what gives focus trapping and Android Back.
- **Book page images**
  - 140–170 kB WebP each, loaded only when the book page is opened, cached by the service worker (`CacheFirst`).
- **Service worker precache**
  - 1.96 MB, fetched once after the first load. Every later open comes from the phone (warm loads transfer 0 kB).
- **`/api/status`**
  - Already one shared promise (`serverStatus` in `speech.ts`), with no duplicate requests on a page.
  - It is asked again after a login change, which with the instant start happens once more per app start.
- **Admin pages**
  - Only the shell was measured: logging in would need the owner's password.
  - The admin pages use the same server path, so they get the parallel profile and settings read.
- **Server region (owner decision, not changed)**
  - Vercel functions run in `bom1` (Mumbai) and Neon is in `aws-ap-southeast-1` (Singapore), so every database query crosses
    Mumbai–Singapore.
  - From this PC, TCP connect took 81–90 ms to AWS Mumbai and 122–150 ms to AWS Singapore.
  - A grading makes about six database calls one after another (`submissions`, `reserve`, `settle`, `savePhotos`, `insertSubmission`,
    `recordPass`). A sync pull makes two.
  - Moving the function to `sin1` would make those queries local, but would put the user ~40–60 ms further from the function and further
    from Sarvam's Indian TTS.
  - Measure it with Vercel's function logs before deciding.

## About "10–15× faster"

That is not reachable on the phone's own work without changing what the app looks like. What remains is React starting (~185 ms of script
at 4× CPU) and laying out Bengali text (~150 ms).

The changes above make these 1.5–3× faster:
- the slow paths a student feels: typing, a page turn with a figure, opening a list page, and re-opening a long-used app;
- the cloud start for a returning student: about half the time, measured against a test server with the live site's delays.

The biggest remaining wait in daily use is the network: AI grading and the tutor's answers, which depend on the model's speed.

## Reproduce

```powershell
$env:PERF_OUT="$env:TEMP\perf-dist"; $env:DATABASE_URL=""; $env:NEON_AUTH_BASE_URL=""
npx vite build --config authoring/perf/vite.measure.config.ts
npx vite preview --config authoring/perf/vite.measure.config.ts --port 4175 --strictPort
node authoring/perf/perf.mjs http://localhost:4175/ after 3
```

- Run the `vite preview` line in a second terminal: it keeps serving while the measurement runs.
- Results are written to `%TEMP%\perf-after.json`.
- For the cloud start, use `vite.cloud.config.ts` (optionally with `PERF_OLD_AUTH=1`) and `node authoring/perf/cloud-open.mjs <url> [rtt]`.
