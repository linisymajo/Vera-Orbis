# Vera Change — lanzamiento y operación
Experience: English for Real Life · A1–A2 · adultos 18+ · aprendizaje autónomo.
30 missions, six 5-day stages, 120 expressions, 30 dialogues, 150 interactive
questions, 30 speaking tasks, search-based vocabulary and account progress.
Mission completion requires at least 4/5 self-practice answers and learner
confirmation of the speaking task. No formal proficiency certificate.

## Shipping checklist
- Validate the 30-item private curriculum; the production schema and synthetic
  demo are public, but the purchased lessons **never** belong in the public Git
  tree, static build, logs or issue/PR content.
- Run isolated PGlite access tests and browser tests with synthetic users.
- With the owner's authorization, apply the reviewed additive SQL
  `supabase/production/digital-course-schema.sql` to the production project;
  insert the private curriculum via an authorized database operator.
- Start with `published=false` and `price_cop=null`. Verify 30 unique lesson
  rows, RLS, no new grants to existing tables, and zero entitlements initially.
- Review PR CI and deploy the front end; inspect the public demo and sign-in.
- Confirm actual price, access duration/conditions, eligible service regions,
  payment method and support expectations with the business owner. Set the
  course's price and publish the offer only after course readiness and approval.
- The WhatsApp CTA is an inquiry, not a checkout/payment or an entitlement.
  Do not advertise automatic access, native-speaker audio or AI pronunciation.
- Unpublishing the catalog immediately hides the price from prospective buyers;
  it does not revoke customers' entitlements. Do not delete existing purchases.

## Buyer journey
1. Visitor opens `/digital/change/` and explores the no-login sample
   `/digital/change/?demo=1`.
2. Visitor requests access by WhatsApp; owner provides price and written rules
   (eligible regions, adult-only, access term, support/refund terms, payment).
3. Buyer creates/verifies their existing Vera account. Account creation is not
   proof of purchase. Confirm receipt of actual payment and identity/account
   email, and complete existing adult-admission procedure. Where manual
   admission is needed, perform an owner-authorized verification of the
   actual buyer following the existing admissions requirements; never
   override those requirements, grant staff roles or change unrelated users.
4. Authorized database operator checks exactly one confirmed email, actual
   user UUID and a verified adult admission. Then, on the owner's explicit
   instruction, grants precisely this course to precisely this user. Never
   grant access based on a signup or unverified screenshot, never share an
   administrative or service-role API key. For an already active entitlement,
   avoid duplicate work; reactivation after revocation is a separate decision.
5. Buyer enters `/digital/change/?aula=1`. They use Learn, Listen, Practice,
   Speak, navigate the 30 missions and keep their progress on their account.

No student records or existing balances should be edited to create an
entitlement. Payment reconciliation remains a manual business operation.
Audio is synthesized on supported devices using local English voices; transcript
is always available. No microphone data is recorded or sent.

## Launch communication
Demonstrate the free mission (including the interactive quiz) before collecting
payments. Use the approved unique price only. Publish an organic demo video or
screen recording, invite buyers to the free lesson and give one clear purchase
CTA. Avoid invented scarcity, guarantees of fluency or false testimonials.

## Product roadmap
1. Measure free demo engagement and purchase inquiries; watch repeated friction
   during onboarding. Collect actual buyer feedback, not fabricated reviews.
2. Add recorded original dialogues with licensed human voices and variants,
   listening comprehension and pronunciation assessment with informed consent.
3. Build a secure owner-only payment review and entitlement interface, then
   introduce payment integration with idempotent server-side verification.
4. Add adaptive review, personal study plans, writing missions and a final
   practical assessment with a clearly described completion credential.
5. Extend the product line after evidence of demand: A2–B1, French, travel,
   workplace and interview English. Maintain distinct stand-alone products.
