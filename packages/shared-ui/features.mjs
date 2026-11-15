export const FEATURES = [
  {name:'Ask AI',status:'Working core',detail:'Selectable local Qwen chat, cancellation, and source excerpts. Answers still need checking.',view:'chat'},
  {name:'Files & knowledge',status:'Partial',detail:'Create, read, edit, search, and import text/Markdown notes with retrieval and removal. PDF, Office formats, full file management, and malware scanning are missing.',view:'files'},
  {name:'Models',status:'Partial',detail:'Four pinned text model choices, visible top-right selection, availability checks, license links and per-answer attribution. Download management and cloud providers are not implemented.',view:'models'},
  {name:'Privacy & recovery',status:'Partial',detail:'Encrypted profile, temporary sessions, lock, and encrypted backup/restore. Recovery keys, independent security review, and enforced network modes are missing.',view:'security'},
  {name:'Browser',status:'Not built',detail:'A separate browser with isolated profile storage is not implemented. The current browser hosts the command center.'},
  {name:'Email',status:'Not built',detail:'OAuth providers, separate account tokens, message handling, and send approvals are not implemented.'},
  {name:'Coding Studio',status:'Partial',detail:'A dedicated Qwen Coder model can write and explain code in chat when installed. Editor, terminal, Git and code execution are not implemented.',view:'chat'},
  {name:'Research Studio',status:'Not built',detail:'Web collection, PDF analysis, citation management, and research exports are not implemented. Text retrieval is available in Knowledge.'},
  {name:'Documents',status:'Partial',detail:'Plain text and Markdown note creation and editing are available in Knowledge. Rich documents, spreadsheets, presentations, and format conversion are not implemented.',view:'files'},
  {name:'Image Studio',status:'Integration under test',detail:'FLUX.2 Klein image generation, cancellation, previews and explicit PNG export are implemented. Disabled until downloaded weights and real generation pass verification. Editing is not built.',view:'studio'},
  {name:'Video Studio',status:'Integration under test',detail:'Short ModelScope clip generation and MP4 export are wired but disabled until real generation is verified. Noncommercial weights; video editing is not built.',view:'studio'},
  {name:'Audio & Voice',status:'Integration under test',detail:'MusicGen short instrumental generation and WAV export are wired but disabled until real generation is verified. Noncommercial weights. Speech and transcription are not implemented.',view:'studio'},
  {name:'Automation Center',status:'Not built',detail:'Workflow editing, schedules, permissions, approvals, retries, and rollback are not implemented.'},
  {name:'Security Lab',status:'Not built',detail:'Authorized scope handling, isolated lab targets, and defensive tools are not implemented.'},
  {name:'Terminal',status:'Not built',detail:'No command execution is exposed by this workspace.'},
  {name:'Settings & profiles',status:'Partial',detail:'One saved profile and a temporary session. Multiple isolated identities and policy settings are not implemented.'},
  {name:'Portable releases',status:'Not built',detail:'Signed, installation-free Windows/macOS/Linux packages, SSD deployment, updates, and full disconnect recovery are not verified.'}
];
