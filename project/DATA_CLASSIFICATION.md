# Data classification

Sensitive: passphrase, API session token, imported content, conversations, source excerpts, profile label, event history. Passphrase/token must not enter logs or Git. Profile contents are encrypted in profile.aicore. Backup is the same encrypted envelope. Plaintext exists in process/WebView memory while unlocked; complete memory clearing is not guaranteed.

Operational: model ID/digest, hardware platform/architecture/memory totals, sanitized errors. Runtime logs are local; no telemetry endpoint exists in AI_CORE. Ollama dependency behavior requires separate verification.

Public: code, docs, license texts, model provenance. Model weights are not user secrets and are stored outside the encrypted vault.

Deletion: removing a document clears the current conversation to remove saved source excerpts. Prior encrypted backups remain unchanged. SSD secure erasure is not claimed. CLI session.json contains an active bearer secret and is private runtime data, excluded from Git. Native launcher passes readiness through a private process pipe.

Note contents and search results are returned only to authenticated, unlocked sessions. Search terms travel in POST bodies, not URLs. Editor drafts remain in browser memory and are cleared on observed lock; they are not persisted in localStorage. Markdown/HTML-like text is rendered as text. Edits clear the stored conversation to remove obsolete excerpts.

Creative previews and prompts travel via authenticated local API and worker pipes. No prompt files or library logs are persisted by the worker adapter. Previews remain in memory until lock/replacement. Explicit export creates an UNENCRYPTED media file under the profile root exports directory, also in temporary sessions; this is labelled in the UI. These files are outside encrypted backups and survive lock. Public model weights and resumable download chunks live under runtime/.

PDF/DOCX originals travel through the selected-file API and parser stdin only. Only extracted text and a derived note name enter the profile; parser output/errors do not persist original document content. Imported text is encrypted only for saved profiles. Three-step media undo retains prior previews in memory and clears on lock/new generation.

Conversation/note exports are explicit UNENCRYPTED files under exports, including in guest sessions. Transcripts contain model output plus exact original source snapshots; note exports preserve the saved text verbatim. They survive lock and are excluded from encrypted backups. User-chosen display names never determine export paths. Clipboard writes occur only on Copy answer/Copy code and leave content in the host clipboard; locking the app does not clear the clipboard or other clipboard managers. Source/export text is not interpreted as HTML by this app. Directory checks refuse ordinary symlink/missing-root cases; they do not sandbox a hostile host process racing filesystem changes.

Named conversation titles, IDs, archived messages and source snapshots are profile data, encrypted with the existing envelope in saved profiles. Guest archives and per-tab chat drafts stay in memory and clear on lock. Drafts are not written to sessionStorage/localStorage. Backups include all saved conversations. Editing/removing a note clears all active/archived conversation references; existing backups and exported files are not rewritten. Connection retry reads state only and does not repeat a prior mutation.
