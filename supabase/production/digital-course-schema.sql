-- Vera Change digital course. Proposed additive production migration.
-- No real records, existing views, enrollment transitions, balances or auth settings are changed.
-- Paid curriculum is intentionally NOT in this public repository.
begin;
create table public.digital_courses (
  slug text primary key check (slug ~ '^[a-z0-9-]{3,64}$'),
  title text not null check (length(title) between 1 and 120),
  price_cop integer check (price_cop is null or price_cop > 0),
  access_days smallint not null default 90 check(access_days between 1 and 365),
  published boolean not null default false,
  check (not published or price_cop is not null)
);
create table public.digital_entitlements (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null references public.digital_courses(slug) on delete restrict,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  expires_at timestamptz not null default (now()+interval '90 days'),
  primary key(user_id,course_slug),
  check(revoked_at is null or revoked_at >= granted_at),
  check(expires_at>granted_at)
);
create table public.digital_lessons (
  course_slug text not null references public.digital_courses(slug) on delete restrict,
  day_number smallint not null check(day_number between 1 and 30),
  module_number smallint not null check(module_number between 1 and 6),
  title text not null check(length(title) between 1 and 120),
  content jsonb not null check(jsonb_typeof(content)='object'),
  primary key(course_slug,day_number),
  check(module_number=((day_number-1)/5)+1)
);
create table public.digital_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  day_number smallint not null,
  quiz_score smallint not null check(quiz_score between 0 and 10),
  speaking_done boolean not null default false,
  completed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key(user_id,course_slug,day_number),
  foreign key(course_slug,day_number) references public.digital_lessons(course_slug,day_number) on delete restrict,
  check(not completed or (quiz_score>=8 and speaking_done))
);
alter table public.digital_courses enable row level security;
alter table public.digital_entitlements enable row level security;
alter table public.digital_lessons enable row level security;
alter table public.digital_progress enable row level security;
revoke all on public.digital_courses,public.digital_entitlements,public.digital_lessons,public.digital_progress from public,anon,authenticated;
grant select on public.digital_courses to anon,authenticated;
grant select on public.digital_entitlements,public.digital_lessons to authenticated;
grant select,insert,update on public.digital_progress to authenticated;
create policy "Only published course offers" on public.digital_courses for select to anon,authenticated using(published);
-- No client can create, revoke or alter an entitlement. Manual owner activation
-- must confirm actual payment, email, adult admission and eligible service region.
create policy "Own active digital access" on public.digital_entitlements for select to authenticated
  using (user_id=(select auth.uid()) and revoked_at is null and expires_at>now()
    and not coalesce((select auth.jwt()->>'is_anonymous')::boolean,false)
    and exists(select 1 from public.adult_admissions a where a.user_id=(select auth.uid()) and a.verified_at is not null));
create policy "Entitled learners read private lessons" on public.digital_lessons for select to authenticated
  using(exists(select 1 from public.digital_entitlements e where e.user_id=(select auth.uid()) and e.course_slug=digital_lessons.course_slug and e.revoked_at is null));
create policy "Own entitled progress read" on public.digital_progress for select to authenticated
  using(user_id=(select auth.uid()) and exists(select 1 from public.digital_entitlements e where e.user_id=(select auth.uid()) and e.course_slug=digital_progress.course_slug and e.revoked_at is null));
create policy "Own entitled progress insert" on public.digital_progress for insert to authenticated
  with check(user_id=(select auth.uid()) and exists(select 1 from public.digital_entitlements e where e.user_id=(select auth.uid()) and e.course_slug=digital_progress.course_slug and e.revoked_at is null));
create policy "Own entitled progress update" on public.digital_progress for update to authenticated
  using(user_id=(select auth.uid()) and exists(select 1 from public.digital_entitlements e where e.user_id=(select auth.uid()) and e.course_slug=digital_progress.course_slug and e.revoked_at is null))
  with check(user_id=(select auth.uid()) and exists(select 1 from public.digital_entitlements e where e.user_id=(select auth.uid()) and e.course_slug=digital_progress.course_slug and e.revoked_at is null));
