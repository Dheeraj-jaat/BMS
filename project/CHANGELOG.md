# Changelog

## 0.1.7-dev
- Rename visible product and launchers to BMS while preserving legacy storage/runtime compatibility.
- Add reproducible real screenshot capture and a JECRC academic report/presentation package with dated evidence.
- Clarify locked controls with an Open workspace banner and accurate locked status; verified in the actual browser.
- Repeat real generation across all ten models and retain two intermittent image timeouts alongside passing retries.
- Added up to 20 named conversations with switching, rename/delete, per-tab drafts and encrypted backup inclusion.
- Reject stale-tab conversation writes; validate archive limits and guest conversion before storage.
- Added actionable disconnected/expired-session/build-mismatch recovery without resubmitting actions.
- Serialize launcher starts/stops, check prerequisites, and clean up owned children on startup timeout.
- 74 Node tests, eight launcher tests, real conversation-context checks and browser failure-path regressions pass.


## 0.1.6-dev
- Prefer verified LTX when entering Video, retaining explicit model choices and fallback when unavailable.
- Fixed a delayed-poll race that could hide completed answers until the next refresh.
- Added exact saved-note exports and cited Markdown/text conversation exports with model attribution.
- Added literal code blocks, Copy code and Copy answer with clipboard failure handling.
- Guarded export storage against missing roots and symlink export directories, with interrupted-write tests.
- Added college demo documentation, one-click model/service preflight, and broader browser regression coverage.

## 0.1.5-dev
- Added Qwen3.5, Z-Image, tested quality/length presets, seeds and a faster 384-pixel FLUX draft.
- Added rotate/flip/crop, trim, audio normalization and bounded undo inside the studio.
- Added local PDF/DOCX text imports with cancellation and atomic saves.
- Repaired interrupted model downloads and resumable free-space checks.
- Enabled tested LTX 4/8-second and 768 × 480 presets after fixing text-encoder and video-decoder memory usage.
- Corrected LTX T5 position buckets/GELU against the reference implementation and added numerical regression tests.
- Expanded browser, parser, worker and concurrency checks.

## 0.1.4-dev
- Fixed misnumbered study-plan headings with schema-constrained entries, count validation and app-rendered numbering; retained earlier failing evidence.
- Added a visible top-right switcher for four pinned local text models and three creative models.
- Added local image, short music and short video previews with explicit PNG/WAV/MP4 exports.
- Added real-media integrity/generation checks, offline model loading, license labels and generation progress.
- Fixed cancellation and oversized-output races, preserved typing across model switches, and repaired media packaging/runtime paths.
- Expanded failure-path coverage to 44 passing tests. Native remains experimental.

## 0.1.3-dev
- Replaced the cutoff-prone Thinking default with pinned Qwen3 4B Instruct 2507 and verified all model layers.
- Added real-model evaluations and adapter tests for reasoning separation, cutoffs, empty/oversized output, and changed manifests.
- Clarified actual app capabilities and citation instructions in the model prompt.
- Added citation-to-note navigation; kept profile and lock controls visible at narrow widths.
- Verified new chat drafts survive earlier answer completion, and invalid note saves preserve drafts.

## 0.1.2-dev
- Added note creation, reading, editing, and content search in Knowledge.
- Reject stale edits and clear obsolete AI source excerpts after edits.
- Preserve unsaved editor drafts across polling; clear editor contents on lock.
- Prevent profile conversion during inference and preserve a newly typed chat draft when an earlier answer finishes.
- Expanded the automated suite to 23 passing tests.

## 0.1.1-dev
- Replaced unreliable embedded-browser backup downloads with verified local backup files and tested browser restore.
- Fixed draft loss during background refresh and reduced unnecessary UI rebuilding.
- Added memory-only temporary sessions and safe conversion to a new encrypted profile.
- Corrected model response handling and pinned manifest validation.
- Added project-local runtime lifecycle and browser-first start/stop launchers.
- Preserved browser session authentication across reload.
- Exposed full requested feature checklist with explicit implementation gaps.
- Kept unreliable native behavior experimental; expanded regression tests.

## 0.1.0-dev
- Initial encrypted single-profile/local-chat/text-retrieval feasibility implementation.
- Experimental Swift window, backup/restore, local security boundaries and project records.
