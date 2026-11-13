# Changelog

## 0.1.2-dev
- Added note creation, reading, editing, and content search in Knowledge.
- Reject stale edits and clear obsolete AI source excerpts after edits.
- Preserve unsaved editor drafts across polling; clear editor contents on lock.
- Prevent profile conversion during inference and preserve a newly typed chat draft when an earlier answer finishes.
- Expanded the automated suite to 23 passing tests.

## 0.1.1-dev
- Replaced unreliable embedded-browser backup downloads with verified local backup files and tested browser restore.
- Fixed draft loss during background refresh and reduced unnecessary UI rebuilding.
- Added memory-only temporary sessions and safe conversion to a new encrypted profile.
- Corrected model response handling and pinned manifest validation.
- Added project-local runtime lifecycle and browser-first start/stop launchers.
- Preserved browser session authentication across reload.
- Exposed full requested feature checklist with explicit implementation gaps.
- Kept unreliable native behavior experimental; expanded regression tests.

## 0.1.0-dev
- Initial encrypted single-profile/local-chat/text-retrieval feasibility implementation.
- Experimental Swift window, backup/restore, local security boundaries and project records.
