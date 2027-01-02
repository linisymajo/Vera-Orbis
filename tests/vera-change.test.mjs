import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { scoreLesson, validLesson,calculateProgress,summarizeProgress,rhythm } from '../src/lib/veraChangeCourse.js'
import { course,demoLesson } from '../src/data/veraChange.js'

test('free demo is valid, score calculated, mission requires quiz and speaking',()=>{
 assert.ok(validLesson(demoLesson))
 assert.equal(scoreLesson(demoLesson,demoLesson.questions.map(q=>q.correct)),10)
 assert.equal(scoreLesson(demoLesson,[null,null,null,null]),null)
 assert.deepEqual(calculateProgress(null,10,false),{quiz_score:10,speaking_done:false,completed:false})
 assert.deepEqual(calculateProgress({quiz_score:10},2,true),{quiz_score:10,speaking_done:true,completed:true})
 const lessons=Array.from({length:30},(_,i)=>({day:i+1,module:Math.ceil((i+1)/5)}))
 const s=summarizeProgress([{day_number:1,completed:true}],lessons)
 assert.equal(s.completed,1);assert.equal(s.next,2);assert.equal(s.modules[0].done,1)
 const r=rhythm([{completed:true,completed_at:'2027-01-01T14:00:00Z'}],new Date('2027-01-01T15:00:00Z'));assert.equal(r.streak,1);assert.equal(r.week,1)
})

