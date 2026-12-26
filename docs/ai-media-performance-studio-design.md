# LIORVEN — AI Media & Player Performance Studio

Status: product/technical design only. No AI provider, paid API, dependency, database migration, storage-policy change, or production feature has been activated.

## 1. Product change

Extend the existing photographer network into an **AI Media & Performance Studio**. Keep the photographer's real-world capture and match-delivery workflow. Add a separate player-facing workspace where an authenticated player (or legally authorized guardian under the approved consent policy) can request AI-assisted work using assets they are authorized to use.

The four services are:
1. Audio and background editing.
2. Player CV generation.
3. Player video creation.
4. Video-based performance analysis.

Do not replace or visually redesign the already-approved player and coach pages. Keep the existing royal-navy/gold LIORVEN visual language on the photographer page.

## 2. Player-facing workspace

Add a distinct tab/section named **استوديو LIORVEN الذكي** with four service cards:

### A. تعديل الصوت والخلفية
- Audio: noise reduction, level balancing, clarity enhancement, and optional user-recorded narration/voice-over.
- Background: remove/replace a still-image background or a video background where technically supported; offer a small set of approved neutral/stadium backgrounds.
- Preserve the player's real face, body proportions, kit identity, and actual sporting action.
- No impersonation or cloning another person's voice. Do not create a synthetic voice that could be mistaken for a real statement by a coach, official, guardian, or other person.
- Preview before save; original source remains private and unchanged.

### B. السيرة الذاتية الرياضية (Player CV)
- Generate an editable, printable CV in Arabic and the platform's supported languages.
- Source facts only from the player's canonical LIORVEN record and explicitly selected/authorized media.
- Separate verified facts from player-entered claims; show missing fields instead of inventing them.
- Include profile photo, playing position, preferred foot, height/weight only where supplied and approved, club/academy affiliation with its actual verification state, achievements and approved contact preferences.
- No inferred talent rating, medical information, personal contact details, or unverified club endorsement.
- Player/guardian reviews and confirms the draft before export or sharing.

### C. إنشاء فيديو للاعب
- Produce a short player reel/highlight video from selected photographer-delivered footage and approved images.
- AI may identify candidate moments, trim dead time, arrange clips, add captions/name/position/club (with correct verification state), and apply approved transitions/music.
- Every clip must trace back to a source asset and timestamp. Do not invent goals, skills, match events, commentary, or footage.
- Keep original audio optional; use licensed/platform-cleared music only.
- Provide preview, regenerate/edit controls, and explicit approval before saving or sharing. Default output is private.

### D. تحليل الأداء من فيديو المصور
- Accept only a match video delivered through an authorized LIORVEN photographer assignment, or another video the player is explicitly authorized to submit.
- Player identity in the footage must be confirmed by a reviewer or reliable match/roster context before attaching the analysis to a player profile. Do not guess identity from face recognition.
- Where the footage supports it, analyze observable events such as on-ball actions, passes, shots, ball carries, defensive actions, positioning snapshots, and movement patterns.
- State video limitations: camera angle, occlusion, frame rate, partial match coverage, and uncertain player tracking can make metrics unavailable or approximate.
- Do not claim exact distance, speed, tactical success, or event counts unless the system can measure them reliably and expose the method/confidence.
- Output: evidence-linked observations, strengths, improvement opportunities, and coach-review notes. The AI report is an aid, not an official scouting verdict, medical assessment, or guaranteed player rating.
- Allow a coach/reviewer to annotate or correct the report; preserve the AI result and the human correction as separate versions.

## 3. Workflow and permissions

request → source_selected → consent_checked → queued → processing → preview_ready → player_review → approved_private → exported/shared

Failure/holding states: blocked_consent, unsupported_media, processing_failed, needs_human_review, rejected, cancelled.

- Every job records the requesting account, canonical player record, source asset IDs, service type, consent scope/version, timestamps, processing status, provider/model/version, and output asset IDs.
- Verify player ownership or guardian authority server-side. A client-side button or hidden tab is never an authorization control.
- Consent for AI processing is distinct from photography consent and distinct from public sharing. Public sharing is off by default and requires a separate explicit approval.
- A guardian may act only within the currently valid, legally approved authority. Do not hard-code age rules in this feature; resolve them through the platform's separately approved age/guardian policy.
- Keep source and output media in private storage. Use short-lived signed URLs after server-side role checks. Never expose provider credentials or unrestricted storage paths in the browser.
- Preserve source files and audit history. Provide a documented retention/deletion workflow; do not claim external AI providers or caches are erased unless verified contractually and technically.
- AI jobs and outputs must be auditable. Log access to sensitive footage and report exports.

