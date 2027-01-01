import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

test('payment summary never exposes another learner, private notes or an unapproved learner', async () => {
  const db = new PGlite()
  const a = '00000000-0000-4000-8000-000000000001'
  const b = '00000000-0000-4000-8000-000000000002'
  const pending = '00000000-0000-4000-8000-000000000003'
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
      $$;
      grant usage on schema auth to authenticated, anon;
      create table public.payments(id uuid default gen_random_uuid(), student_id uuid, assignment_id uuid,
        amount numeric, currency text, status text, paid_at timestamptz, created_at timestamptz default now(),
        reference text, notes text, teacher_id uuid);
      alter table public.payments enable row level security;
      revoke all on public.payments from public, anon, authenticated;
      create function public.student_has_academic_access(user_id uuid) returns boolean
      language sql stable as $$select user_id in ('${a}'::uuid,'${b}'::uuid)$$;
      insert into public.payments(student_id, amount, currency, status, notes)
      values ('${a}', 100, 'COP', 'received', 'private A'), ('${b}', 200, 'COP', 'pending', 'private B'),
             ('${pending}', 300, 'COP', 'received', 'private pending');
    `)
    const sql = await readFile(new URL('../supabase/migrations/0033_restore_student_payment_summary.sql', import.meta.url), 'utf8')
    await db.exec(sql)
    await db.exec(sql) // Safe to rerun against the same projection.
    const readAs = (role, who) => db.transaction(async tx => {
      await tx.exec('set local role ' + role)
      await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [who])
      return (await tx.query('select * from public.student_payment_summary')).rows
    })
    const own = await readAs('authenticated', a)
    assert.equal(own.length, 1)
    assert.equal(own[0].student_id, a)
    assert.equal(own[0].status, 'received')
    assert.equal(Object.hasOwn(own[0], 'notes'), false)
    assert.equal(Object.hasOwn(own[0], 'reference'), false)
    assert.equal(Object.hasOwn(own[0], 'teacher_id'), false)
    const other = await readAs('authenticated', b)
    assert.equal(other.length, 1)
    assert.equal(other[0].student_id, b)
    assert.deepEqual(await readAs('authenticated', pending), [])
    await assert.rejects(readAs('anon', a), /permission denied/)
    assert.equal((await db.query('select count(*)::int as n from public.payments')).rows[0].n, 3)
  } finally {
    await db.close()
  }
})
