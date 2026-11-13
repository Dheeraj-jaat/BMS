# Data classification

Sensitive: passphrase, API session token, imported content, conversations, source excerpts, profile label, event history. Passphrase/token must not enter logs or Git. Profile contents are encrypted in profile.aicore. Backup is the same encrypted envelope. Plaintext exists in process/WebView memory while unlocked; complete memory clearing is not guaranteed.

Operational: model ID/digest, hardware platform/architecture/memory totals, sanitized errors. Runtime logs are local; no telemetry endpoint exists in AI_CORE. Ollama dependency behavior requires separate verification.

Public: code, docs, license texts, model provenance. Model weights are not user secrets and are stored outside the encrypted vault.

Deletion: removing a document clears the current conversation to remove saved source excerpts. Prior encrypted backups remain unchanged. SSD secure erasure is not claimed. CLI session.json contains an active bearer secret and is private runtime data, excluded from Git. Native launcher passes readiness through a private process pipe.

Note contents and search results are returned only to authenticated, unlocked sessions. Search terms travel in POST bodies, not URLs. Editor drafts remain in browser memory and are cleared on observed lock; they are not persisted in localStorage. Markdown/HTML-like text is rendered as text. Edits clear the stored conversation to remove obsolete excerpts.
