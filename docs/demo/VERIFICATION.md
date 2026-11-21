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
