# LIORVEN — Owner Media Service Desk Architecture

Status: technical design proposal only. Not implemented. No live database, storage, permissions, payment handling, AI provider, or production deployment is changed by this document.

## 1. Purpose

Define one private owner work desk that receives two distinct kinds of requests:
- filming requests from players and coaches, where the requester selects a preferred LIORVEN photographer and the owner decides whether to assign that photographer;
- post-production service requests from players and coaches, where the owner receives the request, approves the paid work, the AI performs the approved processing, and the owner reviews and privately delivers the result.

The owner desk may show both request kinds in one inbox, but the records, permissions, workflows, payment decisions, source assets, and delivery recipients must remain separate.

## 2. Request paths

### A. Filming request

`player/coach → filming request to owner → owner review → owner sends assignment → photographer accepts/declines → filming → private source upload to owner → owner review → authorized source access/delivery`

- The requester selects a preferred photographer profile and a match category: mini, براعم, or ناشئين.
- The requester submits the request to the owner, not to the photographer.
- The preferred photographer is only a preference. It is not a booking or assignment.
- The owner checks details, published rate category, availability and required permissions.
- Only the owner can approve and transmit the assignment to the selected photographer.
- The photographer receives the assignment from the owner only, then accepts or declines and performs filming.
- The photographer's work ends at filming and uploading the original captured material through the authorized private workflow.
- The owner reviews the upload and controls any permitted access or delivery to the requester.
- The photographer cannot edit, cut clips, create CDs, produce highlights, analyze performance, run AI processing, collect post-production requests, or deliver finished post-production services.

### B. Post-production service request

`player/coach → paid service request to owner → owner review/quote → manual payment confirmation if required → consent/source validation → AI processing → owner quality review → private delivery by owner → close`

Examples include clip cutting, CD preparation, highlight reels, player introduction videos, and video performance analysis.
- The requester selects the service and provides an instruction/brief plus authorized source references.
- The owner alone reviews, clarifies, accepts/declines, sets the service fee, records manual payment confirmation, authorizes processing, reviews the output, and delivers it privately to the requesting account.
- The AI processes only the source assets explicitly approved for that request.
- No photographer is assigned to post-production and no photographer account receives these requests.
- The result is private by default. Publication is a separate permission and owner decision.

## 3. Photographer profile, portfolio and rate cards

Each approved photographer has a LIORVEN profile containing:
- approved examples of their own photography work;
- a distinct published filming rate for mini matches;
- a distinct published filming rate for براعم matches;
- a distinct published filming rate for ناشئين matches;
- rate effective date and any clear terms/limitations.

Portfolio items and rate changes require owner review before public display. The profile is informational; it is not a direct booking, direct messaging, payment collection, editing, or delivery channel.

Store portfolio assets separately from private event footage and AI outputs. Public portfolio display must not expose identifiable minors or event footage without the required publication permissions.

## 4. Owner inbox behavior

The owner inbox is a unified operational view with two explicit request categories:
1. Filming requests.
2. Post-production service requests.

Each inbox item should show only the information needed for owner action:
- request category and reference;
- requester account and verified player/coach identity;
- submitted date and current status;
- filming category, event details and preferred photographer, where applicable;
- requested service, brief and authorized source references, where applicable;
- required permission/consent check status;
- owner action required.

Owner actions for filming requests:
- request clarification;
- approve or decline;
- confirm or change the preferred photographer to an owner-selected alternative, recording the reason;
- confirm terms and create/send the photographer assignment;
- review uploaded source media;
- authorize the permitted private source handoff or close the request.

Owner actions for post-production:
- request clarification/source material;
- accept or decline;
- set or revise the manual quote;
- record manual payment confirmation;
- approve processing;
- review, reject for rework, approve, privately deliver, revoke delivery, and close.

The inbox must never merge the two request types into one ambiguous status machine. Filters and counts may be combined, but each request retains its own lifecycle and event history.

## 5. Proposed data model boundaries

Names below are proposals only and must be reconciled against the current migration baseline before any implementation.

### Photographer presentation
- `photographer_portfolio_items`: photographer profile reference, private asset reference, public-display review state, permission reference, caption/order, reviewer and timestamps.
- `photographer_rate_cards`: photographer profile reference, match category enum (`mini`, `baraem`, `nasheen`), amount, currency, terms, effective_from/effective_to, publication review state and owner audit fields.

### Filming requests and assignments
- `filming_service_requests`: requester user ID, requester type, canonical player/coach reference, event category, event details, preferred photographer ID, owner-confirmed assigned photographer ID, status, owner decision and timestamps.
- `filming_request_events`: append-only history of requester submissions, owner decisions, preference/assignment changes, photographer responses, capture status, uploads and closure.
- `filming_assignments`: one owner-created assignment linked to a filming request and approved photographer, with assignment brief, minimum necessary event details, response and completion timestamps.
- `filming_media_assets`: private source media references, request/assignment linkage, uploader, metadata, checksum, review state, retention and permission references.

### Photographer payout contact — owner-only
- Each photographer may submit one payout destination for receiving filming fees from the platform owner: either an InstaPay identifier/number or an e-wallet number, with an explicit destination type.
- This is a private payout contact detail, not a public profile field and not part of the published rate card. It must never appear on the photographer's public page, to players/coaches, to other photographers, or in ordinary photographer profile reads.
- Only the platform owner may retrieve and view the saved destination. The photographer may enter or replace it through a narrowly scoped secure submission action; after submission, the value is not returned in photographer-facing reads or responses.
- Store the value encrypted at rest using server-side secret management; never place encryption keys in client code. Do not expose the raw value through direct table SELECT, general profile RPCs, logs, analytics, event payloads, error messages, or exports.
- Use a dedicated owner-only read action and a restricted write action for the photographer's own profile. Record who changed the destination and when, but audit events must not contain the actual number/identifier.
- Do not infer payment automation, a wallet balance, commission, split, escrow, or automatic settlement. The owner uses the private destination to make any agreed payout manually.
- Define retention and secure replacement/deletion behavior before production implementation.

