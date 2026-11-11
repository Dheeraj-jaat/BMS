# AI_CORE working agreement

Read README.md and every project/*.md record before changing this project. The source brief is docs/product/MASTER_BUILD_BRIEF.md; it describes the intended product, not verified implementation.

User instruction: continue autonomously within authorized scope, always check for errors. Earlier step-by-step approval gating was superseded on 2026-11-10. Preserve existing SSD data. Do not format, repartition, encrypt, rename, or remove pre-existing external-volume contents. Target-specific destructive permission remains required.

Develop locally. Verify exact external volume label AI_CORE and identity before external writes. Stage deployments into a NEW version-specific directory only after dry run; refuse collisions. No unsupported security or portability claims. Never log passwords, tokens, document contents, or session URLs. No cloud fallback or generated-code execution.

Run npm run check and npm test after changes; meaningful failure-path tests are required for security/storage/concurrency changes. Compile the macOS wrapper after changing it. Record failing approaches and fixes. Do not weaken assertions to make tests pass. Update CURRENT_STATE.md, NEXT_ACTIONS.md and SESSION_LOG.md at session end. Commit coherent passing source and documentation. Releases and runtime data are ignored by Git.

No production-release gate may pass without independent security review, verified backup/restore, signed release metadata, clean-host testing, and all claimed platform tests. An ad-hoc signature is not a production signature. A native app is not a VM isolation boundary.