## 4. Minimum data model to design and test

Use separate records rather than extending platform_photo_requests.delivery_files:
- ai_media_jobs: one requested operation, owner/player, service, status, consent reference, source references, provider/model/version, error code and timestamps.
- ai_media_assets: private source/output asset metadata, checksum, MIME type, size, dimensions/duration, provenance and parent asset.
- ai_media_job_events: append-only state transitions, actor, timestamp and safe diagnostic details.
- ai_media_consents: versioned, purpose-specific processing decisions; do not overwrite prior decisions.
- ai_player_reports: structured CV/performance report versions, source evidence references, model version, reviewer status and corrections.

Names are proposals, not deployed table names. Confirm the current migration baseline, exposed schemas, RLS and service-role boundaries before implementation. No direct client writes to consent, job-event, review, or publication evidence.

## 5. AI execution architecture

- Browser uploads directly to private LIORVEN storage only after authorization and validation.
- A server-side endpoint/queue creates the job, checks permissions/consent, and calls the selected AI/media provider. Provider secrets remain server-side.
- Long-running video jobs must be asynchronous with status polling or realtime updates, retries, timeouts, file-size/duration limits, and cancellation where supported.
- Separate capabilities by provider: speech/audio enhancement, image/video background processing, CV text generation, video editing, and sports-video understanding/tracking. Do not assume one model performs all tasks reliably.
- Store provider/model and processing version with each result for reproducibility.
- Add per-account quotas, file/duration caps, rate limits, estimated cost display, and owner-controlled service switches before enabling any paid provider.
- Current package.json contains React, Vite, Supabase JS and lucide-react only; no AI SDK/provider integration is installed. Do not add a paid dependency or provider until the free-first operating model and any recurring/API costs are explicitly agreed.

## 6. Safeguards and acceptance tests

1. A player cannot process another player's private media.
2. Guardian access is denied unless current authority is verified server-side.
3. Missing/withdrawn AI-processing consent blocks job creation.
4. Processing consent does not grant publication or sharing permission.
5. Source media remains unchanged and private.
6. Voice features cannot clone or impersonate another real person.
7. CV contains no fabricated statistics, achievements, affiliations, or endorsements.
8. Generated highlight clips map to real source timestamps and do not invent events.
9. Performance analysis reports uncertainty and omits unsupported metrics.
10. Unconfirmed player identity blocks profile attribution.
11. A failed job cannot expose partial output as approved.
12. Every preview/export/share/review action is authorized and audited.
13. Deletion/retention behavior is tested for source, outputs, provider copies and backups before launch.
14. Quotas and cost limits stop runaway processing.

## 7. Current implementation boundary

The current PhotographersNetwork component supports photographer registration/approval, match assignments, acceptance/decline, and private match-video delivery. It does not yet provide AI audio editing, background replacement, CV generation, highlight-video generation, or video performance analysis. The existing video delivery path is a potential authorized source for later analysis, but it is not itself an AI pipeline.

This document records the requested product scope and safe implementation design. It is not evidence that AI processing is live.


## 8. LIORVEN Studio — Player Design Maker (priority first release)

The first user-facing release inside the photographer network is a template-based design studio, not free-form AI image generation. Its purpose is to let a player upload an authorized photo, choose a template, review the result, approve it, and download it.

### Player flow

`upload player photo → choose template → review/edit permitted text → approve → download`

Publishing is a separate action and is never implied by download or approval of the design. A minor's design must not be published unless the verified parent/guardian has given explicit, current publication permission for that purpose and asset. If permission is absent, withdrawn, disputed or unverified, keep the design private and block publication.

### First-release tools

- Background removal and replacement with a stadium background or a selected club-color background.
- Basic image enhancement: exposure, lighting, contrast, sharpness and resolution improvement, without changing the player's identity or physical appearance.
- Club branding: club name and an authorized/verified club logo. If no approved logo asset is available, show the club name or a neutral placeholder; do not invent or counterfeit a badge.
- Ready-made templates:
  - Player card.
  - Man of the Match.
  - New Player / Welcome.
  - Match Day / Match Time.
