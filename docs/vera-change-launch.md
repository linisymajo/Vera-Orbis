# Vera Change — Complete Experience
English for Real Life · A1–A2 · adultos 18+ · aprendizaje autónomo.
30 missions, six 5-day stages, 240 bilingual expressions, 30 dialogues,
30 reading passages, grammar examples, 300 interactive questions, 30 writing
and reflection prompts, 30 speaking tasks, 90 guided roleplay decisions and
six downloadable printable HTML Survival Kits. Completion requires 8/10
quiz answers and learner confirmation of the speaking task. The printable,
self-generated participation certificate requires 30 completed missions and
at least 7/9 in the final guided simulation; it is not a certified proficiency score.

## Included resources
- Passport: six stamps from actual saved completed missions.
- Challenge Tracker: seven-day activity, streak (Colombia time), saved goal.
- Change Journal: optional private writing, reflection and confidence 1–5.
- Before & After: optional local microphone recording and download, maximum 90s.
  Audio never leaves the browser; deleting local storage may remove it.
- Six Survival Kits: printable HTML downloads, each with 40 expressions, a
  real-life checklist and five speaking missions. Open and print/save as PDF.
- Vera Voice Guided: prewritten, interactive roleplay with pre-rendered synthetic English MP3 audio and feedback. No AI pronunciation evaluation.
- Final Experience: 9 decisions, persisted best score and oral challenge.
- Vocabulary Vault: 240 expressions searchable in Spanish or English.

## Shipping checklist
- Validate 30 private curriculum rows; never commit paid lessons to public Git.
- Test database authorization, private journal and progress access, cross-user
  isolation, expirations, score retention, browser interactions and public build.
- With owner authorization, apply digital-course-schema.sql to production
  (six independent new tables), then insert the private complete curriculum.
  Verify every new table's RLS and 30 lessons. Existing tables remain unchanged.
- Start catalog unpublished, price null. Confirm written price, term (90 days
  proposed), eligible regions, payment/refund conditions and support.
- Review CI, deploy front end, verify real landing/free demo and sign-in.
- Publish approved catalog price only after verification.
- No automatic payment processing. Never market an unavailable feature.

## Manual activation
1. Buyer tries demo, requests purchase in WhatsApp, receives agreed written terms.
2. Owner confirms actual payment and identity, eligible region, registered Vera
   email and adult verification. A screenshot or account alone is not proof.
3. Authorized database operator grants precisely the approved buyer's active
   entitlement, recording the agreed expiration (90 days from grant if approved).
   New adult admission must use the existing authorized workflow; don't change
   unrelated accounts or grant academic roles to facilitate sales.
4. Buyer signs into /digital/change/?aula=1. Only that user can read paid content
   and their own progress, goals and diary while their entitlement is active.
5. A user can download course study guides and personal recordings; expired
   access blocks new reads and writes, not previously downloaded files.
   Unpublishing the catalog hides the price, not existing access.

## Optional generative mode (not included in the sale until verified)
The distinct new Edge Function vera-change-voice and digital-voice-schema.sql
are prepared separately. Do not deploy or enable these until the owner
authorizes the actual provider and spending controls and reviews Google Gemini
privacy/terms. The backend needs VERA_CHANGE_AI_ENABLED=true and a valid
GEMINI_API_KEY in project secrets, with no keys in browser. Only the typed
response, scenario title and previous turn are transmitted with explicit user
consent; no user email, student records, diary, account IDs or audio.
The server checks verified adult entitlement using the user's RLS client,
reserves a transactionally enforced cap of 3 requests per user and 60 globally
per Colombia calendar day before each provider call, and never auto-retries.
This caps requests, not actual currency charges: provider account budget caps
and current prices must be verified separately. Status check incurs no model
request; default is disabled. If the provider is unavailable, Guided remains
fully functional. Verify with a consented test account and a single synthetic
request before advertising generative conversation. No AI pronunciation claims.

## Commercial launch
Publish the demo after the intended live route is verified. Demonstrate the
six-step daily mission and resources; share the approved unique price only.
Invite a WhatsApp purchase inquiry, not automatic access. Avoid claims of
fluency in 30 days, invented scarcity and fake testimonials.

## Reliable playback update
The free demo contains 13 public MP3 clips. The 30 private missions contain 390 MP3 clips (8 phrases, 1 dialogue, 1 reading, 3 guided roleplay prompts per mission) in digital_audio with entitlement RLS; do not commit paid MP3s to Git. Native audio controls support replay and slower listening, without requiring a device speech voice. All clips are synthetic voice, not recordings of teachers.
