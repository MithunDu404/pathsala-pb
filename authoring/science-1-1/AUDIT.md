# Audit Log — Science Chapter 1.1 (`src/content/science/1-1/lessons.yaml`)

Audited all 13 glossary items, 41 lesson cards (36 explain, 5 worked), and 36 assignment questions across 6 lessons against `authoring/science-1-1/TRANSCRIPT.md`, `authoring/science-1-1/REVIEW.md`, `authoring/RESEARCH-visual-pedagogy.md`, and `AGENTS.md`. All numbers, units, and arithmetic (`9.8`, `29.4`, `19.6`, `39.2`, `1000`, `13.6`, `13600`, `98/0.25=392`, `49/0.25=196`, `49/0.1=490`, `49/6A≈8.2/A`, `10.3 m` / `76 cm`) recomputed and verified.

- **Glossary**: `air-pressure` `meaningBn` updated to `পারদস্তম্ভের চাপের সমান` (pressure equals column pressure, not height). All other 12 terms checked against book definitions (`p.1–16`).
- **l1 (`sci-1-1-l1`, c1–c9, q1–q6)**:
  - `c1`: changed `উলটো দিকে দিলে থামে` → `মন্থর হয় বা থামে` (book p.1); clarified standing uses muscle/bone force rather than spring-like compression/stretching.
  - `c2`: `সব বলের যোগফল শূন্য` → `প্রযুক্ত সব বলের যোগফল শূন্য`.
  - `c3`: removed illogical `একইভাবে` linking mass-effect and force-effect; defined `ত্বরণ` before stating Newton's 2nd law.
  - `c5`: added numerical example (`1 কেজি` with `1` vs `2 মিটার/সেকেন্ড²` before defining Newton on `c6`) ahead of `F = m × a`; synced `ttsText`.
  - `c7`: separated `1 কেজির বাটখারা` (`9.8 N`) from arbitrary hanging brick; clarified 3rd-law action-reaction between object and hand/string while keeping bold `ওজন` last.
  - `c8`: noted scale shows `1 কেজি বা 9.8 নিউটন` to bridge to `c9`'s `3 কেজি` reading.
  - `c9`: added wall-tied equivalence note in Step 4 matching `fig-spring-two-sides`.
  - `q1–q6`: all prompts, calculations (`6 N`, `4 m/s²`, `8 cm`, `39.2 N`, `29.4 N`), answers, and `covers` verified unchanged.
- **l2 (`sci-1-1-l2`, c1–c7, q1–q6)**:
  - `c3`: explained why spring balance alone cannot measure kinetic friction (changing velocity means pull and friction need not match), keeping bold `গতিশীল অবস্থার ঘর্ষণ` last.
  - `c6`: clarified `কাচের টেবিলেও বড়ো-ছোটো দু-তলের মান সমান` and added everyday `realLifeBn` (cement vs tiled floor).
  - `q5`: aligned kinetic-friction measurement explanation with `c3`.
  - `q6`: replaced `বা সুতো` with `বা স্প্রিং তুলা` so force/stretch can actually be observed.
  - `c1, c2, c4, c5, c7` and `q1–q4`: verified against book p.3–7 and `fig-static-kinetic`/`fig-contact-area`/`fig-rough-surfaces`.
- **l3 (`sci-1-1-l3`, c1–c6, q1–q6)**:
  - `c1`: removed `পাল্লা বা` so wording matches book p.7 and updated dual spring balances in `fig-salt-water`.
  - `c2`: removed circular `$1$ একক আয়তনের... এই $1$ আয়তনকে` phrasing; placed cause first and bold `ঘনত্ব` last.
  - `c3`: added explicit `1 ÷ 1 = 1` numeric step before `ঘনত্ব = ভর ÷ আয়তন`.
  - `c4–c6` and `q1–q6`: verified conversions (`1 L = 1000 cm³`, `2 kg/L = 2 g/cm³`, `13.6 g/cm³` -> `13600 g` / `13.6 kg`) and coverage.
- **l4 (`sci-1-1-l4`, c1–c6, q1–q6)**:
  - Audited all cards (`c1–c6`) and questions (`q1–q6`): `98/0.25 = 392`, `9.8/A > 49/6A ≈ 8.2/A`, `49/0.25 = 196`, `49/0.1 = 490`, symbol definitions (`H, h, A`), hot-nail hole rule, and `covers` all verified accurate; no edits required.
- **l5 (`sci-1-1-l5`, c1–c7, q1–q6)**:
  - `c5` and `q4`: fixed `গামলার জলের ওপরতলে তরল ও বায়ুর সম্মিলিত চাপ` → `গামলার খোলা জলের তলে পড়া বায়ুর চাপ ও গামলার জলের চাপ মিলে` (avoids implying liquid pressure at the top free surface).
  - `c1–c4, c6, c7` and `q1–q3, q5, q6`: verified kerosene-tube experiment (`fig-density-pressure`), connected vessels (`fig-connected-vessels`), `10.3 m` water / `76 cm` Hg (`fig-barometer`), and `covers`.
- **l6 (`sci-1-1-l6`, c1–c6, q1–q6)**:
  - `c3`: restored causal link between displaced liquid, upward buoyancy, and spring-balance drop (`fig-archimedes`).
  - `c5`: named block `D` to match `fig-float-two-liquids` and wrote `ভর = আয়তন × ঘনত্ব` explicitly; synced `ttsText`.
  - `q4`: added `হাত দিয়ে ধরে` so submerging an empty floating plastic mug is physically realistic.
  - `q6`: fixed `modelAnswerBn` container order (brimful bowl placed inside empty catch dish, not inside a brimful tub).
  - `c1, c2, c4, c6` and `q1–q3, q5`: verified against book p.15–16.

## Left for Reviewer
- Figure IDs in `visual:` kept untouched (figures redrawn in parallel); `l3-c1` and `l5-c1` now align with the updated `fig-salt-water` and `fig-density-pressure` labels.
- Book p.14's `13 m` water-tube drop (`1.7 m` from top stopping at `10.3 m`) remains phrased exactly per book (`REVIEW.md` note).
- End-of-chapter book exercises remain outside lesson assignments per `AGENTS.md`.