- Export presets:
  - Social post (square and portrait feed sizes).
  - Story (vertical 9:16).
  - Print-ready output with selected physical size, high-resolution export and safe margins.
- Show a preview and let the user correct name, number, position, club label and match date/time before approval. Do not silently fill unknown details.

### Identity and child-safety rules

- Never reshape, beautify, age, de-age, replace, swap, or regenerate the player's face, body, skin, hair, kit, or sporting action. No face swaps.
- Background removal/replacement must preserve the original player pixels as far as technically possible; any enhancement must be non-destructive and previewable. Keep the unedited source unchanged.
- No face recognition, face embeddings, biometric identity matching, or automated identification of a child.
- Do not use player or child images, audio, or video to train, fine-tune, or improve any AI model. Provider terms and configuration must be checked to ensure submitted media is not used for model training; if this cannot be established, do not send the media to that provider.
- Obtain the required permission for processing and separately verify publication permission. A photographer's assignment or image-delivery consent is not publication permission.
- No public gallery, social post, or club-page publication by default. Download remains private unless the user separately chooses a permitted sharing action.
- Keep all source images and generated designs in private storage; use role-checked, short-lived download links.

### Template composition rules

- The template controls background, layout, typography, decorative elements and club-color accents; it does not synthesize or alter the player.
- Use only the selected player's confirmed name and approved profile fields. Distinguish verified club affiliation from player-entered/unverified affiliation.
- Use the club logo only when the platform has an approved asset or the uploader has the right to use it.
- Match Day designs require the user to confirm fixture details; do not invent opponent, venue, date or kickoff time.
- Man of the Match is a design label only when the award is confirmed by an authorized club/competition source or explicitly marked as user-supplied and unverified.

### Design-job records and tests

Treat each design as a private, versioned job linked to the canonical player record and source asset. Record template/version, output dimensions, processing steps, actor, consent scope/version, publication permission reference, timestamps and output checksum. Preserve source and prior outputs rather than overwriting them.

Acceptance checks:
1. The source player image remains available and unchanged.
2. No face/body/kit replacement or biometric recognition is performed.
3. Missing or withdrawn processing permission blocks processing where required by policy.
4. Missing or withdrawn guardian publication permission blocks public publishing for a minor.
5. Downloading a private design does not publish it.
6. Unauthorized club logos and unverified fixture details are not presented as official facts.
7. Post, story and print exports meet their selected dimensions and quality checks.
8. No child media is used for model training, fine-tuning or provider improvement.
9. All design previews, approvals, downloads and publication attempts are access-controlled and audited.

### Delivery priority

Phase 1: template editor, background removal/replacement, basic enhancement, preview, approval and download presets.

Deferred: generative player imagery, face/voice synthesis, automatic scene generation and any feature that alters the player's appearance. Do not activate a paid provider or incur usage charges without the owner's explicit approval.

## 9. Additional AI assistance — practical Studio utilities

Add the following utilities around the existing Studio workflow. They assist the user and validate content; they do not create new permissions or publish anything automatically.

### A. Photo quality pre-check
- Before template selection, assess technical image quality only: blur, exposure, lighting, resolution, framing, obstruction and whether the player is fully visible when the chosen template requires it.
- Give a simple result: suitable, usable with warning, or retake recommended, with one or two actionable reasons.
- Do not identify the player, infer age or sensitive traits, compare faces, or use biometric features.
- Do not reject a photo solely because of skin tone, body shape, disability, or appearance. Preserve the original and let the user decide whether to continue.

### B. Design proofing before approval
- Check text fields for likely spelling/transcription mistakes, missing required details, inconsistent shirt number, date/time formatting, and layout overflow/cropping.
- Compare displayed player details only with the selected canonical LIORVEN record and user-confirmed event details. Flag mismatches for correction; never silently rewrite facts.
- Check club branding against approved assets and distinguish verified from unverified affiliation.
- Return a short checklist and block only objective failures that would make the design misleading or unusable. The user remains the final approver.

### C. Player bio helper
- Offer a short, editable player introduction based only on confirmed profile fields and explicitly selected achievements.
- Clearly label player-entered or unverified information. Never invent statistics, awards, club approvals, scouting opinions, or personal details.
- Reuse the existing CV/profile data and the platform's existing ten-language localization; do not create a separate translation system.
- Require player/authorized-guardian review before export or sharing.

