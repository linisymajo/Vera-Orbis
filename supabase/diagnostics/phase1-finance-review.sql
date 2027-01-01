-- Run ONLY after confirming the target project, with authorized staff access.
-- Read-only: produces private operational data, not for public sharing.
-- The result is a review queue, not an instruction to alter balances.
begin read only;
select to_regclass('public.student_payment_summary') as payment_summary_view,
       to_regclass('public.payments') as payments_table,
       to_regclass('public.student_packages') as assignments_table;
-- Package allowances are assigned class counts, not an inference from payments.
select sp.assignment_id, sp.student_id, sp.teacher_id, sp.status,
       p.class_count as assigned_classes, p.duration_minutes,
       sp.classes_consumed as recorded_consumption,
       case when sp.status = 'active' then greatest(0, p.class_count - sp.classes_consumed) else 0 end as available_classes,
       sp.classes_consumed > p.class_count as consumption_requires_review
from public.student_packages sp
join public.packages p on p.id = sp.package_id and p.teacher_id = sp.teacher_id
order by sp.student_id, sp.purchased_at;
-- Payment records by status; partial is deliberately not assumed to be received cash.
select teacher_id, student_id, assignment_id, currency, status,
       count(*) as record_count, sum(amount) as recorded_amount
from public.payments
group by teacher_id, student_id, assignment_id, currency, status
order by student_id, assignment_id, currency, status;
-- Attendance is evidence; class duration and package allocation must be reconciled
-- with the agreed contract, cancellations, bonuses and actual payment receipts.
select ca.student_id, ca.status, count(*) as attendance_records
from public.class_attendance ca
group by ca.student_id, ca.status
order by ca.student_id, ca.status;
rollback;
