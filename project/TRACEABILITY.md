# Requirement traceability

The master brief is retained verbatim in docs/product/MASTER_BUILD_BRIEF.md. REQUIREMENTS.md catalogs its numbered and bulleted requirements. No requirement is marked fully verified merely because a function exists.

| Brief area | Implementation | Evidence | Remaining gate |
|---|---|---|---|
| Safe discovery / charter | Local repository, disk inventory, charter and risk records | Session log | Reverify disk before any future write |
| Persistent memory | project records and Git checkpoint | Repository | Maintain on every session |
| Architecture | Browser-first local development service; experimental native wrapper | DECISIONS, native build | VM feasibility, native lifecycle, all platform adapters |
| Encrypted vault | packages/vault/vault.mjs | vault tests, live backup restore | Wrapped keys, recovery, review, migrations |
| Identity | One saved profile plus memory-only temporary session | Three temporary-session tests | Multiple isolated profiles and credentials |
| Local AI | packages/model-router/router.mjs | Pinned model/blob hashes, live smoke, browser and native chat | Broad evaluations, other runtime/providers |
| Knowledge | Text/Markdown notes, PDF/DOCX text imports, editing, search and bounded lexical retrieval | HTTP tests and browser editor/search | OCR, other Office formats, malware checks, encrypted vector index |
| UI | apps/command-center/public | Browser typing, draft persistence, chat, document flows | Full accessibility audit, all workspaces |
| Permissions | Explicit file selection; no shell execution or cloud adapter | Host/Origin/auth negative tests | Full broker, OS enforcement, clipboard/device policy |
| Modes / privacy | Local AI label; no enforced Offline claim | Source review | Firewall, VPN/Tor, leak tests, real isolation |
| Backups | Verified local encrypted backup; restore only to empty destination | Vault test, live smoke and browser backup/restore | Native chooser reliability, disaster recovery exercises |
| Browser | Not implemented as a separate profile-isolated browser | Feature checklist | Entire module |
| Productivity / creative / automation / lab | Text notes, PDF/DOCX extraction, local image/music/video generation and basic preview editing; automation and lab modules not implemented | Feature checklist, Knowledge tests and real-media/browser evidence | Rich documents and remaining modules with acceptance tests |
| Release / SSD / cross-platform | No production release or SSD deployment | Compatibility matrix | Signing, SBOM, clean host, disconnect, rollback |

Browser hosting the command center does not satisfy the separate Browser workspace requirement. Guest memory sessions do not satisfy the full Disposable mode security/cleanup mandate. A single encrypted file does not satisfy the final credential-vault mandate.

LTX creative continuation (2026-11-18): pinned weights, 4/8-second and 768 × 480 presets, per-layer text encoding, reference T5 corrections and context-preserving decoder convolution chunks are implemented. Evidence: media-ltx-video-2b-*-generation.json, ltx-numerical-checks.json and browser-ltx-video.json. Full video timeline/composition/audio-track requirements remain incomplete.

Research/code continuation (2026-11-21): REQ-135 and REQ-212 have additional implementation evidence in packages/documents/export.mjs, API export routes and the browser controls. Evidence: tests/exports.test.mjs, server export tests, browser-research-export.json, browser-creative-document-upgrade.json. These implement local note/transcript export with exact source provenance, not web collection or full citation management. Literal code display/copy assists Coding Studio but does not implement editor, terminal, Git or execution. Browser refresh regression and independent profile backup/restore were rechecked. docs/demo/COLLEGE_DEMO.md documents current demonstration scope without passing full-product gates.

Conversation/recovery continuation (2026-11-22): named library, per-tab drafts, encrypted persistence and stale-tab conflict checks are implemented in the vault conversation module and API/UI. Tests cover legacy read without rewriting, backup/restore, locked/busy/failed-write states, source removal, generation context separation, dropped responses and old builds. Launcher concurrency is tested with independent processes. This does not implement multiple profiles, production schema migration/rollback or permanent bookmark URLs.