### D. Social caption helper
- Draft an optional caption and a small set of relevant football hashtags for a finished design.
- Use only facts visible in or confirmed for that design. Avoid claims such as “official signing”, “champion” or “Man of the Match” unless verified or clearly labelled as user-supplied/unverified.
- Caption generation creates text only. It does not post, message, tag accounts, or expose contact details. Sharing remains a separate user action subject to the same publication permissions.

### E. Final export readiness check
- Before download, verify the selected post/story/print dimensions, resolution, safe margins, text legibility, logo asset, and that the preview matches the approved version.
- Warn about quality limitations; do not upscale and describe the result as genuinely higher-detail when source detail is absent.
- Keep export private by default. A successful readiness check or download is not publication consent.

### Additional acceptance tests
1. Blurry, underexposed, low-resolution or poorly framed images receive specific, non-biometric guidance.
2. The quality checker does not identify a player or infer age/identity.
3. Text proofing flags discrepancies but does not silently alter verified facts.
4. Bio and caption helpers do not fabricate achievements, statistics, affiliations or match facts.
5. Existing ten-language localization is reused; no duplicate translation feature is introduced.
6. Export checks validate the chosen output preset and never imply that downloading authorizes publication.

## 10. Build sequence and release gates

This sequence is the implementation checklist. It does not authorize production activation, paid services, live database changes, or changes to the approved player/coach page designs.

### Stage 0 — prerequisites and safe boundaries
- Confirm the exact photographer-page component and its existing navigation/permissions before editing code.
- Confirm the current repository build/test commands and existing upload/storage abstractions.
- Keep all work on `liorven-e-academy-v1`; do not merge or deploy to production.
- Do not add provider SDKs, paid APIs, new storage buckets, or database migrations at this stage.
- Verify that the existing private-media access rules can support a private design workflow without weakening current policies.

Exit gate: a documented component map, build command, and permission/storage gap list.

### Stage 1 — Studio shell and template-only editor
- Add the Studio entry point inside the photographer network without changing the approved player or coach pages.
- Build the upload/selection/preview flow using local, temporary browser processing only where safe and supported.
- Implement the four fixed templates and the post/story/print layout presets.
- Use only user-confirmed text and approved club assets; include neutral fallbacks.
- Add image-quality warnings and text/layout proofing as advisory checks.
- Do not persist child images to a new backend path or expose them publicly in this stage.

Exit gate: all template flows can be exercised with non-sensitive test images; source image remains unchanged; exports match preset dimensions; no publication action is present.

### Stage 2 — consent and private asset lifecycle
- Reconcile the design workflow with the separately approved player/guardian consent policy before handling real player media.
- Define server-authorized upload, private asset ownership, short-lived download access, version history, audit events, withdrawal handling and deletion/retention behavior.
- Keep processing permission separate from photography permission and publication permission.
- Do not invent guardian authority or hard-code a legal age threshold in the Studio.

Exit gate: negative authorization tests prove that another player, an unverified guardian, or a withdrawn permission cannot access/process the asset.

### Stage 3 — safe non-generative image processing
- Only after provider terms and no-training settings are verified, evaluate background removal/replacement and non-destructive image enhancement.
- If no provider can contractually and technically meet the no-training requirement, keep this capability disabled and use a manual editing fallback.
- Store processing provenance and preserve the original file.
- Add cost/quota controls and an owner-controlled kill switch before any external processing is enabled.

Exit gate: image preservation, no-training, privacy, quota, failure and audit tests pass; any usage cost is explicitly approved.

### Stage 4 — text assistance
- Add the player bio and social-caption helpers using confirmed LIORVEN data only.
- Reuse existing localization; do not create another translation subsystem.
- Keep output editable and mark unverified user-entered claims.
- Do not publish or send content automatically.

Exit gate: fabricated facts are rejected by tests; all outputs require human review.

### Stage 5 — later AI media services
- Treat audio enhancement, highlight-video creation and performance analysis as separate projects with separate consent scopes, provider assessments, data handling and acceptance tests.
- Do not bundle them into the first Studio release.
- Performance analysis must retain source timestamps, uncertainty and human review; no face recognition or biometric identification.

Exit gate: each service has a separately approved cost/security/privacy review and test plan before implementation.

### Release definition
The first release is complete only when a player can privately upload an authorized image, select a template, correct the displayed facts, preview the design, approve it and download a correctly sized output; all source assets remain private and unchanged; publication remains unavailable unless its separate permission workflow is implemented and verified.

