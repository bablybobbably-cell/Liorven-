# LIORVEN — Photographer Still-Photo Workflow Design

Status: implementation design only. No database migration, storage-policy change, or live-data change has been applied.

## 1. Scope

This workflow adds individual player still photographs to the existing photographer network. It does not replace the current match-video delivery workflow and does not make any image public by default.

The capture standard is maintained in `docs/photographer-capture-standard.md`. Its version must be referenced by each accepted assignment and undertaking.

## 2. Records required

Use separate records for separate evidence. Do not overload `platform_photo_requests.delivery_files`, which currently represents assignment-level video delivery.

### A. Assignment undertaking event

One immutable acceptance event per photographer and assignment:
- assignment/request ID;
- photographer profile ID and authenticated user ID;
- capture-standard version and content hash;
- undertaking version and content hash;
- accepted timestamp (database time);
- actor/session audit metadata available under the platform's privacy policy.

A new version requires a new acceptance event. Never rewrite an earlier acceptance.

### B. Player photography authorization

One authorization record per player and assignment, with distinct purposes:
- permission to photograph and privately deliver to LIORVEN;
- permission to display/publish, separately optional and defaulting to false;
- identity of the person legally/appropriately authorizing and the verification method/reference;
- minor/adult status as determined by the platform's approved age policy at the event time;
- responsible adult present at session (name/role and confirmation);
- exact consent text/version, decision, timestamp, withdrawal timestamp/event and reviewer status.

Do not infer authorization from a generic team checkbox, a document upload, or the photographer's own declaration. A withdrawn, missing, disputed or unverified authorization blocks capture upload and publication until resolved. Age and legal authority rules must follow separately approved legal policy; do not hard-code a new age threshold in this feature.

### C. Still-photo asset

One record per uploaded image:
- assignment ID, player canonical `player_records.user_id`, uploader/photographer ID;
- private storage object path (never a public URL);
- original filename retained only if necessary; generated opaque storage filename;
- MIME type, byte size, width, height, checksum and upload timestamp;
- photo role: `profile_portrait`, `full_body`, `action_shooting`, `action_passing`, `action_dribbling`, or `goalkeeper_action`;
- review status and reviewer decision/reason;
- publication status and the exact separate publication-authorization reference.

Reject unsupported MIME types, malformed images, excessive file sizes, and images that fail the required portrait ratio/resolution checks. Do not silently mark an incomplete photo set complete.

### D. Delivery and deletion events

Append-only events for:
- photographer confirms original-file delivery;
- platform confirms receipt and integrity;
- photographer confirms local-copy deletion;
- exception/incident reported;
- administrator records a correction or dispute as a new event.

A deletion declaration is evidence of the photographer's statement, not technical proof that every external backup was erased. The UI must say "photographer confirmed deletion", not "all copies verified deleted".

## 3. Required state flow

`draft → assigned → undertaking_accepted → consent_verified → capturing → uploaded_private → under_review → approved_private → published`

Alternative terminal/holding states:
- `blocked_consent`: required permission absent, withdrawn or disputed;
- `rejected`: quality, safety or policy failure;
- `returned_for_reshoot`: incomplete or unusable photo set;
- `cancelled`: assignment cancelled.

Publication is a separate transition from approval. It requires both an explicit publication permission for that player/image scope and an authorized LIORVEN review decision. No transition may skip consent verification or review.

## 4. Server-side authorization rules

- Photographer can read only assignments assigned to their linked approved photographer profile.
- Photographer can upload only to the private folder for an accepted assignment and only for a player whose photography authorization has been verified for that assignment.
- Photographer cannot set consent as verified, approve/reject images, authorize publication, create public URLs, or change another photographer's records.
- Guardian/authorized representative decisions must be written through a narrow server-side action that validates the actor's authority. Never expose direct client INSERT/UPDATE on consent evidence tables.
- Platform owner/reviewer actions must be separately authorized and audited.
- All reads of sensitive consent evidence and all review/publication decisions should be audited.
- Keep the existing private storage bucket private. Do not weaken existing policies or grant broad bucket access to implement this workflow.

## 5. Minimum photo-set validation

For each player, require:
- one profile portrait;
- one full-body portrait;
- two or three action photos, including goalkeeper-specific action for a goalkeeper.

Check orientation 4:5 and at least 2000 pixels on the long edge. A quality reviewer may return the set for reshoot. Technical metadata checks do not replace human review of suitability, respectful presentation, or child-safeguarding concerns.

## 6. Publication and access

- New images remain private after upload and after approval.
- Generate short-lived signed viewing links only after checking the viewer's role and the image's current status.
- Public profile display requires a separate, current publication authorization and an approved image.
- Withdrawal immediately blocks new publication/view links; already downloaded copies cannot be recalled, so the withdrawal flow must explain this limitation and initiate the platform's takedown/retention process.
- Do not include phone numbers, full birth dates, guardian details, or other personal data in filenames, object paths, EXIF metadata, or public image metadata.

## 7. Acceptance tests before activation

1. Unapproved or unlinked photographer cannot see or upload assignment files.
2. Photographer not assigned to a request cannot read or write its objects.
3. Missing, withdrawn, disputed or unverified player authorization blocks upload.
4. Authorization for player A cannot authorize player B.
5. Photography consent cannot authorize publication.
6. Rejected or pending-review images cannot be published.
7. Publication without a separate current authorization is denied server-side.
8. Photographer cannot change review, consent, publication, or deletion-event records.
9. Only an authorized reviewer can approve/reject; every decision is audited.
10. A failed or partial upload does not mark the player's required photo set complete.
11. Re-upload/reshoot preserves the prior asset and review history rather than overwriting evidence.
12. A deletion confirmation is stored as a declaration with actor and timestamp and is never represented as independently verified deletion.

## 8. Safe implementation order

1. Recover and reconcile the original SQL source for existing applied migrations and confirm the exposed PostgREST schema.
2. Design the minimal tables, constraints, private storage path, RLS and narrow server-side RPCs against a reproducible isolated test baseline.
3. Test with separate photographer, guardian, player and platform-owner identities, including all negative cases above.
4. Add the UI only after the server-side checks exist; never rely on disabled buttons or client-side state for authorization.
5. Keep still-photo upload and publication disabled until the migration, RLS, RPC and storage tests pass.

## 9. Current implementation boundary

The current `PhotographersNetwork` page displays the capture guide and still uses the existing `delivery_files` flow for match-video uploads. It does not yet implement individual still-photo upload, per-player authorization, undertaking event capture, image review/publication controls, or deletion-event recording. This document is a design artifact, not evidence that those functions are live.
