# AI_CORE: college demonstration

Use the browser launcher on the tested M4 Mac with 16 GB RAM. This is a local AI workspace built with JavaScript and Python. AI_CORE provides model routing, document retrieval, encrypted storage, UI, resource scheduling and media integration. Qwen, FLUX, Z-Image, MusicGen and LTX are third-party models, not models trained by this project.

## Before presenting

1. Connect power, keep the Mac awake with its lid open during generation, keep this project on internal storage, and close memory-heavy programs. No SSD is needed for this development checkout. Do not move just the launcher: it needs the project and runtime directories.
2. Open **Start AI_CORE.command** from the project folder. Reuse the opened browser window. Old bookmarked localhost ports can stop working after a restart; the launcher opens the current authenticated session.
3. Open **Check AI_CORE.command** for a service/model/storage readiness report, or check **Models & runtime** in the app. All ten installed models should be marked ready. Choose **Try a temporary session** for a clean demonstration; use an encrypted profile if you need to retain notes and conversations. Temporary data is discarded on lock or shutdown.
4. Run `npm run check` and `npm test` from the project directory. The repeatable real-model checks are `node scripts/evaluate-models.mjs`; they take around two minutes on this Mac. Do not run model evaluations while generating media in another session.
5. If you will show video, allow roughly two minutes for a four-second LTX clip and three minutes for eight seconds. Generate and explicitly export a sample before the presentation as a fallback. Label a previously generated sample honestly.

## Suggested ten-minute walkthrough

| Step | In-app action | What it demonstrates |
|---|---|---|
| 1. Chat | Select Qwen3 4B at top right; ask “What is 17 + 25? Reply with the number only.” | Local inference, model routing and answer attribution |
| 2. Code | Choose New chat, rename it “Coding demo”, then switch to Qwen Coder 1.5B; ask “Write a short Python function named double_number that returns its numeric input multiplied by two. Put it in a Python code block.” | Fast model switching, literal code display and Copy code; no generated-code execution |
| 3. Research | Knowledge → import `examples/cedar.md`; ask “What is the launch city for Project Cedar? Cite the note.” | Local lexical retrieval, source excerpts and original-note navigation |
| 4. Export | Ask AI → choose Markdown → Save conversation to disk | A transcript with model IDs and exact source excerpts; show the displayed export path |
| 5. Image | Select FLUX.2 Klein at top right; select quick draft; ask for “A red ceramic mug on a blue wooden table, natural window light.” | Real local image generation, preview, rotate, undo and PNG export |
| 6. Music or video | MusicGen 5-second preset: “A gentle acoustic guitar melody.” Or LTX fast: “A small paper boat floating slowly on calm water, fixed camera.” | Real generation, playback, trim, undo and WAV/MP4 export; wait for completion |
| 7. Privacy | Save work first; lock the workspace | Conversation, drafts, media preview and unlocked key are cleared from the interface |

Use the Conversations picker to return to an earlier topic with its history intact. Separate chats share your Knowledge notes and the top-right model selection. Saved profiles include all chats in encrypted backups; guest chats disappear on lock. Editing or deleting an existing note clears every conversation to remove stored source excerpts, so export chats before that step.

The Cedar fixture's launch city is Kyoto. A model answer still needs verification against its displayed source. Exact output and generation time vary. Use one generation at a time; **Stop** cancels the current generation. Avoid locking before exporting a preview you want to keep.

For encrypted persistence, create a profile using your own passphrase, save a harmless note, lock and unlock. Use **Create encrypted backup** and keep the displayed file separately. Do not share your passphrase or session URL on a projector. Backups include saved notes/conversations, not unencrypted exports or media previews. There is no password reset.

## If something fails during the demonstration

- A disconnected request: use **Check connection**. It reads status without resending the previous action. Check the history before retrying a prompt: a lost response can still mean the answer was saved.
- A blank/stale browser or expired session: open **Start AI_CORE.command** again and use its current tab. Do not type an old localhost port manually. If the app says the build differs, save/export temporary work and lock before using Stop followed by Start.
- A long generation: read the elapsed-time indicator; video takes minutes on this hardware. Stop it if needed. Text and creative jobs are serialized within the workspace.
- A model is disabled: inspect **Models & runtime**; normal launch never downloads missing weights. The full setup is already installed on this Mac, but copying source alone to another computer is insufficient.
- Clipboard denied: select the text and use the browser's Copy command. Answer and code text stay visible.
- Unsaved note or changed-in-another-tab error: copy your draft before reopening the saved note. Export is disabled until the displayed edits are saved.
- Storage failure: stop exports/saves and restore free space or the original data drive. Never delete the vault to troubleshoot. Existing saved data must be preserved.

## Explain the architecture in your viva

1. The browser calls a loopback Node HTTP API using a per-launch bearer token. The API validates Host and Origin and uses a restrictive content policy.
2. Notes are split into bounded excerpts and ranked with lexical term overlap. Relevant excerpts and conversation history are sent to the selected local Ollama model. This is retrieval-augmented generation, not fine-tuning or a vector database.
3. Saved profile data is encrypted with AES-256-GCM using a scrypt-derived key. Writes use a temporary file and atomic rename. Guest data stays in process memory. This is development cryptography integration, not an independently audited vault.
4. Media runs in dedicated Python workers. Pinned model files and tested presets gate readiness. Cancellation terminates work before the app accepts another job. LTX streams encoder layers and evaluates decoder convolutions in chunks to reduce peak memory.
5. The UI renders imported/model text literally. Conversation exports separate model answers from source snapshots. Code is never automatically executed.
6. Tests cover normal paths plus stale edits, cancellation, lock races, storage failure, authentication and actual browser interactions. Real-model evaluations complement deterministic tests; neither proves general AI accuracy.

## Scope to state honestly

Demonstrated: named conversation library, local chat/code/poetry/plans, five selectable text models, notes/PDF/DOCX text import, retrieval, exports, five creative models, basic media edits, encrypted single profile, temporary sessions, lock and backup/restore.

Future work: multiple isolated profiles, separate browser/email, full coding editor/terminal/Git, richer document/creative editors, automation, speech/transcription, enforced network isolation, recovery keys and signed cross-platform distribution. The native wrapper remains experimental; use the browser interface. The large original brief is a roadmap, not a completed production product. ModelScope/MusicGen are noncommercial; LTX has separate usage terms.
