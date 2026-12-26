# LIORVEN — Coach-to-Photographer Requests and AI Edit Workflow

Status: approved workflow specification; implementation is pending. No live database, storage, permissions, or AI provider has been changed.

## 1. Purpose

A coach must be able to request media coverage directly from the LIORVEN photographer network and request owner-supervised AI edits. The workflow has three distinct request types:

1. **Match filming** — the coach requests coverage of a specific match.
2. **Training filming** — the coach requests coverage of a specific training session. Approved and reviewed material may be added to the coach's LIORVEN page.
3. **AI editing** — the coach asks the LIORVEN owner to modify supplied or previously delivered photos/videos using clear instructions. The owner reviews the request and authorizes the AI work.

These are coach services coordinated by the platform owner, not a public self-service editor or an unrestricted direct message to photographers.

## 2. Coach request form

The coach creates a request from the authenticated coach account. The platform resolves the coach identity and linked team/organization server-side; the client cannot nominate another coach or organization.

Common fields:
- request type;
- team/squad and relevant age group, where applicable;
- requested date and time, venue and city;
- match opponent/competition, for a match request;
- training focus/session description, for a training request;
- expected duration and practical notes;
- relevant player/team media references, when applicable;
- confirmation that the coach has authority to submit the request and that required participant/guardian permissions will be verified before capture or publication.

For AI editing:
- source media selected from authorized LIORVEN assets or uploaded through a private, request-bound route;
- requested changes in the coach's own words;
- intended output (e.g. match highlights, selected training sequence, player-specific clip, sound cleanup, background treatment where appropriate);
- intended destination: private coach review, private player delivery, or proposed page publication. Publication is never implied by the editing request.

Do not ask the coach to enter a player's private contact details or guardian information into free-text notes.

## 3. Owner review and photographer assignment

All coach requests first enter the owner's private work queue.

The owner can:
- approve, decline, or request clarification;
- choose an approved photographer from the LIORVEN photographer directory;
- confirm or adjust the assignment details with the coach;
- record the assignment and its due date;
- approve an AI-edit brief and define the permitted source assets/output;
- return an edit for correction, reject it, or approve the final deliverable.

The photographer receives only the assignment details and media access required to perform the approved filming task. The photographer does not receive the coach's private account data or unrelated player records.

The coach must not be able to assign a photographer directly, change an assignment after owner approval, mark payment as received, approve the photographer's delivery, or authorize publication.

## 4. Separate workflow by request type

### A. Match filming

`draft → submitted → owner_review → clarification (optional) → approved_for_assignment → photographer_assigned → photographer_accepted → scheduled → filming → private_upload → owner_review_delivery → coach_review → completed`

Possible exception states: `declined`, `cancelled`, `blocked_consent`, `photographer_unavailable`, `upload_failed`, `rework_required`.

### B. Training filming

Uses the same owner and photographer gates as match filming, but the assignment records the specific training session and the coach/team page as the proposed destination.

The delivered training media remains private until the owner reviews it. Adding material to the coach page is a separate publication action, requiring the relevant player/guardian permissions and any team/organization authorization. A coach request alone does not authorize public display of identifiable players, especially minors.

### C. AI editing

`draft → submitted → owner_review → clarification (optional) → awaiting_manual_quote (if applicable) → owner_approved → source_and_consent_check → ai_processing → owner_quality_review → coach_review → private_delivery → completed`

Possible exception states: `declined`, `cancelled`, `source_required`, `blocked_consent`, `processing_failed`, `rework_required`, `delivery_revoked`.

- The coach provides the creative brief; the owner approves the brief, scope, source assets and processing permission before AI processing begins.
- The AI may only process source files attached to that approved request. It must not search unrelated player libraries or infer permission from a coach's role.
- AI outputs must not invent match events, player achievements, statistics, voices, or footage. Any generated/altered elements must be clearly identified where relevant.
- No face/body reshaping, identity alteration, misleading action reconstruction, or deceptive audio impersonation.
- The owner checks the result before the coach can receive it.
- The coach can request a revision within the scope approved by the owner. A materially different brief returns to owner review.
- If the output is intended for a player, the platform must verify the recipient and relevant permissions before private delivery.
- Publication on a coach, team, or player page is a distinct owner-mediated decision and must have the correct current publication permissions.

## 5. Proposed data boundaries

Do not repurpose `platform_photo_requests` or its `delivery_files` JSON field as the complete coach workflow. That table currently supports the existing owner-managed photographer assignment and match-video delivery path; it does not represent coach-originated request ownership, separate training-session intent, AI edit authorization, coach review, or publication permission.

Design a dedicated request model with a narrow scope:

- `coach_media_requests`: authenticated requester, canonical coach profile reference, organization/team reference, request type, structured event/session details, coach brief, request status, owner decision, assigned photographer (when relevant), timestamps.
- `coach_media_request_events`: append-only actor/time/status/action history; corrections are new events, not silent overwrites.
- `coach_media_assets`: private source and output asset references, request linkage, uploader, media metadata, checksum, review status, and retention state.
- `coach_media_permissions`: references to separately verified capture, processing, private-delivery and publication permissions. Do not treat a browser checkbox as legal consent evidence.
- AI job metadata may be stored against the request or in a separate job table if required by the chosen provider; keep provider credentials and privileged execution server-side.

Avoid duplicating the canonical player identity. Any player references must resolve through the platform's canonical player record and must be checked against the authenticated actor's permitted scope.

## 6. Access control and privacy

