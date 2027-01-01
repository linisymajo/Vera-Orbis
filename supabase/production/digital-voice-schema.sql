-- Optional, separately authorized Vera Change generative text coach.
-- No conversation content, API keys or audio are stored. Only quota counters.
begin;
create table public.digital_voice_quota (
 quota_key text not null check(length(quota_key)<=50),
 quota_day date not null,
 used integer not null check(used between 1 and 60),
 primary key(quota_key,quota_day)
);
alter table public.digital_voice_quota enable row level security;
revoke all on public.digital_voice_quota from public,anon,authenticated;
grant select,insert,update,delete on public.digital_voice_quota to service_role;
grant select on public.digital_entitlements to service_role;
create function public.consume_digital_voice_turn(p_user_id uuid) returns integer
 language plpgsql security invoker set search_path='' as $$
declare d date := (now() at time zone 'America/Bogota')::date; n integer;
begin
 if not exists(select 1 from public.digital_entitlements e
  where e.user_id=p_user_id and e.course_slug='vera-change-en-a1-a2'
  and e.revoked_at is null and e.expires_at>now()) then
    raise exception 'Access required' using errcode='42501';
 end if;
 -- Single transaction. If either cap is exceeded, both increments roll back.
 insert into public.digital_voice_quota as q(quota_key,quota_day,used) values('global',d,1)
 on conflict(quota_key,quota_day) do update set used=q.used+1 where q.used<60
 returning used into n;
 if n is null then raise exception 'Daily global limit' using errcode='P0001'; end if;
 n:=null;
 insert into public.digital_voice_quota as q(quota_key,quota_day,used) values(p_user_id::text,d,1)
 on conflict(quota_key,quota_day) do update set used=q.used+1 where q.used<3 returning used into n;
 if n is null then raise exception 'Daily learner limit' using errcode='P0001'; end if;
 return 3-n;
end; $$;
revoke all on function public.consume_digital_voice_turn(uuid) from public,anon,authenticated;
grant execute on function public.consume_digital_voice_turn(uuid) to service_role;
commit;