## 11. Integration point in the existing application

Repository inspection on the development branch shows that `PhotographersNetwork` currently has two views: the platform-owner management view and the linked-photographer portal. The non-owner view is specifically for an approved photographer's assignments and private video delivery; it is not a player workspace. The application routes the `photographers` navigation item directly to this component.

Therefore, do not place the player design editor inside the photographer-only portal or expose photographer assignment controls to players. Integrate the Studio as a distinct player-facing workspace entry (for example, a player dashboard section named `استوديو LIORVEN`) while retaining a photographer-side source handoff for authorized delivered footage and still-photo assignments. The owner may retain administrative oversight through existing owner controls, not unrestricted publication or consent bypass.

Before code changes, inspect the actual player dashboard/navigation and its authenticated player context. The Studio must receive the canonical player record from the server-verified session, not from a user-editable player ID. Keep photographer uploads, player design jobs, and publication permissions as separate workflows.


## 12. Paid, owner-fulfilled service model

The Studio is a paid service operated by the LIORVEN platform owner. It is not a free self-service editor and does not automatically process or deliver a finished design to the player.

### Player request and owner delivery
1. The player opens the Studio request area from the authenticated player workspace.
2. The player selects the requested service/template, supplies the permitted source material and confirms the relevant processing consent. Publication permission remains a separate scope.
3. The request is submitted to the platform owner for review. The player sees its request status and any owner message.
4. The owner decides whether to accept, request clarification/source material, decline, or mark the request as in progress.
5. The owner performs the service or supervises its execution, reviews the result, and privately delivers the approved output to the requesting player account.
6. The player can view/download the delivered result. Download does not publish the result.
7. Public sharing remains a separate action and is blocked unless the required, current publication permission has been verified.

### Ownership and commercial boundaries
- LIORVEN owner controls service availability, acceptance, execution, review, and delivery.
- No automatic AI processing, automatic fulfilment, automatic publication, or direct provider-to-player delivery.
- Pricing, payment collection, refunds, and payment-provider integration are intentionally unspecified and out of scope until the owner explicitly defines and approves them.
- Do not add a marketplace, third-party seller workflow, commission, subscription, or payment gateway as part of this feature.
- A paid request is not proof that processing consent or publication permission has been granted.
- Preserve an auditable request history: requester/player record, service type, source references, consent scope/version, owner decisions, status changes, delivery asset/version, timestamps, and download events. Never store passwords or OTP values in this history.

### Required application routing correction
Inspection of the current `main.jsx` on `liorven-e-academy-v1` found:
- `WorkspaceGate` routes a player account with no organization membership to `PlayerSelfRegistrationStart`.
- That component handles registration, verification, and affiliation selection; it does not provide a separate approved-player dashboard.
- Organization members and the platform owner are routed to `DashboardApp`, which is not a player-only workspace.
- The existing `photographers` navigation route opens `PhotographersNetwork`, whose non-owner view is the photographer assignment/delivery portal.

Consequently, do not add the Studio as a player feature inside `PhotographersNetwork` or expose the organization dashboard as a workaround. First establish a distinct authenticated player workspace route after the player's canonical record is approved and verified, preserving the existing approved player-page appearance and using the authenticated user's canonical `player_records.user_id`. Only then add:
- a player-side paid-service request/status/delivery view;
- an owner-only request inbox and fulfilment/delivery controls;
- private asset delivery tied to the canonical player record.

The owner inbox must authorize the platform owner server-side; hiding UI controls is not authorization. Players must only read their own requests and delivered assets. No client-side direct writes to privileged request, consent, review, or delivery-event records.

### Corrected build order
1. Map and implement the missing authenticated player-workspace route without changing the approved player page design.
2. Design the owner-fulfilled request lifecycle and private delivery authorization.
3. Define and test consent, audit, and private asset handling before accepting real player media.
4. Add the player request view and owner inbox only after the backend authorization contract exists.
5. Add image/template processing after the privacy and provider no-training requirements are verified.
6. Keep pricing and payment integration out of scope until explicitly approved.

This section supersedes any earlier wording that described the Studio as a free self-service editor or placed its player-facing editor inside the photographer portal.


## 13. Owner service desk — application and authorization contract

This section turns the paid, owner-fulfilled model into an implementation contract. It is a design specification only; no database objects, endpoints, storage paths, or UI routes are created by this document.