test('Vera Change paid lessons and learner progress require own active entitlement and verified adult admission',async()=>{
 const db=new PGlite()
 const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002',c='00000000-0000-4000-8000-000000000003',pending='00000000-0000-4000-8000-000000000004'
 const slug=course.slug
 const run=(role,id,sql,args=[])=>db.transaction(async tx=>{
   await tx.exec('set local role '+role)
   await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[id])
   return (await tx.query(sql,args)).rows
 })
 try{
  await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;
  create table auth.users(id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
  create function auth.jwt() returns jsonb language sql stable as $$select '{}'::jsonb$$;
  grant usage on schema auth to authenticated,anon;
  create table public.adult_admissions(user_id uuid primary key,verified_at timestamptz);
  alter table public.adult_admissions enable row level security;
  grant select on public.adult_admissions to authenticated;
  create policy own on public.adult_admissions for select to authenticated using(user_id=auth.uid());
  insert into auth.users values ('${a}'),('${b}'),('${c}'),('${pending}');
  insert into public.adult_admissions values ('${a}',now()),('${b}',now()),('${c}',now()),('${pending}',null);`)
  await db.exec(await readFile(new URL('../supabase/production/digital-course-schema.sql',import.meta.url),'utf8'))
  await db.query('insert into digital_courses(slug,title,price_cop,published) values($1,$2,99900,true)',[slug,'Vera Change'])
  await db.query('insert into digital_lessons values($1,1,1,$2,$3)',[slug,'Private lesson',JSON.stringify({private:'fixture'})])
  for(const id of [a,b,pending])await db.query('insert into digital_entitlements(user_id,course_slug)values($1,$2)',[id,slug])
  assert.equal((await run('anon','','select * from digital_courses')).length,1)
  await assert.rejects(run('anon','','select * from digital_lessons'),/permission denied/)
  assert.equal((await run('authenticated',a,'select * from digital_lessons')).length,1)
  assert.equal((await run('authenticated',c,'select * from digital_lessons')).length,0)
  assert.equal((await run('authenticated',pending,'select * from digital_lessons')).length,0)
  await db.exec(await readFile(new URL('../supabase/production/digital-audio-schema.sql',import.meta.url),'utf8'))
  await db.query("insert into digital_audio values($1,1,'phrase-1',$2)",[slug,'A'.repeat(2000)])
  await assert.rejects(run('anon','','select * from digital_audio'),/permission denied/)
  assert.equal((await run('authenticated',a,'select clip_key from digital_audio')).length,1)
  assert.equal((await run('authenticated',c,'select * from digital_audio')).length,0)
  assert.equal((await run('authenticated',pending,'select * from digital_audio')).length,0)
  await assert.rejects(run('authenticated',a,"update digital_audio set mp3_base64='invalid'"),/permission denied/)
  await db.exec(await readFile(new URL('../supabase/production/digital-audio-natural-schema.sql',import.meta.url),'utf8'))
  await db.query("insert into digital_audio_natural values($1,1,'phrase-1',$2)",[slug,'A'.repeat(2000)])
  await assert.rejects(run('anon','','select * from digital_audio_natural'),/permission denied/)
  assert.equal((await run('authenticated',a,'select clip_key from digital_audio_natural')).length,1)
  assert.equal((await run('authenticated',c,'select * from digital_audio_natural')).length,0)
  assert.equal((await run('authenticated',pending,'select * from digital_audio_natural')).length,0)
  await assert.rejects(run('authenticated',a,"update digital_audio_natural set mp3_base64='invalid'"),/permission denied/)

  assert.equal((await run('authenticated',a,'select * from digital_entitlements')).length,1)
  await assert.rejects(run('authenticated',c,'insert into digital_entitlements(user_id,course_slug) values($1,$2)',[c,slug]),/permission denied/)
  await assert.rejects(run('authenticated',a,'update digital_courses set price_cop=1'),/permission denied/)
  const insert='insert into digital_progress(user_id,course_slug,day_number,quiz_score,speaking_done,completed) values($1,$2,1,10,true,true)'
  await run('authenticated',a,insert,[a,slug])
  await run('authenticated',b,insert,[b,slug])
  assert.equal((await run('authenticated',a,'select * from digital_progress')).length,1)
  assert.equal((await run('authenticated',a,'select * from digital_progress where user_id=$1',[b])).length,0)
  await assert.rejects(run('authenticated',c,insert,[c,slug]),/row-level security/)
  await assert.rejects(run('authenticated',a,insert,[c,slug]),/row-level security/)
  await assert.rejects(run('authenticated',a,'update digital_progress set user_id=$1',[b]),/Progress identity|row-level security/)
  await run('authenticated',a,'update digital_progress set quiz_score=1,speaking_done=false,completed=false')
  assert.deepEqual((await run('authenticated',a,'select quiz_score,speaking_done,completed from digital_progress'))[0],{quiz_score:10,speaking_done:true,completed:true})
  await run('authenticated',a,'insert into digital_journal(user_id,course_slug,day_number,writing) values($1,$2,1,$3)',[a,slug,'Own entry'])
  await run('authenticated',a,'insert into digital_study_profile(user_id,course_slug,weekly_goal,final_score) values($1,$2,3,8)',[a,slug])
  assert.equal((await run('authenticated',b,'select * from digital_journal')).length,0)
  assert.equal((await run('authenticated',b,'select * from digital_study_profile')).length,0)
  await assert.rejects(run('authenticated',c,'insert into digital_journal(user_id,course_slug,day_number) values($1,$2,1)',[c,slug]),/row-level security/)
  await assert.rejects(run('authenticated',b,'insert into digital_study_profile(user_id,course_slug,weekly_goal) values($1,$2,7)',[c,slug]),/row-level security/)
  await run('authenticated',a,'update digital_study_profile set final_score=0,weekly_goal=4')
  assert.equal((await run('authenticated',a,'select final_score from digital_study_profile'))[0].final_score,8)
  await db.query('update digital_entitlements set revoked_at=now() where user_id=$1',[a])
  assert.equal((await run('authenticated',a,'select * from digital_lessons')).length,0)
  assert.equal((await run('authenticated',a,'select * from digital_audio')).length,0)
  assert.equal((await run('authenticated',a,'select * from digital_audio_natural')).length,0)
  assert.equal((await run('authenticated',a,'select * from digital_progress')).length,0)
  assert.equal((await run('authenticated',a,'select * from digital_journal')).length,0)
  assert.equal((await run('authenticated',a,'select * from digital_study_profile')).length,0)
  await db.exec(await readFile(new URL('../supabase/production/digital-voice-schema.sql',import.meta.url),'utf8'))
  await assert.rejects(run('authenticated',b,'select public.consume_digital_voice_turn($1)',[b]),/permission denied/)
  await assert.rejects(run('authenticated',b,'select * from public.digital_voice_quota'),/permission denied/)
  for(let i=0;i<3;i++){const q=await run('service_role',b,'select public.consume_digital_voice_turn($1) remaining',[b]);assert.equal(q[0].remaining,2-i)}
  await assert.rejects(run('service_role',b,'select public.consume_digital_voice_turn($1)',[b]),/Daily learner limit/)
  const global=await db.query("select used from digital_voice_quota where quota_key='global'")
  assert.equal(global.rows[0].used,3)
  await db.exec('update digital_courses set published=false')
  assert.deepEqual(await run('anon','','select * from digital_courses'),[])
  assert.equal((await run('authenticated',b,'select * from digital_lessons')).length,1)
  await db.query("update digital_entitlements set granted_at=now()-interval '2 days',expires_at=now()-interval '1 day' where user_id=$1",[b])
  assert.equal((await run('authenticated',b,'select * from digital_lessons')).length,0)
 }finally{await db.close()}
})
