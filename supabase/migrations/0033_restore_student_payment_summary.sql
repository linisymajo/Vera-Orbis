-- Restore the student payment projection expected by the existing campus.
-- Apply only after authorized target schema inspection and a verified backup.
-- This migration never edits a payment, package, profile or attendance record.
begin;
create or replace view public.student_payment_summary
with (security_invoker = false, security_barrier = true) as
select p.id, p.student_id, p.assignment_id, p.amount, p.currency, p.status, p.paid_at, p.created_at
from public.payments p
where p.student_id = (select auth.uid())
  and (select public.student_has_academic_access(auth.uid()));
revoke all on public.student_payment_summary from public, anon, authenticated;
grant select on public.student_payment_summary to authenticated;
commit;
