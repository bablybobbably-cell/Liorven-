# LIORVEN Guardian Consent and Decision Register

Status: approved product requirements; implementation pending database migration and security review.
Scope: minors' registration consent, guardian decisions, and the platform-owner decision search.

## Registration gate
- Read the player's date of birth from the registration form and calculate age server-side from the supplied date; do not use AI to infer age.
- Do not create or activate a minor's player registration as complete until the required guardian authority and consent workflow has been completed and verified.
- Keep age-band rules configurable and subject to Egyptian legal counsel review before activation. Do not hard-code an unverified interpretation of a law or FIFA rule.
- Store separate, granular choices for registration/data processing, media publication, and in-platform profile visibility. Optional publication choices must not be bundled into the required registration consent.
- A guardian must be linked through a verified request/approval workflow. Never create a guardian link by direct client-side insert or bypass the player's applicable approval rights.
- When the player reaches the applicable age of majority, expire guardian permissions unless the now-adult player explicitly grants a new delegation.

## Decision history
- Store every submission as a new append-only event; later decisions never overwrite earlier decisions.
- Preserve the exact consent text/version, policy version, decision type, choice, player ID, guardian account ID, verified legal relationship/authority reference, timestamp, and verification method.
- Record affirmative consent, refusal, withdrawal, correction requests, deletion requests, delegation grants/revocations, guardian-link requests, approvals, and rejections.
- Keep an auditable actor/time trail for administrative access and actions. Do not store passwords, OTPs, or authentication secrets in this register.
- Retention and deletion must follow the applicable legal retention schedule. Withdrawal/deletion does not automatically erase evidence that must lawfully be retained; delete or de-identify data when the lawful retention basis ends.

## Owner-only decision search
Provide one search screen restricted to the LIORVEN platform owner:
1. Search by player's full or partial name.
2. Search by the player's QR code.
3. Search by the player's unique LIORVEN identifier.

All three methods resolve to the same canonical player record ID. Names are not unique identifiers. If a name returns multiple players, show a disambiguation list using only necessary identifying details (for example date of birth and masked club/academy affiliation) plus the unique LIORVEN identifier. Never merge records automatically.

After a player is selected, show the complete chronological decision history, current effective consent state, guardian identity/relationship, and the exact text/policy version accepted for each event. Search results and decision records must not be publicly accessible.

## QR and identifier security
- The QR payload must contain an opaque, non-guessable token or resolve through a protected server endpoint; it must not embed a guardian's name, contact details, consent text, or private player data.
- Require owner authorization for lookup and log each QR lookup.
- The stable internal player ID is the canonical key; QR is a lookup credential and may be rotated/revoked if exposed.

## Database and release requirements
- Design dedicated append-only consent-event storage and narrowly scoped server-side RPCs/policies before enabling the feature.
- Enforce owner-only search and access at the database/API layer, not only by hiding UI controls.
- Add tests for duplicate player names, QR rotation/revocation, unauthorized access, consent withdrawal, historical version preservation, guardian-link approval, and adult delegation expiry.
- Do not write to the live Supabase database or deploy this feature to production without explicit approval.
