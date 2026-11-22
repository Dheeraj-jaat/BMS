# Test matrix

| Test | Current evidence | Status |
|---|---|---|
| Five text models: citation, arithmetic, code, short plan, poem | scripts/evaluate-models.mjs, seed 42 | 25/25 pass; bounded smoke set |
| Local image/music/video generation and pinned files | verify-media.py, evaluate-media.py | All three pass on this Mac |
| Actual in-app media preview and PNG/WAV/MP4 exports | project/evidence/browser-image.json, browser-music.json, browser-video.json | Passing |
| Actual worker cancellation and lock clearing | browser-cancellation.json plus UI checks | Passing |
| Child-process cancellation and output overflow | tests/media.test.mjs | Passing; worker reaped before promise rejects |
| PDF/DOCX extraction and failure limits | tests/documents_test.py, tests/documents.test.mjs, server tests | 7 real-parser cases plus API/worker regressions pass |
| PDF/DOCX import/search/cited answer in browser | browser-creative-document-upgrade.json | Passing with real parser/local model; isolated profile |
| Preview rotate/undo, audio/video trim/undo/normalize/export | browser-edit-controls.json, media-edit-smoke.json | Passing; audio/video UI fixture reuses prior generated artifacts |
| Quality/seed selection, image presets and longer music | per-model/preset generation JSON | FLUX 384/512/1024, Z-Image 512/1024 and MusicGen 5/15-second checks pass |
| LTX pinned weights | media-ltx-video-2b-integrity.json | 12 files pass; per-preset generation gates remain |
| LTX T5 reference and decoder scheduling | tests/ltx_text_encoder_test.py, tests/ltx_decode_test.py | 4 real-MLX numerical tests pass |
| In-app LTX generation, cancel, playback, trim, undo, export and lock | browser-ltx-video.json | Passing with real generation, seed 17; independent MP4 decode verifies 97 frames/motion |
| LTX video presets | Per-preset generation evidence | 4/8 seconds at 512 × 320 and 4 seconds at 768 × 480 pass; prior memory failures retained |
| Resumable download disk budget | tests/download_space_test.py | Passing valid/invalid partial sizes and assembly reserve |
| Research export fidelity, stale revisions, locked/busy/empty requests, storage failures | tests/exports.test.mjs, tests/server.test.mjs | Passing; exact model/source snapshots and note bytes |
| Copy code/answer, clipboard denial, literal HTML, cross-tab exports, responsive controls | browser-research-export.json | Passing with synthetic response and real browser/API/filesystem |
| Delayed state-poll overlap, next draft and reload | browser-refresh.json; refresh-before-fix.json | Reproduced failure; same browser assertion passes after fix |
| Guest-to-saved conversion, wrong passphrase, independent UI backup/restore | browser-persistence.json | Fresh 2026-11-21 pass with synthetic profiles |
| Fresh college media checks | browser-college-media-*.json, browser-ltx-video.json, browser-creative-document-upgrade.json | All five creative models generated in the browser; earlier unexplained waits retained in media-check-timeout.json |
| Media switching and LTX default | browser-media-switching.json | image/music/video/image/music pass with real saved-media fixtures |
| Named conversations, archive validation, legacy read, backup, conflicts and storage failure | tests/conversations.test.mjs | Passing |
| Library UI, lost response, read timeout, expired session/build mismatch and stale tabs | browser-conversations-recovery.json | Passing |
| Actual local conversation context separation/restore | browser-conversations-live.json | Three real-model browser turns pass |
| Concurrent launcher processes, legacy service, start/stop, invalid input and startup failures | tests/launcher_test.py | Eight cases pass |
| Syntax | npm run check | Passing |
| Vault encrypt/save/lock/reopen | tests/vault.test.mjs | Passing |
| Wrong password / tamper / invalid format | tests/vault.test.mjs | Passing |
| Empty-destination backup restore | Vault test + live smoke + browser file chooser/unlock | Passing |
| Backup creation and ciphertext equality | HTTP test + browser UI + disk comparison | Passing |
| Missing storage / symlink write refusal | tests/vault.test.mjs | Passing simulated cases |
| API auth / foreign origin / forged host | tests/server.test.mjs | Passing |
| Import / cite / remove derived history | HTTP test + actual browser | Passing |
| Lock and cancel during generation | tests/server.test.mjs | Passing |
| Failed inference leaves no saved answer | tests/server.test.mjs | Passing |
| Idle lock | tests/server.test.mjs | Passing |
| Guest session, save-to-vault, existing-vault protection | tests/server.test.mjs | Passing |
| Actual local-model answer and citation | scripts/live-smoke.mjs | Passing on M4 |
| Instruct arithmetic, capabilities, seven-day plan, citation | scripts/evaluate-local.mjs | 4/4 pass; prior numbering failure retained in local-model-before-structured-plans.json |
| Seven-day study plans, five text models, three seeds, short conversation | scripts/evaluate-plans.mjs | 15/15 pass; shape/basic topic checks, not instructional quality |
| One/fourteen-day study-plan boundaries | plan-boundary-evaluation.json | Both pass on the default model, seed 42 |
| Structured-plan routing, malformed response, count/field validation and cancellation | tests/plans.test.mjs, tests/router.test.mjs | Passing; custom formats and document-based answers remain ordinary chat |
| Real browser plan, typing during generation, draft retention through completion/model switch | browser-structured-plan.json | Passing; sequential Day 1–7, no observed console warnings/errors |
| Instruct manifest and all layer hashes | scripts/verify-model.mjs | Passing |
| Model cutoff/empty/oversized/reasoning handling | tests/router.test.mjs | Passing |
| New draft during prior answer / failed note-save retry | Synthetic browser fixture | Passing |
| Citation opens original note | Browser UI | Passing |
| Browser typing and retention across polling | CUA browser interaction | Passing |
| Browser document import and source answer | CUA file chooser + local model | Passing |
| Note create/read/search/edit and reopen | HTTP tests + browser UI | Passing |
| Stale edits / failed writes / locked note reads | HTTP failure tests | Passing |
| Guest profile save during inference | HTTP concurrency test | Passing |
| Editor draft retention and text-only rendering | Browser UI | Passing |
| Native compile / development signature | npm run build:mac | Passing build |
| Native typing and answer | CUA interaction | Passed warm run |
| Native cold-start / file chooser | CUA interaction | Inconsistent; release blocker |
| Real SSD unplug / low space / readonly filesystem | Not exercised | Pending |
| Network isolation / DNS-WebRTC leaks | Not implemented | Pending |
| Accessibility, clean-host, endurance, Windows/Linux | Not exercised | Pending |

Run npm test for the complete current automated count. These results concern the development slice, not the complete requirements catalog. Never summarize all tests as passing while omitting the known native blocker.
