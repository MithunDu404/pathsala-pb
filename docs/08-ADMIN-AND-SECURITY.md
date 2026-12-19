# Accounts, mentor page, security

Owner setup steps: `db/SETUP.md`.

## Who
- **Admin**: the owner. A mentor who can also see, turn off or remove other mentors (Mentors page).
- **Mentors**: anyone may sign up on `/#/mentor` with email + password. A mentor adds his own students, sets their
  passwords, sees their work (answers with photos, the examiner's words, tutor questions, AI cost) and enters his own
  AI keys. Mentor page in English.
- **Students**: username + password made by their mentor; no email, no self sign-up. Student app in Bengali.

## Where things live
- **Neon**: app tables (`db/schema.sql`) and Neon Auth (Managed Better Auth, schema `neon_auth`). Answer photos are
  rows in `answer_photos`.
- **Vercel**: the static app plus one function `api/router.ts`. Nothing secret is in the browser bundle.

## Login and access
- Sign-in goes through `/api/auth/*` on the site itself (proxy in `server/neonAuth.ts`). get-session gives a
  short-lived JWT (about 15 min), which the app sends as a Bearer token.
- The server checks every `/api/*` call: JWT signature against Neon Auth's JWKS, then the `profiles` row (role,
  disabled). Students reach only their own data; a mentor reaches only his own students (another mentor's student is
  a 404); only the admin reaches the Mentors page.
- The browser never connects to the database; the server is the only gate.
- Student and mentor accounts are created, re-passworded, banned and removed through Neon Auth's admin endpoints with
  the server's own admin login (`NEON_AUTH_SERVICE_EMAIL`). Mentors never get Neon Auth's admin role. The proxy
  refuses `admin/*` paths from the browser.

## AI keys and cost
- Each mentor's AI keys are stored AES-256-GCM encrypted, with a key derived from the database password
  (`server/settings.ts`). The page shows only the last 4 characters; students never see them. Keys in the server
  environment count only for the admin's own students.
- Every AI call books its cost per student and day in `ai_usage`. Nothing is ever refused for cost.

## Grading stays honest
- Rubrics and model answers are used only on the server (`server/generated/rubrics.ts`) and blanked out of the
  browser bundle. Passes are written only by the server after the examiner's verdict, or when the mentor counts a
  refused answer as right.
