# Demonstration verification — 23 November 2026

Build **0.1.7-dev** was tried in the visible app and through isolated browser tests. Typing, sending a real question, receiving 42 and typing another draft worked; the visible browser recorded no warnings/errors. Locked controls now have an explicit **Open workspace** action and accurate status.

- All five text models: 25/25 fresh citation, arithmetic, code, plan and poetry cases.
- All five creative models: fresh real browser generation. Z-Image 27.3 s, MusicGen 20.8 s, ModelScope 73.6 s, LTX fast 67.5 s; FLUX preview also passed. These runs use fast/short presets, not every preset.
- Browser regressions: conversation/recovery, retained drafts, PDF/DOCX imports, citations, copy/export, encrypted backup/restore, media editing/playback and lock clearing passed.
- Application checks: 74 Node tests, eight launcher tests, seven document-parser tests and syntax in 42 JavaScript files passed. Experimental native package rebuilt and ad-hoc signature verified.

**Unresolved intermittent issue:** two earlier FLUX UI runs exceeded the 180-second deadline. Direct worker and full browser retries passed while kept awake. Sleep events were observed, but causation is unproven. Keep the Mac awake with its lid open for the demo. These results do not establish zero errors or completion of the full roadmap.

Evidence: [consolidated test record](../../project/evidence/hands-on-test-2026-11-23.json) and [retained image timeouts](../../project/evidence/image-preview-timeout-2026-11-23.json). No saved user profile or external SSD data was changed.

---

# Demonstration verification — 22 November 2026

Build **0.1.7-dev** adds named conversations and connection/launcher recovery. On this Mac, 74 Node tests, eight Python launcher tests, syntax in 42 JavaScript files, Python/shell syntax and the experimental native build/ad-hoc signature pass. No dependencies or model weights changed.

- Browser checks pass new/rename/switch/delete, separate drafts, encrypted persistence, lock/unlock, literal titles and layouts at 390/700/1440 pixels.
- A completed request with a lost response reconciles on reconnect without repeating inference. Stalled reads time out. Expired sessions and old service builds show recovery instructions. A stale tab cannot send into another conversation.
- Actual Qwen3 inference passes three browser turns across two conversations, including recalling the original topic after switching back. A fresh default-model arithmetic/cited-answer/encrypted-backup smoke also passes.
- Existing refresh-race, research export/copy and independent-profile backup/restore browser suites pass again. Creative generation implementations are unchanged; their latest actual-generation evidence is dated below, not newly generated in this update.
- Three simultaneous launcher processes reuse one service in an isolated test. Old-service compatibility, start/stop, lock timeout, invalid session addresses, old Node versions, early exit and owned-child timeout cleanup are covered. HTTP error responses are explicitly closed; the final launcher suite emits no resource warnings.

The locked, idle live service was upgraded; saved profile ciphertext remained byte-identical. Preflight reports all five text and five creative models ready, with all catalog presets available. These are bounded tests, not a guarantee of zero errors. The complete roadmap and production release gates remain open.

New evidence: `browser-conversations-recovery.json`, `browser-conversations-live.json`, `maintenance-0.1.7.json`, `continuation-0.1.7.json`, and the conversation/launcher test files.

---

# Demonstration verification — 21 November 2026

Build **0.1.6-dev**, tested on this Apple M4 / 16 GB Mac using the local browser interface. The live app was restarted only while locked/idle; its saved profile bytes were unchanged. The refreshed page loads all ten model choices without JavaScript errors. Check AI_CORE.command passes service, runtime, model and preset readiness.

| Area | Fresh evidence |
|---|---|
| Application tests | 61 Node tests; syntax in 38 JavaScript files; launcher shell syntax |
| Text models | All five Qwen models, 25/25 citation/arithmetic/code/plan/poetry cases |
| Real browser research | PDF/DOCX import/search, Qwen3.5 answers, citation source snapshots, Markdown export |
| Exports and copy | Markdown/plain text, exact saved-note bytes, Unicode/code copying, clipboard denial, stale two-tab changes, failed writes |
| Refresh and typing | Reproduced stale-poll bug fixed; answer appears, next draft survives, reload preserves authentication |
| FLUX | Actual image generation, rotate, undo and lock clearing |
| Z-Image | Actual image generation and byte-identical PNG export; latest 29.3 s |
| MusicGen | Actual 5.06-second WAV, playback and byte-identical export; latest 21.3 s |
| LTX | Actual four-second video, cancel, playback, trim, undo and exact MP4 export; latest 77.7 s |
| ModelScope | Actual two-second video, playback and exact MP4 export; latest 80.1 s |
| Saved profile | Guest conversion, wrong password, lock/unlock, encrypted backup and UI restore into an independent empty directory |
| Layout | Chat/notes export controls at 390, 700 and 1440 pixels |
| Experimental native package | Rebuilt; ad-hoc signature verified; cold start/file chooser still not release-qualified |

Machine-readable reports are in `project/evidence/`. The comparison fixtures are synthetic and never use a real user profile. Some UI tests deliberately supply a synthetic model reply or reuse prior generated media; their reports state this. Actual model-generation reports are separate.

Two early media test waits lacked sufficient diagnostics and stalled. The improved request/response checks, actual image-to-music sequence and repeated media-switching tests passed afterward. Those earlier waits are retained in `media-check-timeout.json`; their original cause is unestablished. This is evidence of successful final runs, not a promise of zero errors or perfect model answers.

The original roadmap remains incomplete. Refer to the in-app Feature checklist and [college demo guide](COLLEGE_DEMO.md) for the working demonstration scope, limitations and future work. Do not present this as a fully audited, signed, cross-platform portable release.
