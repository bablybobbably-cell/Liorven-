# LIORVEN — Photographer Capture Standard

Status: approved product specification; implementation is pending.

## 1. Purpose

All photographers working for LIORVEN must use one consistent capture standard so player profiles and team galleries have a uniform, professional appearance.

## 2. Required photo set per player

1. **Profile portrait:** crop from chest upward; player faces the camera; club shirt visible; no cap or sunglasses.
2. **Full-body portrait:** head to feet visible; player wears the playing kit and holds/stands with a football.
3. **Action photographs:** two or three images showing shooting, passing and dribbling. For goalkeepers, use goalkeeper actions such as making a save.

Do not substitute AI-generated images or alter a child's facial features/body shape.

## 3. Shared capture conditions

- Background: plain, or a softly blurred pitch. Use the same location/background for every player on the same team wherever practical.
- Light: soft daylight. Avoid harsh direct sunlight on the face and close flash.
- Orientation and framing: portrait 4:5.
- Resolution: at least 2000 pixels on the long edge.
- Camera height: approximately level with the player's chest.
- No beauty filters, face reshaping, skin smoothing, body reshaping, or edits that change the player's appearance. Basic exposure, white balance, crop and straightening may be used only when they do not alter identity or physical features.

## 4. Safeguarding and consent for minors

- Do not photograph a minor until the required guardian consent has been obtained and recorded for the specific photography purpose.
- A parent/guardian must be present, or a designated responsible representative of the club/academy must be present throughout the session.
- Consent to take and deliver photographs is separate from consent to publish/display them publicly. Uploading a photo does not itself authorize public display.
- If consent is missing, unclear, withdrawn, or disputed, stop the session and do not upload or publish the affected images until the issue is resolved.
- Do not collect unnecessary personal information in image filenames or metadata.

## 5. Photographer undertaking

Before receiving or accepting a photography assignment, the photographer must acknowledge an undertaking that they will:

1. Follow this capture standard and safeguarding requirements.
2. Deliver the original, unfiltered files to LIORVEN through the approved private upload route.
3. Not publish, post, forward, sell, license, or otherwise share the images independently.
4. Not keep working copies after LIORVEN confirms successful receipt and the photographer has completed the required secure deletion of local copies, including copies in camera cards, phones, computers, cloud sync folders and third-party transfer services.
5. Notify LIORVEN immediately if a device, storage card, account or transfer link containing the files is lost, exposed or accessed without authorization.
6. Confirm delivery and deletion through a recorded declaration.

The platform must not describe deletion as complete until it has received the photographer's confirmation. Backup and recovery copies under LIORVEN's own controlled retention policy are handled separately and must not be represented as photographer-held copies.

## 6. Required LIORVEN workflow

1. Owner/admin assigns an approved photographer and a team/session.
2. The photographer sees this standard and the undertaking before accepting the assignment.
3. The club/academy confirms the responsible adult and the required guardian-consent status for each minor being photographed.
4. The photographer captures the required photo set and uploads it privately.
5. LIORVEN checks file completeness, image quality, consent status and safeguarding compliance.
6. Images remain private and unpublished until the applicable publication permission and platform review are confirmed.
7. Photographer confirms secure deletion of local copies after successful receipt; the confirmation is retained with the assignment record.

## 7. Implementation gaps found in the current photographer page

The current `PhotographersNetwork` page supports photographer registration/approval, assignment acceptance and delivery of match video files. It does not yet implement the approved still-photo set, the 4:5/2000px capture checklist, a photographer undertaking, per-minor consent verification, a photo-review/publishing gate, or a recorded deletion confirmation.

Do not treat the current video-delivery flow as completion of this specification. Do not enable public image publishing or infer guardian consent from a generic assignment checkbox.

## 8. Acceptance criteria

- Photographer must acknowledge the current version of this standard before accepting an assignment.
- Each player has a checklist for portrait, full-body and action images; goalkeeper action requirements are supported.
- Minor photography is blocked unless the required guardian consent and responsible-adult presence are recorded.
- Still images are uploaded to private storage and linked to the correct player and assignment.
- Publication remains blocked until the separate publication permission and LIORVEN review are satisfied.
- Photographer delivery and deletion confirmations are recorded with actor and timestamp.
- A failed upload, missing consent, withdrawn consent or failed review never silently marks the photo set complete.


## 9. Existing database shape verified (read-only inspection)

The live schema currently has:

- `platform_photographers`: photographer profile, approval status and optional linked user account.
- `platform_photo_requests`: team/session request, assigned photographer, workflow status, and a `delivery_files` JSONB array currently used by the page for video deliveries.
- The current page uploads video objects to the private `liorven-media` storage bucket and records file metadata in `delivery_files`.

The existing request record has no dedicated player identifier, per-player consent reference, photographer undertaking version/acceptance record, photo review decision, publication authorization, or deletion-confirmation event. The existing `delivery_files` array is not sufficient evidence of any of those controls.

Implementation must therefore add a properly permissioned, auditable photo-delivery/consent model and enforce it server-side before accepting minor-player images or allowing publication. Do not simply relabel the existing video-delivery JSON as a complete photo workflow. No live database objects or data were changed during this inspection.


## 10. Private storage policy review (read-only)

The existing `liorven-media` storage policies were inspected:

- Photographer upload is restricted to the `photographers/{request_id}/...` folder and requires an approved photographer, an accepted assignment, and a request in confirmed/filming status; platform owner upload is also allowed.
- Photographer read access is limited to the owner or the photographer assigned to that request.
- Delete access for the photographer folder is platform-owner-only.

This is a useful private assignment-level boundary for existing match-video delivery. It does **not** establish that a particular player's guardian consent exists, that a particular image is authorized for publication, or that a photographer has deleted local copies. The policy is request-scoped, not player/consent-scoped.

Therefore, keep all new player still-photo deliveries private and do not enable any public URL or public gallery path. Before using the current photographer folder for player photos, add server-validated per-player consent checks and auditable photo metadata/review records. Do not weaken the existing storage policies to make uploads easier.
