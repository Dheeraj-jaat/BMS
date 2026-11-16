# Current state — 2026-11-16

Version 0.1.4-dev. All seven selected local models are installed on this Mac: Qwen3 4B Instruct, Qwen Coder 1.5B/7B, Qwen 2.5 7B, FLUX.2 Klein 4B, MusicGen Small and ModelScope 1.7B. Text manifests/layers and pinned media files passed integrity verification. The visible top-right picker preserves drafts across switches; each chat answer identifies its model.

44 automated tests pass, including study-plan validation, actual worker-process cancellation/overflow shutdown, generation serialization, selected-model routing, export and lock behavior. JavaScript syntax (22 files) and the rebuilt experimental native package/ad-hoc signature pass; Python compilation passed in the preceding media work. Native cold-start/file-dialog reliability is still unverified; use Start AI_CORE.command for the supported browser flow.

All three media workers generated real outputs; the actual browser also generated and displayed images, music and video, with PNG/WAV/MP4 export verified. Image: 512×512, about 65 seconds. Music: 5.06 seconds, about 37 seconds to generate. Video: 16 frames at 256×256, about two seconds, about 172 seconds to generate after correcting the VAE API and removing the slow attention-slicing override. Performance and output quality vary. MusicGen/ModelScope weights are noncommercial (CC-BY-NC-4.0); FLUX.2 Klein 4B uses Apache-2.0.

Expanded chat evaluations found occasional missing citations, formatting mistakes, overbroad app claims, and generation cutoffs/timeouts. The system instructions separate source-based answers from general tasks, require explicit citations, and bound extra content. The repeatable five-case suite (seed 42) passes all 20 cases across four text models. The extended default-model suite now passes 4/4: explicit 1–14 day study/practice plans use schema-constrained model entries, validate their count, and receive sequential app-rendered headings. All four models pass seven-day plans at seeds 1, 42 and 987 (12/12), and the default passes 1/14-day boundary cases. Earlier failing evidence is preserved. Custom formats, document-based answers and ambiguous requests retain ordinary chat. Full current results are in project/evidence. These are small smoke tests, not a guarantee of model correctness, instructional quality or capability/citation fidelity.

Media previews stay in memory until lock/reload. Explicit export writes an unencrypted file to runtime/user/exports, outside encrypted backups. Normal launch never downloads. New runtime dependencies live in runtime/media-venv. No SSD writes occurred; the existing external data remains untouched. The full master brief and production release remain incomplete.

The historical slice below records earlier verification and known gaps.

# Current state — 2026-11-13

Version: 0.1.3-dev. Primary supported development launch: Start AI_CORE.command, which starts/reuses the local service and opens the command center in the user's browser. Stop AI_CORE.command terminates the service and its owned model process. Host Node.js/Python/Ollama prerequisites remain.

Implemented: local Qwen3 4B Instruct 2507 chat with no cloud route, pinned model manifest, encrypted single profile, temporary session, text/Markdown creation, editing, content search, imports and source excerpts, cancellation, lock, idle timeout, conversation clearing, document removal, encrypted backup and empty-directory restore. Full feature checklist is visible in the app.

Verified: 26 automated tests at the last run; JavaScript syntax; live local model arithmetic and cited document retrieval; encrypted backup restore; actual browser typing, draft retention, local answer, file import through browser tooling, and cited answer. No browser-console errors observed in those flows. Native compilation and ad-hoc signature pass; native typing/chat worked, but cold startup and native file dialogs were inconsistent. Native wrapper is experimental and is not the default launcher.

Fixed since the initial preview: locked-state polling erased drafts; unchanged polling unnecessarily rebuilt the UI; package contained a stale model adapter; runtime used the wrong model directory for normal launch; runtime startup could block the whole window; model response handling could expose reasoning or accept a truncated answer; guest sessions were missing; guest import status incorrectly claimed disk encryption. Browser session token now survives a page reload in per-tab sessionStorage.

Not complete: the full product brief. No independent security review, separate browser workspace, multiple saved profiles, PDF/Office processing, production credential vault, cloud integrations, studios, automation engine, authorized lab, enforced privacy modes, updater, signed portable release, or Windows/Linux verification. No SSD deployment occurred. Existing external data remains untouched.

Data: runtime/user/profile.aicore for browser profiles; runtime/models for model blobs; runtime/ollama-home for runtime-owned state. runtime/user/session.json holds a per-launch bearer secret and is excluded from Git. Earlier native preview used releases/runtime/user; preserve it if it exists. Do not overwrite or migrate user vaults without a tested plan.

Latest exact machine-readable verification is under project/evidence. A smoke test is not proof of general answer quality or production security.

Backup creation and restore now also pass through the browser UI using an isolated synthetic profile. The saved ciphertext was compared byte-for-byte with the profile; the restored profile unlocked with its original passphrase and contained its document. No console warnings/errors were observed in these flows.

Knowledge editor verification: create, search, edit, lock/unlock, and reopen passed in an isolated browser profile. Drafts survived polling; HTML-like input remained plain text. Automated checks cover stale edits, failed storage, missing notes, locked access, inference conflicts, and saving a guest profile during inference. Existing vault format is unchanged.

The prior qwen3:4b model was the Thinking variant and failed ordinary five-bullet and seven-day-plan prompts with generation cutoffs. The explicit Instruct variant is now pinned; its manifest and all five layers passed hashing. Four synthetic evaluations pass, including no fabricated numbered citations when no sources are supplied. The successful capability and plan runs took about 7 and 20 seconds respectively. This does not guarantee factual accuracy, citation fidelity, or completion for every prompt. New drafts survive completion of earlier answers; citations can open their original notes.
