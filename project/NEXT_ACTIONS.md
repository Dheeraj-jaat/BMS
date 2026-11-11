# Next actions

1. Extend browser regression coverage to accessibility and longer sessions; the current typing, reload, unlock, local chat, import, backup/restore and launcher lifecycle checks passed.
2. Resolve native cold-start/file-access behavior with an explicit storage chooser and real clean-host tests. Keep it experimental until these pass.
3. Replace the development vault format with reviewed envelope encryption, separate wrapped data keys, recovery keys, and tested migration/rollback.
4. Implement the separate browser workspace with profile isolation and explicit network/device/sharing policy; test normal/failure paths.
5. Add multiple saved profiles and identity-safe background task cancellation.
6. Complete Stage 1 storage/network/disconnect spikes and ADR review before claiming the Stage 2 gate.
7. Implement productivity modules in the brief, then creative, automation, and authorized lab modules under their own acceptance gates.
8. Obtain platform signing/notarization credentials and actual Windows/Linux test hosts before release claims.
9. Require independent security review, SBOM/license bundle, clean-host deployment, backup/restore and rollback before production.

The user has authorized continued work without step-by-step approval. Preserve data and report unresolved failures honestly. Do not ask permission for routine reversible fixes; obtain target-specific approval for destructive changes to existing SSD data.
