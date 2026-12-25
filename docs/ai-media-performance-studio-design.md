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
