# Roadmap and stage gates

0. Discovery/charter: inventory, safe target, requirements, risk/license records, Git. Complete only when records are reviewed.
1. Feasibility: native window, local model, encrypted store, relative paths, network/file boundaries, disconnect recovery. In progress. Missing gates cannot be waived by a running demo.
2. Vertical slice: one profile, chat/RAG/browser, permission UI, backup/restore, SSD/clean-install checks. Partial implementation; browser and full gate pending.
3. Profiles/vault/policy: isolated profiles, recovery-capable credential vault, OAuth, explicit execution modes. Not implemented.
4. Model platform: multiple adapters, install/license UI, policy router, cloud credentials, evaluations. Five pinned text models through Ollama plus local image/music/video workers; install UI and cloud providers remain pending.
5. Network privacy: enforced modes, VPN/Tor integrations, kill switch, leak tests. Not implemented.
6. Productivity: coding/research/documents/search modules. Text/Markdown notes and PDF/DOCX text extraction, editing, search and retrieval implemented; rich documents and other studios pending.
7. Creative studios: local image, short music and short video previews, cancellation and explicit exports implemented and tested on this Mac. Basic preview rotation/crop, trimming, normalization and undo are implemented; full editors, voice and broader media workflows remain unimplemented.
8. Automation: approvals, idempotency, logs, timeouts, compensation. Not implemented.
9. Authorized lab: isolation and explicit scoped testing. Not implemented.
10. Cross-platform: verified vertical slice per platform, packaging and signing. Not implemented.
11. Hardening: independent security/privacy/accessibility/performance reviews. Pending.
12. Release: signed packages, SBOM, recovery, verified restore, claims review. Blocked on prior gates.
