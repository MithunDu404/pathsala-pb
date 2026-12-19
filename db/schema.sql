-- পাঠশালা ৮ on Neon. Safe to run again: `npm run db:schema` (reads DATABASE_URL from .env.local).
-- Only the server (/api, with DATABASE_URL) reads and writes these tables; the browser never connects here.
-- Logins live in Neon Auth (schema neon_auth); profiles.id is the Neon Auth user id.
--   admin    the owner: email + password, Neon Auth role "admin". A mentor who also manages the other mentors.
--   mentor   anyone who signs up with email + password. Adds his own students, sees only them, pays with his own AI keys.
--   student  username + password, made by his mentor (profiles.mentor_id). Hidden login email: <username>@<STUDENT_EMAIL_DOMAIN>.

create table if not exists public.profiles (
  id uuid primary key,
  role text not null check (role in ('student', 'admin')),
  display_name text not null check (char_length(display_name) between 1 and 60),
  username text unique check (username ~ '^[a-z0-9_]{3,24}$'),
  email text unique check (char_length(email) <= 254),
  lock_lessons boolean not null default true,
  tutor_enabled boolean not null default true,
  disabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_student_shape check (role <> 'student' or username is not null)
);

create or replace function public.ist_today()
returns date language sql stable as $$
  select (now() at time zone 'Asia/Kolkata')::date;
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

create table if not exists public.study_progress (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  state jsonb not null,
  rev bigint not null default 1,
  updated_at timestamptz not null default now(),
  constraint study_progress_state_size check (pg_column_size(state) <= 1048576)
);

create table if not exists public.study_sessions (
  id uuid primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id text not null check (char_length(subject_id) <= 32),
  chapter_id text not null check (char_length(chapter_id) <= 32),
  lesson_id text not null check (char_length(lesson_id) <= 64),
  started_at timestamptz not null,
  duration_sec integer not null check (duration_sec between 0 and 14400),
  completed boolean not null default false,
  received_at timestamptz not null default now()
);
create index if not exists study_sessions_user on public.study_sessions (user_id, started_at desc);

create table if not exists public.doubt_logs (
  id uuid primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id text not null check (char_length(subject_id) <= 32),
  chapter_id text not null check (char_length(chapter_id) <= 32),
  card_id text not null check (char_length(card_id) <= 80),
  question_text text not null check (char_length(question_text) <= 2000),
  topic_summary text not null check (char_length(topic_summary) <= 300),
  created_at timestamptz not null,
  received_at timestamptz not null default now()
);
create index if not exists doubt_logs_user on public.doubt_logs (user_id, created_at desc);

create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id text not null,
  chapter_id text not null,
  lesson_id text not null,
  attempt integer not null check (attempt >= 1),
  lesson_passed boolean not null,
  results jsonb not null,
  model text not null,
  cost_usd numeric(10, 5) not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists assignment_submissions_user on public.assignment_submissions (user_id, lesson_id, attempt);

create table if not exists public.lesson_passes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id text not null,
  subject_id text not null,
  chapter_id text not null,
  attempts integer not null check (attempts >= 1),
  stars smallint not null check (stars between 1 and 3),
  passed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- Graded answer photos for the admin. path = <userId>/<lessonId>/<time>/<questionId>-<n>.jpg
create table if not exists public.answer_photos (
  path text primary key check (char_length(path) <= 300),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id text not null,
  jpeg bytea not null check (octet_length(jpeg) <= 5242880),
  created_at timestamptz not null default now()
);
create index if not exists answer_photos_lesson on public.answer_photos (user_id, lesson_id);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('lesson', 'chapter', 'custom')),
  subject_id text check (char_length(subject_id) <= 32),
  chapter_id text check (char_length(chapter_id) <= 32),
  lesson_id text check (char_length(lesson_id) <= 64),
  title_bn text not null check (char_length(title_bn) between 1 and 120),
  note_bn text check (char_length(note_bn) <= 1000),
  due_date date,
  status text not null default 'pending' check (status in ('pending', 'done', 'cancelled')),
  done_at timestamptz,
  student_note text check (char_length(student_note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_target check (
    (kind = 'lesson' and subject_id is not null and chapter_id is not null and lesson_id is not null)
    or (kind = 'chapter' and subject_id is not null and chapter_id is not null and lesson_id is null)
    or (kind = 'custom' and lesson_id is null)
  ),
  constraint tasks_done check ((status = 'done') = (done_at is not null))
);
create index if not exists tasks_student_status on public.tasks (student_id, status, due_date);
drop trigger if exists tasks_touch on public.tasks;
create trigger tasks_touch before update on public.tasks for each row execute function public.touch_updated_at();

-- The AI keys the admin set on the admin page, encrypted by the server (server/settings.ts). One row.
create table if not exists public.app_settings (
  id smallint primary key default 1 check (id = 1),
  openrouter_enc text,
  sarvam_enc text,
  deepgram_enc text,
  updated_at timestamptz not null default now()
);
insert into public.app_settings (id) values (1) on conflict (id) do nothing;
alter table public.app_settings add column if not exists gemini_enc text;
alter table public.app_settings add column if not exists photo_check boolean not null default false;
-- OpenRouter models chosen on the admin page; null = the built-in default.
alter table public.app_settings add column if not exists chat_model text;
alter table public.app_settings add column if not exists grader_model text;
-- Who answers for the tutor and who grades: 'openrouter' or 'gemini' (Google AI Studio key), and the Gemini models (null = default).
alter table public.app_settings add column if not exists chat_provider text not null default 'openrouter';
alter table public.app_settings add column if not exists grader_provider text not null default 'openrouter';
alter table public.app_settings add column if not exists gemini_chat_model text;
alter table public.app_settings add column if not exists gemini_grader_model text;
-- The examiner's thinking level: low | medium | high.
alter table public.app_settings add column if not exists grader_thinking text not null default 'high';
-- Voice for every student, chosen on the admin page.
alter table public.app_settings add column if not exists stt_provider text not null default 'sarvam';
alter table public.app_settings add column if not exists voice_speed real not null default 1;
alter table public.app_settings add column if not exists deepgram_language text not null default 'multi';
-- Talking with the tutor (Gemini Live) and the question helper on the assignment page.
alter table public.app_settings add column if not exists talk_enabled boolean not null default true;
alter table public.app_settings add column if not exists question_help boolean not null default true;

-- Mentors: anyone may sign up as one and adds his own students; the admin (owner) is a mentor too and also manages mentors.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('student', 'mentor', 'admin'));
alter table public.profiles add column if not exists mentor_id uuid references public.profiles(id);
update public.profiles set mentor_id = (select id from public.profiles where role = 'admin' order by created_at limit 1)
  where role = 'student' and mentor_id is null;
