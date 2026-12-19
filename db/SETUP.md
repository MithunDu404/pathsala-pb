# Setting up the database and login (Neon)

Create a Neon project with Neon Auth turned on. `<project-id>` below is its id.
Commands run in this folder with the Neon CLI signed in (`neon auth`).

## 1. Local settings (`.env.local`, never committed)

```powershell
neon env pull --project-id <project-id> --file .env.local -e DATABASE_URL -e NEON_AUTH_BASE_URL -e NEON_AUTH_JWKS_URL
```

AI keys are not needed in `.env.local` for the live site: enter them on the admin page (AI keys) after logging in.

## 2. Tables

```powershell
npm run db:schema
```

Safe to run again after `db/schema.sql` changes.

## 3. Your admin login

On a new database:

1. Turn sign-up on (step 3b.2), `npm run dev`, open `http://localhost:5173/#/mentor` → "New mentor? Create an
   account" with your name, email and a strong password. You now have a mentor profile.
2. Give that user the admin role, and make the profile the admin's (the id is in the Neon Console, Auth → Users):

   ```powershell
   neon neon-auth user set-role <user-id> --roles admin --project-id <project-id>
   ```

   then in the Neon SQL editor: `update profiles set role = 'admin' where id = '<user-id>';`
3. Log in again on `/#/mentor`: the Mentors page appears.

## 3b. Open mentor sign-up and make the server's own admin login

Mentors never get Neon Auth's admin role (with it they could reach every login). The server keeps one login of its
own with that role and uses it only after checking that the mentor may touch that student. Do these in order:

1. Choose an address you own for it (nobody ever uses it on the site) and a long password. Put both in `.env.local`
   and in Vercel (Production and Preview) as `NEON_AUTH_SERVICE_EMAIL` and `NEON_AUTH_SERVICE_PASSWORD`, then restart
   `npm run dev`. With them set, the server never gives that address a mentor profile.
2. Turn public sign-up on (anyone may then make a mentor account):

   ```powershell
   neon neon-auth config email-password update --disable-sign-up false --project-id <project-id>
   ```

3. On `/#/mentor` → "New mentor? Create an account", sign up with that address and password. The page then says the
   account is not set up: that is expected.
4. Give that login the admin role with the `set-role` command of step 3.2 only (it has no profile, so no SQL). Its user id is in the Neon Console, Auth → Users.

Each mentor adds his own students and enters his own AI keys (AI keys page). Your admin login also gets a **Mentors**
page: every mentor, his students and AI cost, turn off or remove him. Keys in the server environment count only for
your own students.

## 4. Students

On the mentor page: Students → Add student (name, username, password). Usernames are shared by all mentors. Students log in on the main app with the
username. There is no email for them; nothing is ever mailed.

## 5. Vercel

Project → Settings → Environment Variables (Production and Preview):
only `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_SERVICE_EMAIL`, `NEON_AUTH_SERVICE_PASSWORD`. The AI keys go on
the mentor page (AI keys), not in Vercel.
Redeploy.

Tell Neon Auth the site's address (otherwise login fails with "invalid origin"):

```powershell
neon neon-auth domain add https://<your-site>.vercel.app --project-id <project-id>
```

localhost is allowed by default for `npm run dev`.