### Post-production
Keep the separate `studio_service_requests`, `studio_service_request_events`, and `studio_service_deliveries` proposal from section 13 of `docs/ai-media-performance-studio-design.md`. Do not store post-production work as a photographer assignment or in the match-only `platform_photo_requests.delivery_files` field.

### Audit and consent
- Use append-only event tables with update/delete/truncate protections.
- Keep capture, AI processing, private delivery, portfolio display, and public publication permissions separate and versioned.
- A requester's role or a photographer's assignment does not itself prove consent for every player appearing in footage.
- Preserve the distinction between a preferred photographer and the owner-confirmed assigned photographer.

## 6. Authorization model

- Player/coach: create filming and post-production requests only for their own verified account scope; select a preferred photographer; read only their own requests and authorized deliveries.
- Photographer: read only assignments explicitly created by the owner and assigned to that photographer; accept/decline; upload only to the assigned private request path. No access to the general owner inbox, unrelated requests, post-production requests, player private records, or AI output review.
- Photographer payout details: photographer can submit/replace their own destination but cannot read it back after submission; owner-only retrieval is enforced server-side and at the database permission layer.
- Owner: review both queues; approve/decline; assign photographers; manage portfolio/rate publication; view payout destinations; authorize AI processing; review and deliver outputs; manage revocation and closure.
- All authorization is enforced server-side. Never trust a client-supplied requester ID, coach ID, player ID, photographer assignment ID, payment status, consent flag, or owner role.
- Derive the authenticated actor from the session and resolve canonical player/coach links server-side. The preferred photographer ID is validated against an approved photographer profile; only the owner may convert it into an assignment.
- Use narrow authenticated RPCs/Edge Functions for state transitions. No broad direct client writes to request, event, assignment, consent, payment, or delivery tables.
- Keep media storage private and use short-lived signed links after request-, role-, and state-specific checks. Do not weaken existing photographer storage policies or reuse the existing photographer folder for unrelated AI outputs.

## 7. Commercial boundaries

- Photographer rate cards are the photographer's published filming prices, shown separately by match category. The owner confirms the applicable rate and terms during request review before sending an assignment.
- The photographer's InstaPay/e-wallet destination is visible only to the owner and is used for manual payout by the owner. It does not establish who collects the filming fee from the requester or any commission/split arrangement.
- Do not infer or implement a payment recipient, split, commission, escrow, or automated collection for filming from the existence of a published rate. Any requester-side collection and the exact settlement arrangement must be specified before implementation.
- Post-production is a separate paid service managed by the owner: owner sets the fee and records any payment confirmation manually.
- No payment gateway, wallet, subscription, marketplace, commission engine, or automated payment verification is included.

## 8. Required acceptance tests

1. A player/coach can submit a filming request to the owner and select an approved preferred photographer.
2. The requester cannot message, book, or assign the photographer directly through the workflow.
3. A preferred photographer is not treated as assigned until the owner creates the assignment.
4. A photographer sees only owner-created assignments assigned to that photographer.
5. A photographer cannot see post-production requests or owner-only notes.
6. A photographer can upload only source footage for an accepted assignment.
7. A photographer cannot create edits, CDs, highlights, analysis, or post-production deliveries.
8. Portfolio and rate-card changes remain hidden until owner approval.
9. Rate categories are independently represented for mini, براعم and ناشئين matches.
10. Portfolio display is blocked when the required publication permission is missing or withdrawn.
11. A player/coach post-production request enters the owner service inbox, not the photographer portal.
12. AI processing cannot start before owner approval, source validation and required processing permissions.
13. Only the owner can set the post-production fee and record manual payment confirmation.
14. A player cannot read another player's request or delivery; a coach cannot impersonate a player or guardian.
15. Private source footage and AI outputs are not publicly accessible.
16. All owner decisions, assignments, photographer responses, uploads, processing decisions, deliveries and revocations create append-only audit events.
17. A non-owner cannot list or mutate the owner inbox.
18. A filming rate card does not silently determine payment collection or settlement behavior.
19. A photographer can submit or replace their own payout destination, but cannot retrieve or read the saved value after submission.
20. Only the platform owner can retrieve the raw payout destination; players, coaches, other photographers, anonymous users and ordinary profile endpoints cannot.
21. Payout destination values never appear in logs, audit events, public profiles, exports or error responses.

## 9. Implementation sequence

1. Reconcile this proposal with the existing live schema audit and photographer RPC/storage contracts.
2. Confirm the exact canonical identity links for player, coach and photographer accounts.
3. Design the isolated test schema, constraints, RLS and narrow RPCs; do not apply to live Supabase.
4. Implement owner inbox read/actions in an isolated branch after backend authorization exists.
5. Implement photographer portfolio/rate-card review and display.
6. Implement requester filming form and preferred-photographer selection.
7. Connect owner-created assignments to the existing photographer accept/decline/upload path without weakening its policies.
8. Implement the separate player/coach post-production request and delivery flow.
9. Implement the encrypted owner-only photographer payout contact and test all read/write boundaries.
10. Run the full negative authorization and consent tests with separate test identities.
11. Keep AI provider integration, paid services, live migrations and production activation disabled until separately approved.

No implementation or production activation is claimed by this document.