create index digital_progress_lesson_fk_idx on public.digital_progress(course_slug,day_number);
create index digital_entitlements_course_fk_idx on public.digital_entitlements(course_slug);
-- Preserve the learner's best score and completed speaking milestone across devices.
create function public.digital_progress_preserve() returns trigger language plpgsql
  security invoker set search_path='' as $$
begin
  if tg_op='UPDATE' then
  if new.user_id<>old.user_id or new.course_slug<>old.course_slug or new.day_number<>old.day_number then
    raise exception 'Progress identity cannot change';
  end if;
  new.quiz_score=greatest(old.quiz_score,new.quiz_score);
  new.speaking_done=old.speaking_done or new.speaking_done;
  end if;
  new.completed=new.quiz_score>=8 and new.speaking_done;
  new.completed_at=case when not new.completed then null when tg_op='UPDATE' and old.completed then old.completed_at else now() end;
  new.updated_at=now();
  return new;
end;
$$;
revoke all on function public.digital_progress_preserve() from public,anon,authenticated;
create trigger digital_progress_preserve before insert or update on public.digital_progress
  for each row execute function public.digital_progress_preserve();
-- Optional personal writing, reflection and goals are not visible to other users.
create table public.digital_journal (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  day_number smallint not null,
  writing text not null default '' check(char_length(writing)<=1500),
  reflection text not null default '' check(char_length(reflection)<=1500),
  confidence smallint check(confidence between 1 and 5),
  updated_at timestamptz not null default now(),
  primary key(user_id,course_slug,day_number),
  foreign key(course_slug,day_number) references public.digital_lessons(course_slug,day_number) on delete restrict
);
create table public.digital_study_profile (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null references public.digital_courses(slug) on delete restrict,
  weekly_goal smallint not null default 5 check(weekly_goal between 1 and 7),
  personal_goal text not null default '' check(char_length(personal_goal)<=300),
  final_score smallint not null default 0 check(final_score between 0 and 9),
  updated_at timestamptz not null default now(),
  primary key(user_id,course_slug)
);
alter table public.digital_journal enable row level security;
alter table public.digital_study_profile enable row level security;
revoke all on public.digital_journal,public.digital_study_profile from public,anon,authenticated;
grant select,insert,update,delete on public.digital_journal,public.digital_study_profile to authenticated;
create policy "Own active learner journal" on public.digital_journal for all to authenticated
 using (user_id=(select auth.uid()) and exists(select 1 from public.digital_entitlements e where e.user_id=(select auth.uid()) and e.course_slug=digital_journal.course_slug))
 with check (user_id=(select auth.uid()) and exists(select 1 from public.digital_entitlements e where e.user_id=(select auth.uid()) and e.course_slug=digital_journal.course_slug));
create policy "Own active learner goals" on public.digital_study_profile for all to authenticated
 using (user_id=(select auth.uid()) and exists(select 1 from public.digital_entitlements e where e.user_id=(select auth.uid()) and e.course_slug=digital_study_profile.course_slug))
 with check (user_id=(select auth.uid()) and exists(select 1 from public.digital_entitlements e where e.user_id=(select auth.uid()) and e.course_slug=digital_study_profile.course_slug));
create index digital_journal_lesson_idx on public.digital_journal(course_slug,day_number);
create index digital_study_profile_course_idx on public.digital_study_profile(course_slug);
create function public.digital_profile_preserve() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.user_id<>old.user_id or new.course_slug<>old.course_slug then raise exception 'Profile identity cannot change'; end if;
 new.final_score=greatest(new.final_score,old.final_score);
 new.updated_at=now();
 return new;
end; $$;
revoke all on function public.digital_profile_preserve() from public,anon,authenticated;
create trigger digital_profile_preserve before update on public.digital_study_profile for each row execute function public.digital_profile_preserve();
commit;