### Request lifecycle

Use one request record per player request, with immutable event history:

`draft → submitted → owner_review → quote_or_clarification → awaiting_payment → accepted → in_progress → quality_review → delivered → closed`

Allowed exception states: `declined`, `cancelled`, `blocked_consent`, `source_required`, `processing_failed`, and `delivery_recalled`.

- The player can create a draft, submit it, add requested source material while permitted, view its own status, and acknowledge receipt.
- Only the platform owner can accept/decline, request clarification, set the service fee, record manual payment confirmation, start work, approve the result, issue/revoke a delivery, or close the request.
- The fee and payment arrangement are handled by the owner. Do not add a payment gateway, wallet, subscription, marketplace, or automated payment verification.
- Work cannot start until the owner has accepted the request, any required manual payment confirmation is recorded, and the applicable processing consent is current.
- Delivery is private to the requesting player. Downloading or acknowledging delivery never publishes the result.
- Publication is a separate owner-mediated action and requires independently verified, current publication permission. No default public visibility.

### Minimal data model proposal

- `studio_service_requests`: `id`, `player_user_id`, `service_code`, `request_status`, `player_brief`, `source_asset_refs`, `quoted_amount`, `currency_code`, `payment_status`, `owner_user_id`, `created_at`, `submitted_at`, `updated_at`, `closed_at`.
- `studio_service_request_events`: append-only `request_id`, `actor_user_id`, `actor_role`, `event_type`, `from_status`, `to_status`, `safe_metadata`, `created_at`. No password, OTP, card, or bank credentials.
- `studio_service_deliveries`: `id`, `request_id`, `player_user_id`, `private_storage_path`, `asset_version`, `mime_type`, `file_size`, `checksum`, `delivered_by`, `delivered_at`, `revoked_at`.
- Consent evidence remains in its separately authorized, versioned consent ledger. Do not copy a boolean supplied by the browser as proof of guardian authority or publication permission.

### Authorization rules

- Resolve `player_user_id` from the authenticated session and the canonical `player_records.user_id`; never accept a client-selected player ID as authority.
- The player can read only requests and deliveries whose `player_user_id = auth.uid()`. A player cannot write owner decisions, payment status, event history, delivery records, or publication state directly.
- The owner inbox and every owner mutation must check the server-side platform-owner role. Hiding owner controls in the browser is not authorization.
- All state changes go through narrow server-authorized RPCs or Edge Functions that validate actor, current state, ownership, consent and required fields, then append an event atomically.
- Keep storage private. Use short-lived signed download links after checking request ownership and delivery status. Never store public object URLs.
- Preserve every decision and delivery version; corrections/revocations append events rather than rewriting history.

### Required negative and acceptance tests

1. A player cannot read another player's request or delivery, even by guessing an ID.
2. A player cannot set a request to accepted, paid, in-progress, delivered, or closed.
3. A non-owner account cannot list the owner inbox or invoke owner actions.
4. A request cannot enter processing while required consent is absent, withdrawn, disputed, or unverified.
5. Payment cannot be marked confirmed by the player; only the owner may record the manual confirmation.
6. A private delivery is visible only to the requesting player and authorized owner.
7. Download and receipt acknowledgement do not change publication visibility.
8. A revoked delivery link cannot be used to obtain a fresh signed URL.
9. Every owner decision, status transition, payment-status change, delivery, revocation and player acknowledgement creates an append-only event.
10. No payment credentials, OTPs, or passwords are accepted or retained.

### Implementation gate

Before UI implementation, establish a reproducible isolated database baseline and test the authorization contract with separate player, second-player, photographer, organization-admin and platform-owner identities. Do not apply migrations or grants to the live Supabase project as part of this stage. The player-facing route remains blocked until the distinct approved-player workspace is implemented without changing the approved player-page design.


## 14. Approved-player workspace route — implementation map

A second source inspection of `WorkspaceGate` and `PlayerSelfRegistrationStart` confirms the routing gap and defines the safe route boundary.

### Current behavior observed
- `WorkspaceGate` loads active organization membership first. A platform-owner membership takes precedence.
- For an account without membership, it checks `player_records` only for `user_id` and sets `playerAccount` when a row exists or auth metadata says `account_type = player`.
- A player account is routed to `PlayerSelfRegistrationStart` regardless of whether its record is already approved.
- `PlayerSelfRegistrationStart` loads the canonical row using `player_records.user_id = user.id`; it considers the record eligible only when `registration_status = approved` and `verified_at` is present.
- There is no dedicated approved-player home component in the current source. The organization `DashboardApp` is not a safe substitute.

