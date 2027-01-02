-- Pre-rendered synthetic English speech. Public demo only lives in Git;
-- paid MP3s are inserted privately and require the existing active entitlement.
begin;
create table public.digital_audio (
 course_slug text not null,
 day_number smallint not null,
 clip_key text not null check (clip_key in ('phrase-1','phrase-2','phrase-3','phrase-4','phrase-5','phrase-6','phrase-7','phrase-8','dialogue','reading','role-1','role-2','role-3')),
 mp3_base64 text not null check (length(mp3_base64) between 1000 and 600000),
 primary key(course_slug,day_number,clip_key),
 foreign key(course_slug,day_number) references public.digital_lessons(course_slug,day_number) on delete restrict
);
alter table public.digital_audio enable row level security;
revoke all on public.digital_audio from public,anon,authenticated;
grant select on public.digital_audio to authenticated;
create policy "Entitled learners read audio" on public.digital_audio for select to authenticated
 using (exists(select 1 from public.digital_entitlements e where e.user_id=(select auth.uid()) and e.course_slug=digital_audio.course_slug));
commit;
