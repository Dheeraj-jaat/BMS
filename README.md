# AI_CORE — development preview

A local command center with encrypted profiles, local Qwen chat, and text-document retrieval. This is a tested development slice, not the complete portable AI computer in the build brief.

## Start on this Mac

1. Open **Start AI_CORE.command**. It starts or reuses the local service and opens the workspace in your browser. The model runtime starts automatically.
2. Choose **Try a temporary session** to use chat immediately without setting a passphrase. Temporary chats and imports are kept in memory until lock, timeout, or service shutdown.
3. For saved work, create an encrypted profile using a unique passphrase of at least 12 characters. Keep it safe: this development version has no password-reset or recovery-key flow.
4. In **Knowledge**, import a .txt or .md file or choose **New note**. Open any note to read or edit it; **Search notes** searches names and contents. Save before locking. Then ask questions in **Ask AI**. examples/cedar.md is a harmless sample.
5. Use **Privacy & recovery** to create an encrypted backup from a saved profile. The app shows its exact local path; copy it to another drive for recovery from drive loss.
6. Open **Stop AI_CORE.command** when finished. Saved encrypted data stays on disk.

Host prerequisites: Node.js >=22, Python 3, and Ollama. This Mac already has them. Qwen3 4B Instruct 2507 (Q4_K_M) is downloaded and verified under runtime/models. The launcher does not automatically download software/models. It binds only to 127.0.0.1 and does not open a public service.

**Native window:** the Swift wrapper is experimental because cold startup and file dialogs were inconsistent during testing. The default launcher uses the verified browser interface. Native build artifacts are under releases/; building requires Apple command-line tools. An ad-hoc signature is not a production signature or notarization.

Profiles are stored in runtime/user/profile.aicore. The per-launch session secret is in runtime/user/session.json, excluded from Git. An earlier native preview used releases/runtime/user; do not overwrite that directory if you used it. Models live under runtime/models, runtime-owned configuration under runtime/ollama-home, and local diagnostics under runtime/*.log.

## Capabilities

- One encrypted profile: AES-256-GCM, scrypt-derived key, atomic file replacement.
- Local Qwen inference through a replaceable Ollama adapter; no cloud route.
- Create, read, edit, and search text/Markdown notes; import files and retrieve source excerpts alongside model answers.
- Stale edits are rejected; editing a saved note clears the current conversation to remove outdated source excerpts.
- Lock, ten-minute idle lock, cancellation, conversation clearing, document deletion.
- Encrypted local backup creation and restore into an empty data directory.
- Loopback-only API, per-launch bearer token, Host and Origin validation, CSP, plain-text rendering.

## Limits

No independent security review. No password recovery key. The vault format is a prototype built on Node's standard cryptography API, not an audited vault product. JavaScript memory cannot guarantee secret erasure. Host compromise defeats the application boundary. Host network access remains unrestricted; this is not enforced Offline mode. Retrieved sources do not guarantee a model's claims are supported. A small model can give incorrect answers.

Only text and Markdown imports are supported. No PDF/Office parser, malware scanner, separate browser, multiple profiles, cloud providers, studios, automated workflows, VPN/Tor, security lab, signed updater, or Windows/Linux release exists yet. SSD surprise-removal, sustained endurance, low-space behavior, and cross-platform operation are not fully verified.

## Development

```sh
npm run check
npm test
npm run build:mac
node scripts/verify-model.mjs
node scripts/evaluate-local.mjs
```

No npm runtime dependencies. Test fixtures use temporary directories and do not touch your profile. Native build artifacts are in releases/. Project continuity and exact verification status are in project/.

## Restore

Close the application. Preserve the existing profile directory as a separate backup; never overwrite it blindly. Start with an empty data directory (CLI: AI_CORE_DATA=/absolute/new/directory npm start). On the first-run screen enter the backup's passphrase, then choose Restore an encrypted backup. Unlock after restoration. The server refuses restore over an existing vault. Restoration passed automated and browser file-picker tests with a synthetic encrypted profile. Native file-picker restore remains unverified.

No production deployment or destructive disk operation is implicit in running these launchers.

The default model uses the explicit qwen3:4b-instruct-2507-q4_K_M tag and a pinned manifest. The previous qwen3:4b Thinking model is retained locally for rollback; it repeatedly exhausted short-answer budgets. Model evaluation covers four synthetic cases, not general answer correctness.
