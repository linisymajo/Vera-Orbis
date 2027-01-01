import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { scoreLesson, validLesson,calculateProgress,summarizeProgress } from '../src/lib/veraChangeCourse.js'
import { course,demoLesson } from '../src/data/veraChange.js'

test('free demo is valid, score calculated, mission requires quiz and speaking',()=>{
 assert.ok(validLesson(demoLesson))
 assert.equal(scoreLesson(demoLesson,demoLesson.questions.map(q=>q.correct)),5)
 assert.equal(scoreLesson(demoLesson,[null,null,null,null]),null)
 assert.deepEqual(calculateProgress(null,5,false),{quiz_score:5,speaking_done:false,completed:false})
 assert.deepEqual(calculateProgress({quiz_score:5},2,true),{quiz_score:5,speaking_done:true,completed:true})
 const lessons=Array.from({length:30},(_,i)=>({day:i+1,module:Math.ceil((i+1)/5)}))
 const s=summarizeProgress([{day_number:1,completed:true}],lessons)
 assert.equal(s.completed,1);assert.equal(s.next,2);assert.equal(s.modules[0].done,1)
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
  await db.exec(`create role anon;create role authenticated;create schema auth;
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
  assert.equal((await run('authenticated',a,'select * from digital_entitlements')).length,1)
  await assert.rejects(run('authenticated',c,'insert into digital_entitlements(user_id,course_slug) values($1,$2)',[c,slug]),/permission denied/)
  await assert.rejects(run('authenticated',a,'update digital_courses set price_cop=1'),/permission denied/)
  const insert='insert into digital_progress(user_id,course_slug,day_number,quiz_score,speaking_done,completed) values($1,$2,1,5,true,true)'
  await run('authenticated',a,insert,[a,slug])
  await run('authenticated',b,insert,[b,slug])
  assert.equal((await run('authenticated',a,'select * from digital_progress')).length,1)
  assert.equal((await run('authenticated',a,'select * from digital_progress where user_id=$1',[b])).length,0)
  await assert.rejects(run('authenticated',c,insert,[c,slug]),/row-level security/)
  await assert.rejects(run('authenticated',a,insert,[c,slug]),/row-level security/)
  await assert.rejects(run('authenticated',a,'update digital_progress set user_id=$1',[b]),/Progress identity|row-level security/)
  await run('authenticated',a,'update digital_progress set quiz_score=1,speaking_done=false,completed=false')
  assert.deepEqual((await run('authenticated',a,'select quiz_score,speaking_done,completed from digital_progress'))[0],{quiz_score:5,speaking_done:true,completed:true})
  await db.query('update digital_entitlements set revoked_at=now() where user_id=$1',[a])
  assert.equal((await run('authenticated',a,'select * from digital_lessons')).length,0)
  assert.equal((await run('authenticated',a,'select * from digital_progress')).length,0)
  await db.exec('update digital_courses set published=false')
  assert.deepEqual(await run('anon','','select * from digital_courses'),[])
  assert.equal((await run('authenticated',b,'select * from digital_lessons')).length,1)
 }finally{await db.close()}
})