- Coach: create requests for their own verified coach identity; read only their own requests and approved outputs; add clarifications; review private deliverables.
- Photographer: read only assignments explicitly assigned to their approved photographer account; accept/decline; upload to the private request folder. Cannot see owner-only notes, player private records, consent evidence beyond the minimum verified assignment status, or other photographers' assignments.
- Platform owner: review requests, select photographers, approve AI processing, supervise quality, manage private delivery, and separately authorize publication.
- Player/guardian: permissions and delivery access follow the platform's separate verified identity/consent rules; a coach cannot override them.
- All source and output files remain in private storage. Use short-lived signed links only after server-side role, request, and status checks.
- Do not weaken existing `liorven-media` storage policies or make the bucket public.
- Every assignment, owner decision, consent check, AI-processing start/completion/failure, quality decision, delivery, revision, and publication action must be auditable.

## 7. Commercial handling

If a service fee applies, the owner sets it manually after reviewing the request and records manual payment confirmation. Do not add a payment gateway, wallet, automatic charge, subscription, or automated payment verification. No work begins until the owner has approved the request and recorded any required manual payment confirmation.

## 8. Acceptance tests before activation

1. A coach cannot create a request under another coach's identity or another organization's team.
2. A coach cannot assign a photographer or approve their own request.
3. Only the owner can approve, decline, assign a photographer, approve AI processing, or authorize publication.
4. A photographer cannot read a request assigned to another photographer.
5. Match filming and training filming are distinguishable and preserve their own date, venue/session and intended destination.
6. Training media is not added to a public coach page merely because the photographer uploaded it.
7. AI processing cannot start before owner approval, source validation and required processing-permission checks.
8. An AI job cannot access media outside the approved request's source list.
9. A coach cannot mark payment confirmed or alter owner-only fee/payment decisions.
10. A coach cannot publish an output or bypass owner review.
11. Missing, withdrawn, disputed or unverified permissions block the relevant capture, processing, delivery or publication action.
12. Every state change and asset delivery is recorded in append-only history.
13. Failed/partial uploads or AI jobs do not mark the request completed.
14. A player or coach can access only the private output addressed to them and authorized for their role.

## 9. Safe implementation order

1. Locate and confirm the actual coach-page route/profile model and existing photographer assignment functions.
2. Reconcile the exact live schema and migration baseline; design the dedicated request tables, constraints, RLS and narrow server-side actions in an isolated test environment.
3. Test separate coach, photographer, player/guardian and platform-owner identities, including all negative cases above.
4. Add coach request UI and owner review queue only after server authorization exists.
5. Connect the photographer assignment/upload path without changing its existing storage protections.
6. Connect AI processing only after provider privacy, retention, training-use and cost controls are reviewed and explicitly approved.
7. Keep public coach-page publishing and all AI execution disabled until permissions, audit and acceptance tests pass.

No live database migration, storage-policy change, AI-provider integration, paid service, or production deployment is authorized by this specification.


## 10. Owner-mediated photographer selection, portfolio and rate cards — approved correction

This section supersedes any wording above that could imply a player or coach contacts, books, or receives services directly from a photographer.

### Photographer page
- Every photographer who joins LIORVEN must maintain a page/profile displaying examples of their own work (portfolio).
- Each photographer publishes their own clearly stated filming prices, with separate rate categories for:
  - mini matches;
  - junior/youth grassroots matches (براعم);
  - youth age-group matches (ناشئين).
- The photographer's page is for presenting work and published filming rates. It is not a direct booking, messaging, payment-collection, editing, or delivery channel.
- Rates and portfolio content are subject to LIORVEN owner review and platform content rules before being shown publicly. Any later change to rates must be reflected clearly with an effective date.

### Request and assignment flow
1. A player or coach submits a filming request to the LIORVEN owner.
2. The requester identifies the preferred photographer by selecting that photographer's LIORVEN profile. The request also states whether it is for a mini, براعم, or ناشئين match, plus the match/session details.
3. The owner receives the request, reviews its details, the selected photographer, availability and published rate category, and may approve it, ask for clarification, or decline it.
4. Only after the owner's approval does the owner forward the assignment to the selected photographer through the platform.
5. The photographer receives the assignment from the owner only, then accepts/declines it and performs the filming if assigned.
6. The photographer uploads the captured source material through the authorized private workflow to the owner. The owner reviews and makes it available to the requester according to the approved permissions and delivery path.

### Strict role separation
- A player or coach may choose a preferred photographer, but cannot send an assignment directly to that photographer or bypass the owner.
- A photographer receives requests/assignments only from the owner; the photographer does not receive direct service requests from players or coaches.
- The photographer's role is filming and uploading the captured material only. The photographer does not cut clips, edit videos, create CDs, prepare highlight reels, perform AI processing, collect post-production requests, or deliver post-production services.
- After filming, any player or coach who wants clip cutting, a CD, a highlight video, performance analysis, or another post-production service submits a separate request to the owner. The AI performs the approved processing; the owner reviews and delivers the result privately to the requesting account.
- Selecting a photographer does not itself confirm availability, booking, payment, permission to film, permission to process footage, or permission to publish it. Each required approval remains explicit and auditable.

### Data and authorization implications
- Store the requester's preferred photographer as a requested preference, separately from the owner-confirmed assigned photographer.
- Only the owner can convert the preference into an actual assignment and transmit the assignment to the photographer.
- Photographer portfolio assets and rate cards are distinct from private match source footage and post-production outputs.
- Preserve separate consent scopes for capture, AI processing, private delivery, and public publication.
- Do not reuse the existing photographer assignment table as a direct requester-to-photographer booking API. The existing photographer portal remains assignment-only and owner-mediated.

This correction is a product/workflow specification only. It does not implement photographer pages, portfolio upload, rate cards, request UI, assignment notifications, payment collection, AI processing, or delivery functionality; and it does not authorize live database or storage changes.