### Required routing decision
Resolve route using the authenticated user and server-returned record, in this priority:
1. Active `platform_owner` membership → existing owner dashboard.
2. Other active organization membership → existing organization workspace.
3. No membership + player account + canonical player record not approved/verified → existing `PlayerSelfRegistrationStart`.
4. No membership + player account + canonical record approved and `verified_at` present → new dedicated `PlayerWorkspace`.
5. Non-player professional/social account → preserve its existing portal routing.
6. Unknown/incomplete account → preserve existing workspace setup behavior.

The record lookup must select only the fields required for routing and be constrained by `user.id`. Treat query errors as a closed gate: do not expose the player workspace or Studio request actions when approval status cannot be verified.

### PlayerWorkspace boundary
- Add a new component without changing the approved player profile page layout or the coach page.
- The component receives the authenticated `user` and a server-loaded canonical player record; it must not accept a player ID from form input, URL parameters, local storage, or editable profile state.
- Initial scope is a simple player home and a paid Studio service-request/status/delivery area. Do not add a general organization dashboard, marketplace, or unrelated modules.
- The Studio request area remains unavailable until its server-side request and delivery authorization contract is implemented and tested. A front-end-only request form is not an acceptable substitute.
- Existing registration, document upload, affiliation, physiotherapy, professional and social portal routes must retain their current precedence and behavior.
- Never route a platform owner or organization member into PlayerWorkspace merely because their account metadata says player.

### Safe implementation sequence
1. Add and test the approved-record lookup and explicit route branch in `WorkspaceGate`.
2. Add a minimal `PlayerWorkspace` shell that preserves the approved player visual system; do not redesign the existing player profile.
3. Keep Studio request submission disabled until the owner-only server operations, player-owned reads, private delivery and append-only audit events exist.
4. Verify routing with separate test identities: approved player, pending player, rejected player, no-record player, ordinary organization member, platform owner, photographer and professional account.
5. Verify query failure is fail-closed and no player can supply another user's canonical ID.

No code, database schema, grants, policies, storage objects or production routes are changed by this design note.


## 15. Coach-originated filming and AI-edit requests

The coach page is an additional request origin for the LIORVEN owner-operated media workflow. Coaches may request (1) a specific match to be filmed, (2) a specific training session to be filmed for possible addition to the coach page, or (3) owner-supervised AI editing of supplied or previously delivered media according to the coach's brief.

These requests follow the separate workflow and access contract in `docs/coach-photographer-requests-and-ai-edit-workflow.md`. The owner reviews every request, assigns an approved photographer where filming is required, and explicitly approves any AI processing before it starts. Training media and AI outputs remain private until owner review and the relevant player/guardian/team publication permissions are verified. A coach request does not itself authorize filming, processing, private delivery to another person, or public publication.

This is a workflow specification only. It does not activate coach request UI, create database objects, connect an AI provider, or change the existing photographer storage policies.


## 16. Live schema and authorization audit

The live-schema inspection and verified access boundaries are recorded in `docs/coach-media-live-schema-audit.md`. The critical blocker is that `public.coaches` has no authenticated-account link, while ordinary coach memberships do not have organization write permission. Therefore the coach identity must be explicitly linked by the owner and request creation must use a narrowly scoped authenticated RPC that derives the caller and organization server-side. Do not expose direct table writes or reuse the match-only `platform_photo_requests` table for training and AI-edit requests.


## 17. Player-page entry point and owner-collected paid services

The paid LIORVEN Studio service must be directly connected to the player's existing LIORVEN page/account, in the same owner-operated pattern used for coach-originated media requests. This is a functional connection only: do not redesign, reorder, recolor, or otherwise alter the already-approved player page layout.

### Player entry
- Add the Studio service request entry within the player's existing page/account experience, not only inside the photographer portal and not as an unrelated standalone marketplace.
- The player selects one of the approved Studio services, describes the requested work, and attaches only source files they are authorized to use.
- The request is bound server-side to the authenticated player's canonical player_records.user_id; the player cannot choose or submit another player's identity.
- The player can see only their own requests, owner responses/quotes, request status, and private deliveries.

