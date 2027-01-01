# Phase 1 — Vera Orbis stability and conversion

Prepared 2027-01-01 on a separate review branch. No production deployment,
repository visibility change, real contact submission or Supabase data mutation
is part of this work.

## Implemented
- Dedicated language-card CSS with constrained grid tracks, responsive columns,
  properly sized images, visible actions, keyboard-operable card flips and
  reduced motion. Other public pages retain their original brand and layout.
- Clear primary free orientation CTA; current 2027 rates requested during
  orientation rather than inventing a price list. Remove unverified level and
  exam preparation guarantees, and mark the newsletter as in preparation.
- Orientation, corporate and newsletter requests now prepare an explicit
  WhatsApp handoff. Closing the form does not mean a lead, booking or email
  subscription was received. The form no longer stores personal details in
  localStorage or posts to unverified Sales Engine routes. The actual sending
  action is performed by the visitor inside WhatsApp.
- Finance presentation differentiates unavailable records from zero balances,
  filters available sessions by active package status, and constrains the
  payment query to the signed-in student's ID. No balances are recalculated
  in the database. Migration 0033 proposes restoration of the student-scoped
  payment view, with admission checks and no private notes or references. Do
  not apply it without verifying the target schema and backup.
- Preserve the original founder video in media/source; remove two byte-identical
  redundant copies from the current tree and publish only the existing web MP4.
  Video preload is disabled. The original still exists in Git history; history
  is not rewritten. Update copyright year, sitemap and robots policy (robots
  policy is not authentication).
- Add focused tests and public-site PR verification; gate Pages build on focused
  Node tests. No service credentials are needed by the public browser checks.

## Deployment and real-data checklist
1. Confirm actual offers, levels, tariff table by package and admission/territory
   policy with the founder. The current adult-only admission enforcement is
   unchanged. No new pricing, date commitments or service guarantees assumed.
2. Review CI and the PR; deploy via the existing approved Pages workflow only
   after approval. Validate the public URLs and both synthetic student/staff
   accounts. Confirm WhatsApp message receipt with a deliberate synthetic test
   agreed with the founder. No real messages were sent by automated tests.
3. Verify Supabase access, actual schema and owner roles; take a verified backup.
   Review 0033 and run it in staging against the real schema first; verify
   anonymous and cross-student denial with distinct approved test accounts,
   then confirm the student view in production if authorized.
4. Run supabase/diagnostics/phase1-finance-review.sql privately on the verified
   database. The query only reads. Reconcile each package against agreement,
   actual recorded attendance/durations, bonus sessions, confirmed receipts
   and refunds. Do not convert payment statuses into confirmed bank receipts or
   auto-adjust class consumption. Save a reconciliation plan for founder
   approval before any writes.
5. Establish server-side prospect and newsletter storage, explicit consent,
   spam/rate-limit safeguards, deduplication, confirmation and a staff-only CRM.
   Until deployed and verified, WhatsApp is the honest interim contact channel.
   Older local-only lead data cannot be recovered centrally from this repository.
6. Before privatizing the repo, verify GitHub Pages plan and custom-domain
   support, review existing deployment configuration and test access. Scan full
   secret history and rotate actual affected secrets if any. Initial tracked
   text pattern scan found only documentation/test placeholders for searched
   credential types; it is not a historical or comprehensive secret audit.
7. Require the isolated regression suite to pass before publishing. The old
   invitation transport test now supplies explicit adult verification and also
   checks that unverified invitations cannot reach the backend. Verify all
   signed-in workflows against the authorized test environment.

## Local verification
The browser test uses synthetic data and blocks external network requests.
The production build uses a synthetic publishable-shaped key only; no live
services are called. Material/AI inference gates remain unchanged.
