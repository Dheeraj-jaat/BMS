# BMS — development preview

**BMS — Built in Management System.** Renamed for the JECRC University Semester 7 project by Divyan Choudhary (23bcon1995) and Nikhil Sharma (23bcon1996). Legacy internal storage identifiers, `.aicore` backups and old launcher shortcuts remain compatible.

A local command center with an encrypted profile, selectable Qwen chat, document text retrieval, and local image/music/video previews. This is a tested development slice, not the complete portable AI computer in the build brief.

For your college presentation, follow [the tested demo walkthrough](docs/demo/COLLEGE_DEMO.md). It includes sample prompts, architecture explanations, troubleshooting and exact scope.

Academic files: [submission details](docs/demo/BMS_SUBMISSION.md), including the report and presentation in the sibling BMS_Submission directory.

## Start on this Mac

1. Open **Start BMS.command**. It starts or reuses the local service and opens the workspace in your browser. The model runtime starts automatically.
2. Choose **Try a temporary session** to use chat immediately without setting a passphrase. Temporary chats and imports are kept in memory until lock, timeout, or service shutdown.
3. For saved work, create an encrypted profile using a unique passphrase of at least 12 characters. Keep it safe: this development version has no password-reset or recovery-key flow.
4. In **Knowledge**, import a .txt, .md, .pdf or .docx file or choose **New note**. Open any note to read or edit it; **Search notes** searches names and contents. Save before locking. Then ask questions in **Ask AI**. examples/cedar.md is a harmless sample.
5. Use **Privacy & recovery** to create an encrypted backup from a saved profile. The app shows its exact local path; copy it to another drive for recovery from drive loss.
6. Open **Stop BMS.command** when finished. Saved encrypted data stays on disk.

Host prerequisites: Node.js >=22, Python 3, and Ollama. This Mac already has them. Qwen3 4B Instruct 2507 (Q4_K_M) is downloaded and verified under runtime/models. The launcher does not automatically download software/models. It binds only to 127.0.0.1 and does not open a public service.

**Native window:** the Swift wrapper is experimental because cold startup and file dialogs were inconsistent during testing. The default launcher uses the verified browser interface. Native build artifacts are under releases/; building requires Apple command-line tools. An ad-hoc signature is not a production signature or notarization.

