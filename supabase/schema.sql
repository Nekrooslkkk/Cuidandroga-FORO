-- Esquema desplegado en el proyecto Supabase del foro.
-- La cuenta administradora se asigna después de crear su usuario con Supabase Auth:
-- update public.survey_profiles p set is_admin = true
-- from auth.users u where p.id = u.id and lower(u.email) = lower('CORREO_REAL_DEL_ADMIN');

create table public.survey_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  email text,
  is_admin boolean not null default false,
  email_verification_required boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index survey_profiles_username_ci_idx on public.survey_profiles (lower(username));
create unique index survey_profiles_email_ci_idx on public.survey_profiles (lower(email)) where email is not null;

create table public.survey_config (
  id integer primary key check (id = 1),
  title text not null,
  description text not null default '',
  sections jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  answers jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.survey_profiles enable row level security;
alter table public.survey_config enable row level security;
alter table public.survey_responses enable row level security;

grant select on public.survey_profiles to authenticated;
grant select on public.survey_config to anon, authenticated;
grant insert, update, delete on public.survey_config to authenticated;
grant select, insert on public.survey_responses to authenticated;

create policy "Users read own survey profile" on public.survey_profiles
for select to authenticated using ((select auth.uid()) = id);

create policy "Anyone can read survey" on public.survey_config
for select to anon, authenticated using (true);

create policy "Admins update survey" on public.survey_config
for update to authenticated
using (exists (select 1 from public.survey_profiles p where p.id = (select auth.uid()) and p.is_admin))
with check (exists (select 1 from public.survey_profiles p where p.id = (select auth.uid()) and p.is_admin));

create policy "Admins insert survey" on public.survey_config
for insert to authenticated
with check (exists (select 1 from public.survey_profiles p where p.id = (select auth.uid()) and p.is_admin));

create policy "Admins delete survey" on public.survey_config
for delete to authenticated
using (exists (select 1 from public.survey_profiles p where p.id = (select auth.uid()) and p.is_admin));

create policy "Users submit one response" on public.survey_responses
for insert to authenticated
with check ((select auth.uid()) = user_id and not exists (select 1 from public.survey_responses r where r.user_id = (select auth.uid())));

create policy "Users and admins read responses" on public.survey_responses
for select to authenticated
using ((select auth.uid()) = user_id or exists (select 1 from public.survey_profiles p where p.id = (select auth.uid()) and p.is_admin));

create function public.create_survey_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.survey_profiles (id, username, email)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(new.email, '@', 1)), new.email);
  return new;
end;
$$;
revoke all on function public.create_survey_profile() from public, anon, authenticated;

create trigger on_auth_user_created_survey_profile
after insert on auth.users for each row execute procedure public.create_survey_profile();

insert into public.survey_config (id, title, description, sections)
values (1,
  'Encuesta sobre estrés académico y uso de medicamentos en estudiantes de Derecho',
  'Esta encuesta tiene fines exclusivamente académicos. Su objetivo es conocer la percepción del estrés académico y el posible uso de medicamentos entre estudiantes de Derecho. La respuesta se asocia a tu cuenta para evitar respuestas duplicadas y permitir su revisión por el equipo administrador. No es anónima. La encuesta es realizada por estudiantes de la carrera de Periodismo UNAB.',
  '[]'::jsonb
);
