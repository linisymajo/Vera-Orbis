# Phase 2 — Programs, Vera Digital and commercial workspace

Prepared January 1, 2027, after the Phase 1 Pages deployment. This branch is for
review, not an instruction to merge, apply migrations or modify production data.

## Implemented
- Public /programas/ and /digital/ pages, responsive brand styling, metadata,
  sitemap, desktop/mobile links and home entry points. Method and Experiences
  remain accessible through mobile navigation, footer and existing home links.
- Approved individual base price: COP 55,000/hour. No package discounts or
  package-specific prices are inferred. Groups and companies request quotations;
  availability and final conditions are confirmed before contracting.
- Free orientation opens the existing honest WhatsApp handoff. The visitor
  decides whether to send; no booking or automatic CRM registration is claimed.
- Three original interactive free samples with nine questions and explanations:
  Everyday English, Grammar Made Simple, English for Travelers. Full collections,
  checkout, protected delivery and price are not yet available or represented
  as being purchasable. No student records are collected by the exercises.
- Teacher CRM uses the existing teacher-owned lead table. Stage, next follow-up
  (Colombia time), notes, search, filters, priority order and WhatsApp links.
  Summary is scoped to loaded records (up to the 100 most recent). Converted
  and pending-payment status are not financial receipts. Mutations require an
  actual returned row before indicating success; failures retain values.
- No Supabase migration or server configuration change is required by this
  frontend PR; compatibility with the production schema must be verified before
  the private CRM is used with real records. No actual messages, charges, leads,
  enrollments or payments are created in tests.

## Remaining acceptance gates
1. Review production page deployment and Phase 2 PR CI, then authorize release.
2. Connect the correct Supabase project via an authorized connector. Verify
   schema, policies, storage and backup privately. Test distinct synthetic
   authorized teacher and student accounts before touching actual data.
3. Apply reviewed migration 0033 only if required and approved after verification.
   Reconcile financial and academic records with agreements, attendance and
   receipts. Do not migrate real data blindly.
4. Design a server-only, consent-based public intake with exact approved origins,
   anti-abuse/rate limiting, idempotency, restricted owner mapping, privacy policy,
   no anonymous SELECT/INSERT grants on leads and a real end-to-end receipt.
   Until then, the manual WhatsApp channel is the only handoff; the CRM is manual.
5. Prepare and editorially review full digital workbooks, confirm pricing, tax
   and refund conditions, payment provider and secure private delivery. Do not
   commit paid payloads or secrets to a public repository; payment success must
   come from verified server-side provider receipt, not a client-side click.
6. Preserve existing 18+ admission gating. Review repository visibility and Pages
   entitlement before changing it; this PR does not change access or billing.

## Verification
- Private CRM utilities and digital exercises: deterministic unit tests.
- Existing access and public web regression tests.
- Isolated public browser test (remote requests blocked): layout at several
  widths, existing conversion flows, programs CTA, all three interactive samples.
- Production-shaped build requires only synthetic publishable-shaped config in
  local verification; actual secrets are never copied into code.