alter table public.profiles drop constraint if exists profiles_student_mentor;
alter table public.profiles add constraint profiles_student_mentor check ((role = 'student') = (mentor_id is not null)) not valid;
create index if not exists profiles_mentor on public.profiles (mentor_id);
-- All lessons open to read by default (user decision 2026-12-17); a mentor may still lock one student. Runs once:
-- afterwards the default is already false and a mentor's own choice is kept.
do $$
begin
  if (select column_default from information_schema.columns
      where table_schema = 'public' and table_name = 'profiles' and column_name = 'lock_lessons') = 'true' then
    update public.profiles set lock_lessons = false;
    alter table public.profiles alter column lock_lessons set default false;
  end if;
end $$;

-- Each mentor's own AI keys and choices (same columns as app_settings, which only seeds the admin's row once).
create table if not exists public.mentor_settings (
  mentor_id uuid primary key references public.profiles(id) on delete cascade,
  openrouter_enc text,
  sarvam_enc text,
  deepgram_enc text,
  gemini_enc text,
  photo_check boolean not null default false,
  chat_model text,
  grader_model text,
  chat_provider text not null default 'openrouter',
  grader_provider text not null default 'openrouter',
  gemini_chat_model text,
  gemini_grader_model text,
  grader_thinking text not null default 'high',
  stt_provider text not null default 'sarvam',
  voice_speed real not null default 1,
  deepgram_language text not null default 'multi',
  talk_enabled boolean not null default true,
  question_help boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into public.mentor_settings (mentor_id, openrouter_enc, sarvam_enc, deepgram_enc, gemini_enc, photo_check, chat_model, grader_model,
  chat_provider, grader_provider, gemini_chat_model, gemini_grader_model, grader_thinking, stt_provider, voice_speed, deepgram_language,
  talk_enabled, question_help)
select p.id, s.openrouter_enc, s.sarvam_enc, s.deepgram_enc, s.gemini_enc, s.photo_check, s.chat_model, s.grader_model,
  s.chat_provider, s.grader_provider, s.gemini_chat_model, s.gemini_grader_model, s.grader_thinking, s.stt_provider, s.voice_speed,
  s.deepgram_language, s.talk_enabled, s.question_help
from public.app_settings s
join lateral (select id from public.profiles where role = 'admin' order by created_at limit 1) p on true
where s.id = 1
on conflict (mentor_id) do nothing;

-- What each student's AI use cost, per IST day. No limits: only for the admin to see.
-- No link to profiles: a deleted student's spending stays in the totals.
create table if not exists public.ai_usage (
  user_id uuid not null,
  day date not null,
  cost_usd numeric(10, 5) not null default 0,
  tts_chars integer not null default 0,
  chat_requests integer not null default 0,
  grade_requests integer not null default 0,
  stt_requests integer not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage add column if not exists live_sessions integer not null default 0;
alter table public.ai_usage add column if not exists decision_requests integer not null default 0;
alter table public.ai_usage add column if not exists decision_failures integer not null default 0;
create index if not exists ai_usage_day on public.ai_usage (day);
-- The mentor whose keys paid (no link either: stays after the mentor is removed).
alter table public.ai_usage add column if not exists mentor_id uuid;
update public.ai_usage u set mentor_id = p.mentor_id from public.profiles p where u.mentor_id is null and p.id = u.user_id;
create index if not exists ai_usage_mentor on public.ai_usage (mentor_id, day);
