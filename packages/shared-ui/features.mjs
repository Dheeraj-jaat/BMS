export const FEATURES = [
  {name:'Ask AI',status:'Working core',detail:'Selectable local Qwen chat, up to 20 named conversations, per-tab drafts, cancellation, and source excerpts. Saved profiles include chats in encrypted backups. Answers still need checking.',view:'chat'},
  {name:'Files & knowledge',status:'Partial',detail:'Text/Markdown notes and local PDF/DOCX text imports, with editing, search, retrieval and removal. Imports keep text only; OCR, full file management and malware scanning are missing.',view:'files'},
  {name:'Models',status:'Partial',detail:'Five pinned text choices plus image, music and video models, with a top-right picker, tested creative presets, download status and license links. An in-app installer and cloud providers are not implemented.',view:'models'},
  {name:'Privacy & recovery',status:'Partial',detail:'Encrypted profile, temporary sessions, lock, and encrypted backup/restore. Recovery keys, independent security review, and enforced network modes are missing.',view:'security'},
  {name:'Browser',status:'Not built',detail:'A separate browser with isolated profile storage is not implemented. The current browser hosts the command center.'},
  {name:'Email',status:'Not built',detail:'OAuth providers, separate account tokens, message handling, and send approvals are not implemented.'},
  {name:'Coding Studio',status:'Partial',detail:'A dedicated Qwen Coder model can write and explain code in chat when installed. Literal code blocks and answer/code copying are available. Editor, terminal, Git and code execution are not implemented.',view:'chat'},
  {name:'Research Studio',status:'Partial',detail:'Imported PDF/DOCX text can be searched and used in local chat with source excerpts. Markdown/text conversation exports preserve model labels and source snapshots; saved notes can be exported. Web collection, citation management and OCR are missing.',view:'files'},
  {name:'Documents',status:'Partial',detail:'Text/Markdown creation and editing, plus PDF/DOCX plain-text extraction. Rich document editing, spreadsheets, presentations and layout-preserving conversion are missing.',view:'files'},
  {name:'Image Studio',status:'Partial',detail:'FLUX.2 Klein and Z-Image with quality presets, optional seed, PNG export, rotate, flip, square crop and three-step undo. Full image composition and AI image editing are missing.',view:'studio'},
  {name:'Video Studio',status:'Partial',detail:'ModelScope and LTX previews, including tested 4/8-second LTX clips, playback, trimming, undo and MP4 export. Presets require a local generation check. Full timeline editing and audio tracks are missing; check model usage terms.',view:'studio'},
  {name:'Audio & Voice',status:'Partial',detail:'5- or 15-second MusicGen instrumentals, playback, trim, loudness normalization, undo and WAV export. Noncommercial weights; speech, transcription and multitrack editing are missing.',view:'studio'},
  {name:'Automation Center',status:'Not built',detail:'Workflow editing, schedules, permissions, approvals, retries, and rollback are not implemented.'},
  {name:'Security Lab',status:'Not built',detail:'Authorized scope handling, isolated lab targets, and defensive tools are not implemented.'},
  {name:'Terminal',status:'Not built',detail:'No command execution is exposed by this workspace.'},
  {name:'Settings & profiles',status:'Partial',detail:'One saved profile and a temporary session. Multiple isolated identities and policy settings are not implemented.'},
  {name:'Portable releases',status:'Not built',detail:'Signed, installation-free Windows/macOS/Linux packages, SSD deployment, updates, and full disconnect recovery are not verified.'}
];