### Owner receives and fulfills the service
- Every submitted player service request is delivered to the platform owner's private service inbox, just as coach-originated requests enter the owner's review queue.
- The owner alone reviews, requests clarification, accepts or declines, sets the fee manually, confirms payment manually, starts or supervises the work, reviews quality, and privately delivers the result to the same player's LIORVEN account.
- No photographer, coach, AI provider, or other account collects payment on the owner's behalf or can change the quoted fee/payment state.
- The service is paid and owner-fulfilled. Do not add a payment gateway, wallet, subscription, marketplace, commission, or automatic payment verification.
- No work starts until owner acceptance, any required manual payment confirmation, and the applicable verified processing permissions are in place.
- Delivery is private to the requesting player. Publication, sharing, or adding media to any public page is a separate action requiring the relevant independent permissions and owner approval.

### Separation from coach requests
- Player requests use the studio_service_requests / studio_service_request_events / studio_service_deliveries model described in section 13 and are owned by the requesting player.
- Coach match filming, training filming, and coach-requested AI editing remain in the separate coach_media_requests workflow. Do not merge the two request origins or let a coach act as the player or guardian.
- Both flows converge only at the owner's private review/fulfillment desk; their identity, permissions, payment decisions, delivery recipient and audit history remain separate.

This section clarifies the required connection and owner collection model. It does not mean the player-page button, service inbox, backend, payment handling, or delivery system has already been implemented or activated.

## 18. Photographer role separation — portfolio, published rates and owner-only assignments

This section is the controlling clarification for the photographer network and supersedes any earlier wording that could be read as making the photographer a provider of post-production services.

### Photographer profile and public offer
- Every approved photographer participating in LIORVEN maintains a profile page with examples of their own photography work.
- The photographer lists separate filming rates for mini matches, براعم matches, and ناشئين matches.
- Portfolio items and rate-card changes are subject to owner/platform review before public display. Display the rate category and applicable terms clearly; do not imply availability or a confirmed booking from a displayed price.
- The photographer profile is a portfolio and rate-information page, not a direct booking, direct messaging, payment collection, editing, or delivery channel.

### Requester selection and owner-controlled assignment
1. A player or coach submits a filming request to the LIORVEN owner.
2. In that request, the player or coach selects the LIORVEN photographer profile they prefer and identifies the match category (mini, براعم, or ناشئين), along with the event details.
3. The owner receives and reviews the request, preferred photographer, published rate category, availability, event details, and required filming permissions.
4. The owner confirms the terms and, if approved, sends the actual assignment to the selected photographer through LIORVEN.
5. The photographer receives assignments from the owner only, then accepts or declines and performs the filming if assigned.
6. The photographer uploads the captured source material through the authorized private workflow. The owner reviews it and controls its availability and delivery to the requester.

A selected photographer is a preference, not an assignment. The owner may seek clarification, decline the request, or discuss an alternative if the selected photographer is unavailable. The requester cannot send the assignment directly or bypass owner approval.

### Strict separation from post-production
- The photographer's responsibility ends at filming and uploading the captured source material.
- The photographer does not cut clips, edit footage, create CDs, prepare highlight reels, perform performance analysis, run AI processing, collect post-production requests, or deliver post-production services.
- After filming, a player or coach who wants cutting, a CD, a highlight video, analysis, or another post-production service submits a separate paid-service request to the owner.
- The AI performs the owner-approved processing on authorized source material. The owner reviews the result and delivers it privately to the requesting player's or coach's LIORVEN account.
- Photographer selection, filming approval, capture consent, AI-processing consent, private delivery, and public publication are separate decisions. None implies another.

### Permissions and commercial boundary
- Store the requester's preferred photographer separately from the owner-confirmed assigned photographer.
- Only the owner can approve a request and create/transmit the photographer assignment.
- Published photographer rates are displayed as the photographer's stated filming rates. The owner confirms the applicable terms with the requester before assignment; this section does not authorize direct photographer-to-requester payment collection.
- Keep portfolio assets, private match footage, and AI-generated post-production outputs in separate access scopes.
- Do not repurpose the existing match-only photographer assignment workflow as a direct booking API, and do not weaken existing private storage policies.

This is a product and technical specification only. It does not implement photographer portfolio pages, rate cards, request forms, owner inbox actions, assignment notifications, payment collection, AI processing, or private delivery. No live database, storage, paid provider, or production deployment change is authorized.