Profiles are stored in runtime/user/profile.aicore. The per-launch session secret is in runtime/user/session.json, excluded from Git. An earlier native preview used releases/runtime/user; do not overwrite that directory if you used it. Models live under runtime/models, runtime-owned configuration under runtime/ollama-home, and local diagnostics under runtime/*.log.

## Models and creative previews

The top-right **Model** picker routes to a pinned text model and preserves the current conversation. The catalog includes Qwen3 4B Instruct, Qwen Coder 1.5B/7B, Qwen 2.5 7B, and Qwen3.5 4B (thinking disabled). An unavailable choice is disabled; a catalog entry does not mean its weights are installed.

Straightforward requests such as “Create a seven-day JavaScript study plan” use a validated daily-plan format. The model writes the topics and exercises; the app checks the entry count and supplies sequential headings. This applies to explicit 1–14 day study/practice plans without retrieved excerpts or a custom format. Other requests use ordinary chat. Correct formatting does not establish that the advice is accurate.

The **Creative studio** offers FLUX.2 Klein and Z-Image images, MusicGen instrumentals, and ModelScope/LTX video. Choose the model in the top-right picker, then choose quality/length and an optional repeatable seed inside the studio. New models and presets stay disabled until their pinned files and actual local generation pass. LTX now has verified four- and eight-second presets and is preferred when switching to Video if installed. It streams its text-encoder layers and bounds video-decoder convolution workspace to fit this 16 GB Mac; generation still takes minutes.

Image previews support rotation, horizontal flip and square crop. Music/video support trimming, and music supports loudness normalization. Undo retains the last three edits until lock, reload or another generation. Previews stay in memory. **Save media to disk** writes an unencrypted PNG/WAV/MP4 under runtime/user/exports, outside encrypted backups.

Measured synthetic generations on this 16 GB M4 (times vary):

| Model / preset | Output | Generation time |
|---|---|---|
| FLUX quick draft | 384 × 384 | 16 seconds |
| FLUX fast | 512 × 512 | 22 seconds |
| FLUX detailed | 1024 × 1024 | 68 seconds |
| Z-Image fast | 512 × 512 | 31 seconds |
| Z-Image detailed | 1024 × 1024 | 219 seconds |
| MusicGen | 5 / 15 seconds | 21 / 55 seconds |
| ModelScope | 2 seconds, 256 × 256 | 172 seconds |
| LTX fast | 4 seconds, 512 × 320 | 77 seconds (in-app, seed 17) |
| LTX longer | 8 seconds, 512 × 320 | 156 seconds |
| LTX detailed | 4 seconds, 768 × 480 | 218 seconds |

The quicker draft trades resolution for speed. Same-size FLUX timing changed from 22.89 to 22.19 seconds after the memory adjustment; that small difference is not evidence of a meaningful speedup. MLX generation peaks are recorded separately and are not whole-process memory measurements.

Only one app inference/import/edit runs at a time, with bounded workers and cancellation. Model licenses are shown beside the controls: FLUX, Z-Image and Qwen use Apache-2.0; MusicGen and ModelScope are noncommercial (CC-BY-NC-4.0); LTX has its own Open Weights usage restrictions.

PDF and DOCX imports extract plain text locally into a `.pdf.txt` or `.docx.txt` note. Limits: 5 MB input, 100 PDF pages, 200,000 extracted characters, 30 notes. Original files, images, formatting, headers/footers and attachments are not retained. PDF page labels remain in extracted text; pages with no readable text are reported. Scanned pages need OCR, which is not implemented. The parser uses bounded decompression, a 20-second CPU limit, a 30-second deadline and an independently monitored 512 MB RSS threshold; these controls are not a sandbox or malware scanner. Failed/cancelled imports save nothing.

Installers and evaluators (explicit operations; normal launch never downloads):

```sh
python3 scripts/download-media.py text qwen2.5-coder:1.5b-instruct-q4_K_M
node scripts/verify-model.mjs qwen2.5-coder:1.5b-instruct-q4_K_M
node scripts/evaluate-models.mjs qwen2.5-coder:1.5b-instruct-q4_K_M
python3 scripts/download-media.py image
python3 scripts/verify-media.py image
runtime/media-venv/bin/python scripts/evaluate-media.py image
```

The media installer accepts a media ID (for example `z-image-turbo` or `ltx-video-2b`) or `image`, `music`, `video`. Pass an optional preset ID to `evaluate-media.py`. Install the pinned LTX engine explicitly with `python3 scripts/install-ltx-engine.py`. The document parser requires `pypdf==7.1.0` in runtime/media-venv. Exact local dependency versions are in project/evidence/media-runtime-requirements.txt. The resumable installer uses IPv4 only within its process and verifies complete file hashes before installation. It does not change host network settings.

## Conversations and connection recovery

In **Ask AI**, use **New chat**, the **Conversations** picker, **Rename** and **Delete** to organize separate topics. Switching preserves the previous chat automatically. Saved profiles encrypt the whole library and include it in backups; temporary sessions discard all chats on lock or shutdown. Up to 20 conversations are supported, retaining the latest 200 messages each, with a combined 1,000-message / 8 MiB profile-data limit when using the library. Existing profiles open without rewriting their encrypted file.

Unsent chat drafts stay in this browser tab when switching conversations; they are cleared on lock or reload. Tabs share the active conversation, but stale sends and library changes are rejected instead of silently modifying a different chat. Editing or removing a Knowledge note clears **all** conversations to remove saved source excerpts; export chats you need before changing an existing note. Deletion does not change prior backups or exports.

A disconnected window now explains how to recover, keeps unsent text, and offers **Check connection**. Retrying checks status only; it never resends a prompt. If a response was lost, review the history before submitting again because the action may already have completed. An expired session needs **Start BMS.command** and its new window. For a build mismatch, save/export temporary work, lock, then use Stop followed by Start. Concurrent launcher clicks reuse one service; startup failure cleans up the child it started. This does not make old bookmarked ports permanent.

## Research and code exports

In Ask AI, choose Markdown or plain text and **Save conversation to disk**. Exports include each model ID and the exact retrieved excerpts, scoped to the answer that used them. This preserves provenance, not proof of citation accuracy. Code fences are displayed literally with **Copy code**; **Copy answer** preserves the full original response. Copying writes to the system clipboard.

In Knowledge, **Export saved note** saves its exact text with a .md or .txt extension. Save edits first. Both export types create unique unencrypted files under runtime/user/exports, outside encrypted backups. Exporting refuses stale revisions, missing storage, symlink export directories and active generation.

## Capabilities

- One encrypted profile: AES-256-GCM, scrypt-derived key, atomic file replacement.
- Local Qwen inference through a replaceable Ollama adapter; no cloud route.
- Create, read, edit, and search text/Markdown notes; import files and retrieve source excerpts alongside model answers.
- Stale edits are rejected; editing or removing a saved note clears all conversations to remove stored source excerpts. Export conversations you need first.
- Lock, ten-minute idle lock, cancellation, conversation clearing, document deletion.
- Encrypted local backup creation and restore into an empty data directory.
- Loopback-only API, per-launch bearer token, Host and Origin validation, CSP, plain-text rendering.

## Limits

No independent security review. No password recovery key. The vault format is a prototype built on Node's standard cryptography API, not an audited vault product. JavaScript memory cannot guarantee secret erasure. Host compromise defeats the application boundary. Host network access remains unrestricted; this is not enforced Offline mode. Retrieved sources do not guarantee a model's claims are supported. A small model can give incorrect answers.

PDF/DOCX text extraction is supported, but OCR, other Office formats, rich editing, malware scanning, a separate browser, multiple profiles, cloud providers, full creative editors, automated workflows, VPN/Tor, security lab, signed updater and Windows/Linux releases remain missing. SSD surprise-removal, sustained endurance, low-space behavior, and cross-platform operation are not fully verified.

## Development

```sh
npm run check
npm test
python3 tests/launcher_test.py
python3 tests/download_space_test.py
runtime/media-venv/bin/python tests/documents_test.py
runtime/media-venv/bin/python tests/media_evaluation_test.py
npm run build:mac
node scripts/verify-model.mjs
node scripts/evaluate-local.mjs
```

No npm runtime dependencies. Test fixtures use temporary directories and do not touch your profile. Native build artifacts are in releases/. Project continuity and exact verification status are in project/.

## Restore

Close the application. Preserve the existing profile directory as a separate backup; never overwrite it blindly. Start with an empty data directory (CLI: AI_CORE_DATA=/absolute/new/directory npm start). On the first-run screen enter the backup's passphrase, then choose Restore an encrypted backup. Unlock after restoration. The server refuses restore over an existing vault. Restoration passed automated and browser file-picker tests with a synthetic encrypted profile. Native file-picker restore remains unverified.

No production deployment or destructive disk operation is implicit in running these launchers.

The default model uses the explicit qwen3:4b-instruct-2507-q4_K_M tag and a pinned manifest. The previous qwen3:4b Thinking model is retained locally for rollback; it repeatedly exhausted short-answer budgets. Model evaluation covers four synthetic cases, not general answer correctness.

Optional headless browser checks use a separately installed Playwright/Chromium: scripts/evaluate-browser.mjs (actual models/parsers), scripts/evaluate-edit-browser.mjs (prior generated artifacts, actual edits), and scripts/evaluate-layout.mjs. They create isolated temporary profiles and require the dedicated Ollama runtime and tested model artifacts. These are explicit development tests, not part of normal launch.
