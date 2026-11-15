# Immediate continuation

1. Complete pinned model downloads using scripts/download-media.py (text <exact ID>, image, music, video). Verify text with scripts/verify-model.mjs; media with scripts/verify-media.py.
2. Run scripts/evaluate-models.mjs for real text tasks. Run runtime/media-venv/bin/python scripts/evaluate-media.py <kind> for real generation; do not mark media tested before success. Inspect actual images/audio/video and test each through the application.
3. Retest the top-right picker, draft retention, cancellation, media playback/export and lock in the actual browser. Update feature availability and records from evidence, then commit the passing work.

# Next actions

1. Expand model evaluations to multi-turn, coding, multilingual and adversarial source cases. The Thinking/Instruct mismatch is repaired and four synthetic checks pass, but general answer and citation quality remain unverified.
2. Extend browser coverage to accessibility, multi-tab editing, and longer sessions. Notes now support creation, reading, editing, and content search with failure-path tests.
3. Resolve native cold-start/file-access behavior with an explicit storage chooser and real clean-host tests. Keep it experimental until these pass.
4. Replace the development vault format with reviewed envelope encryption, separate wrapped data keys, recovery keys, and tested migration/rollback.
5. Implement the separate browser workspace with profile isolation and explicit network/device/sharing policy; test normal/failure paths.
6. Add multiple saved profiles and identity-safe background task cancellation.
7. Complete Stage 1 storage/network/disconnect spikes and ADR review before claiming the Stage 2 gate.
8. Implement productivity modules in the brief, then creative, automation, and authorized lab modules under their own acceptance gates.
9. Obtain platform signing/notarization credentials and actual Windows/Linux test hosts before release claims.
10. Require independent security review, SBOM/license bundle, clean-host deployment, backup/restore and rollback before production.

The user has authorized continued work without step-by-step approval. Preserve data and report unresolved failures honestly. Do not ask permission for routine reversible fixes; obtain target-specific approval for destructive changes to existing SSD data.
