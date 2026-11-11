# Session log

## 2026-11-10 — Discovery and initial slice
Read the complete master brief. User initially required approval per step, then authorized all work. Inspected macOS 26.5.1/M4/16 GB, tools, Git state and the exact AI_CORE volume. External USB APFS 2 TB with existing files; no external writes. Corrected a Python plist pipe-reading error. Created a local Git repository and source/control documents.

Implemented Node-only backend, versioned AES-GCM/scrypt vault, local Ollama adapter, text retrieval, frontend and Swift WKWebView wrapper. Downloaded Qwen3 0.6B and 4B into project-owned storage. Captured real license and verified model blobs. Initial tiny-model short-generation test gave an incorrect/incomplete answer; larger model and response handling were evaluated. One forged-host test used a client that did not send the intended Host header; fixed the test using node:http, then verified rejection. Fourteen tests passed at that point.

The native app was opened before the complete slice had passed release checks. The packaged model adapter later lagged the source, and a later live test failed after runtime interruption. The incomplete work was not a completed product.

## 2026-11-11 — User-reported failures and repair
User reported buggy behavior, missing promised features, and inability to type. Reproduced draft erasure: render cleared inputs every poll while locked. Removed destructive clearing except actual lock transitions; skip unchanged rendering; keep idle activity separate from status polling. Added real temporary sessions and tests protecting existing vaults. Fixed model parser settings, rejected incomplete responses, verified native package source hashes, moved only project-downloaded models into runtime/models.

Native warm typing and model answer passed, but cold runtime startup and native file dialogs were inconsistent. A model process stack showed blocking during model-directory traversal; cause is not fully proven. Captured local diagnostics under work, stopped only owned test processes. Decoupled service UI startup from runtime startup and added native startup/error reporting. Do not claim native reliability based on the warm run.

Switched the default launcher to the local browser workspace and retained native as experimental. Implemented start/reuse and safe stop commands; no external service or message sends. Browser typing, draft retention, synthetic note import, actual model answer '4', and document answer 'Kyoto [1]' passed. No console errors observed in those checks. Seventeen automated tests pass. Added reload session handling and honest temporary-storage labels. Retained the full brief and extracted requirements; visible feature checklist distinguishes working core, partial and unbuilt modules.

No user passphrase was chosen or changed. No existing SSD data was modified. No production release, universal compatibility, complete feature set, or zero-error guarantee is claimed.


## 2026-11-11 — Backup and restore regression completion
The initial blob-download backup did not produce a download event in the embedded browser despite a success-looking message. Replaced it with server-side creation of a uniquely named encrypted backup, atomic write and byte comparison; the interface displays its actual path. A synthetic saved profile produced matching ciphertext, and the browser restore chooser restored it into an empty temporary directory. Unlock restored the original profile and document. No console warnings or errors were observed. Eighteen automated tests pass. Corrected a stale missing-model hint and clarified switching from a temporary session to an existing saved profile. No user credential was chosen or changed.

Final verification: JavaScript syntax, 18 automated tests, Python compilation, and experimental native compilation/ad-hoc signature passed. Restarted the browser service and observed the real local model answer 4, with no console warnings/errors. Closed obsolete/test tabs and retained the usable browser chat. Recorded evidence in project/evidence/browser-repair.json.
