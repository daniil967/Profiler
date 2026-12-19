create extension if not exists pgcrypto;

create table if not exists public.bw_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  role text not null default 'employee' check (role in ('employee','admin')),
  onboarding_stage text not null default 'welcome',
  login_count integer not null default 0 check (login_count >= 0),
  last_login_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.bw_assessments (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.bw_profiles(id) on delete cascade,
  answers jsonb not null, category_scores jsonb not null, assessment_version text not null default 'mvp-1',
  created_at timestamptz not null default now()
);
create table if not exists public.bw_preferences (
  user_id uuid primary key references public.bw_profiles(id) on delete cascade,
  focus_areas text[] not null default '{}', drains text[] not null default '{}', restores text[] not null default '{}', improvements text[] not null default '{}', private_note text,
  updated_at timestamptz not null default now(), check (cardinality(focus_areas) <= 2)
);
create table if not exists public.bw_practice_sessions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.bw_profiles(id) on delete cascade,
  practice_id text not null, status text not null check(status in ('started','completed','stopped')),
  before_state text, after_state text, repeat_preference text, started_at timestamptz not null default now(), completed_at timestamptz,
  unique(user_id, id)
);
create table if not exists public.bw_tree_progress (
  user_id uuid primary key references public.bw_profiles(id) on delete cascade,
  qualified_completion_count integer not null default 0 check (qualified_completion_count >= 0), current_stage text not null default 'Beginning', updated_at timestamptz not null default now()
);
create table if not exists public.bw_audit_log (
  id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users(id) on delete set null, action text not null, target_type text not null, target_id uuid, metadata jsonb not null default '{}', created_at timestamptz not null default now()
);
alter table public.bw_profiles enable row level security; alter table public.bw_assessments enable row level security; alter table public.bw_preferences enable row level security; alter table public.bw_practice_sessions enable row level security; alter table public.bw_tree_progress enable row level security; alter table public.bw_audit_log enable row level security;

create or replace function public.bw_is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.bw_profiles where id=auth.uid() and role='admin'); $$;
create or replace function public.bw_handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.bw_profiles(id,email) values(new.id,coalesce(new.email,'')) on conflict(id) do update set email=excluded.email; insert into public.bw_preferences(user_id) values(new.id) on conflict do nothing; insert into public.bw_tree_progress(user_id) values(new.id) on conflict do nothing; return new; end; $$;
drop trigger if exists bw_on_auth_user_created on auth.users;
create trigger bw_on_auth_user_created after insert on auth.users for each row execute procedure public.bw_handle_new_user();

create policy bw_profile_self on public.bw_profiles for select using(id=auth.uid());
create policy bw_profile_admin on public.bw_profiles for select using(public.bw_is_admin());
create or replace function public.bw_prevent_privilege_escalation() returns trigger language plpgsql security definer set search_path=public as $$ begin if old.role is distinct from new.role and not public.bw_is_admin() then raise exception 'role_change_not_allowed'; end if; return new; end; $$;
drop trigger if exists bw_prevent_privilege_escalation on public.bw_profiles;
create trigger bw_prevent_privilege_escalation before update on public.bw_profiles for each row execute procedure public.bw_prevent_privilege_escalation();
create policy bw_profile_self_update on public.bw_profiles for update using(id=auth.uid()) with check(id=auth.uid());
create policy bw_assessment_self on public.bw_assessments for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy bw_preferences_self on public.bw_preferences for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy bw_sessions_self on public.bw_practice_sessions for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy bw_tree_self on public.bw_tree_progress for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy bw_audit_admin_insert on public.bw_audit_log for insert with check(actor_id=auth.uid() and public.bw_is_admin());
create policy bw_audit_admin_read on public.bw_audit_log for select using(public.bw_is_admin());

revoke all on public.bw_assessments from anon; revoke all on public.bw_preferences from anon; revoke all on public.bw_practice_sessions from anon; revoke all on public.bw_tree_progress from anon; revoke all on public.bw_audit_log from anon;

