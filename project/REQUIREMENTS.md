# Requirements catalog

Extracted from the complete user-supplied brief. These are intended requirements, not completion claims. Each item remains unverified until its acceptance tests and documentation pass. Feature-level implementation evidence is in TRACEABILITY.md.

### REQ-001 — MASTER PROMPT / Non-negotiable truthfulness

Never claim AI_CORE is anonymous, untraceable, universally compatible, impossible to compromise, or guaranteed to leave no traces.

Status: not fully verified.

### REQ-002 — MASTER PROMPT / Non-negotiable truthfulness

Never claim that AI_CORE created an underlying third-party model. Clearly distinguish the AI_CORE product, assistant persona, orchestration, RAG, adapters, and fine-tunes from the upstream base model.

Status: not fully verified.

### REQ-003 — MASTER PROMPT / Non-negotiable truthfulness

Record the license, source, version, attribution requirements, redistribution rights, and commercial-use terms of every bundled model, application, library, icon, font, dataset, and binary.

Status: not fully verified.

### REQ-004 — MASTER PROMPT / Non-negotiable truthfulness

Never bundle paid or proprietary software unless redistribution is explicitly permitted. Support user-owned subscriptions, OAuth connections, API keys, and optional integrations instead.

Status: not fully verified.

### REQ-005 — MASTER PROMPT / Non-negotiable truthfulness

Never add credential theft, unauthorized access, malware, persistence, stealth, evasion, indiscriminate scanning, unauthorized Wi-Fi cracking, or destructive security functionality.

Status: not fully verified.

### REQ-006 — MASTER PROMPT / Non-negotiable truthfulness

Security features are limited to owned or explicitly authorized systems, defensive diagnostics, network inventory, password-strength auditing, sandboxed labs, CTF exercises, recovery workflows, and clearly scoped security testing.

Status: not fully verified.

### REQ-007 — MASTER PROMPT / Non-negotiable truthfulness

Do not weaken host protections, disable endpoint security, bypass administrative policy, or evade corporate device restrictions.

Status: not fully verified.

### REQ-008 — 1. Operating contract / 1.1 Inspect before acting

Determine the current operating system, architecture, working directory, repository status, available tools, mounted volumes, and free space.

Status: not fully verified.

### REQ-009 — 1. Operating contract / 1.1 Inspect before acting

Locate a mounted volume whose **exact volume label** is `AI_CORE`.

Status: not fully verified.

### REQ-010 — 1. Operating contract / 1.1 Inspect before acting

Resolve and display its absolute mount path.

Status: not fully verified.

### REQ-011 — 1. Operating contract / 1.1 Inspect before acting

Verify it is a removable/external volume when the host exposes that information.

Status: not fully verified.

### REQ-012 — 1. Operating contract / 1.1 Inspect before acting

Verify expected capacity and available space without assuming that every 2TB device reports exactly 2TB.

Status: not fully verified.

### REQ-013 — 1. Operating contract / 1.1 Inspect before acting

If zero or multiple exact matches exist, stop all writes to external volumes and request the exact target.

Status: not fully verified.

### REQ-014 — 1. Operating contract / 1.1 Inspect before acting

Never infer the SSD from a drive letter alone. Windows drive letters can change.

Status: not fully verified.

### REQ-015 — 1. Operating contract / 1.1 Inspect before acting

Never use `/`, a home directory, a workspace root, or an unresolved environment variable as a recursive copy, format, delete, ownership, or permission target.

Status: not fully verified.

### REQ-016 — 1. Operating contract / 1.1 Inspect before acting

Treat all pre-existing files on `AI_CORE` as user data. Do not overwrite, move, rename, encrypt, repartition, format, or delete them unless the user gives explicit, target-specific approval after a dry-run inventory.

Status: not fully verified.

### REQ-017 — 1. Operating contract / 1.1 Inspect before acting

Never expose secrets, access tokens, passwords, recovery keys, private documents, or environment files in logs or chat output.

Status: not fully verified.

### REQ-018 — 1. Operating contract / 1.1 Inspect before acting

macOS: `/Volumes/AI_CORE`

Status: not fully verified.

### REQ-019 — 1. Operating contract / 1.1 Inspect before acting

Linux: `/media/<user>/AI_CORE`, `/run/media/<user>/AI_CORE`, or another mount point

Status: not fully verified.

### REQ-020 — 1. Operating contract / 1.1 Inspect before acting

Windows: a dynamically discovered drive such as `E:\\`

Status: not fully verified.

### REQ-021 — 1. Operating contract / 1.2 Development versus deployment

Develop in a normal version-controlled workspace unless the user explicitly chooses development directly on the SSD.

Status: not fully verified.

### REQ-022 — 1. Operating contract / 1.2 Development versus deployment

Use the SSD as a deployment, model, encrypted-data, backup, and release target after safe verification.

Status: not fully verified.

### REQ-023 — 1. Operating contract / 1.2 Development versus deployment

Keep source code, generated artifacts, user data, secrets, caches, models, and release packages in separate directories.

Status: not fully verified.

### REQ-024 — 1. Operating contract / 1.2 Development versus deployment

Never put secrets in Git.

Status: not fully verified.

### REQ-025 — 1. Operating contract / 1.2 Development versus deployment

Never make the only copy of source code or recovery material reside on the SSD.

Status: not fully verified.

### REQ-026 — 1. Operating contract / 1.3 No fake self-healing

Detect the exact failed invariant.

Status: not fully verified.

### REQ-027 — 1. Operating contract / 1.3 No fake self-healing

Save relevant sanitized diagnostics.

Status: not fully verified.

### REQ-028 — 1. Operating contract / 1.3 No fake self-healing

Attempt only an allowlisted repair.

Status: not fully verified.

### REQ-029 — 1. Operating contract / 1.3 No fake self-healing

Limit retries.

Status: not fully verified.

### REQ-030 — 1. Operating contract / 1.3 No fake self-healing

Re-run the failed check.

Status: not fully verified.

### REQ-031 — 1. Operating contract / 1.3 No fake self-healing

Roll back if the repair does not pass.

Status: not fully verified.

### REQ-032 — 1. Operating contract / 1.3 No fake self-healing

Preserve user data.

Status: not fully verified.

### REQ-033 — 1. Operating contract / 1.3 No fake self-healing

Report what changed.

Status: not fully verified.

### REQ-034 — 1. Operating contract / 1.3 No fake self-healing

Escalate instead of looping forever.

Status: not fully verified.

### REQ-035 — 1. Operating contract / 1.4 Work in reversible increments

Use version control from the first implementation change.

Status: not fully verified.

### REQ-036 — 1. Operating contract / 1.4 Work in reversible increments

Make small, coherent commits after tests pass.

Status: not fully verified.

### REQ-037 — 1. Operating contract / 1.4 Work in reversible increments

Tag stage gates and stable releases.

Status: not fully verified.

### REQ-038 — 1. Operating contract / 1.4 Work in reversible increments

Create migrations with forward and rollback paths.

Status: not fully verified.

### REQ-039 — 1. Operating contract / 1.4 Work in reversible increments

Back up state before schema, encryption, profile, or updater migrations.

Status: not fully verified.

### REQ-040 — 1. Operating contract / 1.4 Work in reversible increments

Do not rewrite or discard unrelated user changes.

Status: not fully verified.

### REQ-041 — 1. Operating contract / 1.4 Work in reversible increments

Before a risky operation, provide the intended target, impact, validation, rollback, and recovery procedure.

Status: not fully verified.

### REQ-042 — 2. Persistent project memory / Required project records

`CURRENT_STATE.md`: what exists, what runs, what is broken, and the last verified build.

Status: not fully verified.

### REQ-043 — 2. Persistent project memory / Required project records

`NEXT_ACTIONS.md`: the next 3–10 ordered, actionable tasks.

Status: not fully verified.

### REQ-044 — 2. Persistent project memory / Required project records

`DECISIONS.md`: architecture decision records with context, options, choice, consequences, and reversal plan.

Status: not fully verified.

### REQ-045 — 2. Persistent project memory / Required project records

`RISKS.md`: risk, likelihood, impact, mitigation, owner, trigger, and status.

Status: not fully verified.

### REQ-046 — 2. Persistent project memory / Required project records

`TRACEABILITY.md`: map requirements to implementation, tests, documentation, and release status.

Status: not fully verified.

### REQ-047 — 2. Persistent project memory / Required project records

`TEST_MATRIX.md`: exact test coverage by feature and platform.

Status: not fully verified.

### REQ-048 — 2. Persistent project memory / Required project records

`COMPATIBILITY_MATRIX.md`: verified, partially verified, unsupported, and unknown combinations.

Status: not fully verified.

### REQ-049 — 2. Persistent project memory / Required project records

`DEPENDENCIES.md`: source, version pin, update policy, integrity verification, and purpose.

Status: not fully verified.

### REQ-050 — 2. Persistent project memory / Required project records

`LICENSE_INVENTORY.md`: license and redistribution details.

Status: not fully verified.

### REQ-051 — 2. Persistent project memory / Required project records

`SESSION_LOG.md`: dated summary of changes, commands of consequence, tests, failures, decisions, and handoff.

Status: not fully verified.

### REQ-052 — 3. Product boundaries and supported modes / Offline mode

Network disabled for the AI_CORE guest/workspace.

Status: not fully verified.

### REQ-053 — 3. Product boundaries and supported modes / Offline mode

Local models and local files only.

Status: not fully verified.

### REQ-054 — 3. Product boundaries and supported modes / Offline mode

No hidden telemetry.

Status: not fully verified.

### REQ-055 — 3. Product boundaries and supported modes / Offline mode

Clear indication that internet-dependent features are unavailable.

Status: not fully verified.

### REQ-056 — 3. Product boundaries and supported modes / Hybrid mode

Local processing preferred.

Status: not fully verified.

### REQ-057 — 3. Product boundaries and supported modes / Hybrid mode

Explicitly selected operations may use cloud services.

Status: not fully verified.

### REQ-058 — 3. Product boundaries and supported modes / Hybrid mode

Show what data will leave the device before sensitive transfers.

Status: not fully verified.

### REQ-059 — 3. Product boundaries and supported modes / Online mode

Standard internet access through the configured workspace route.

Status: not fully verified.

### REQ-060 — 3. Product boundaries and supported modes / Online mode

Support user-authorized cloud models and services.

Status: not fully verified.

### REQ-061 — 3. Product boundaries and supported modes / Private mode

Strongly isolated profile, hardened browser configuration, restricted sharing, optional reputable VPN or Tor routing, and a kill switch where supported.

Status: not fully verified.

### REQ-062 — 3. Product boundaries and supported modes / Private mode

Never describe this as guaranteed anonymity.

Status: not fully verified.

### REQ-063 — 3. Product boundaries and supported modes / Private mode

Warn before the user signs into an identifying account.

Status: not fully verified.

### REQ-064 — 3. Product boundaries and supported modes / Disposable mode

Ephemeral session with no intended persistent AI_CORE state after verified destruction.

Status: not fully verified.

### REQ-065 — 3. Product boundaries and supported modes / Disposable mode

Clearly disclose host, firmware, network, provider, and forensic limitations.

Status: not fully verified.

### REQ-066 — 3. Product boundaries and supported modes / Disposable mode

Test cleanup behavior and report failures.

Status: not fully verified.

### REQ-067 — 4. Architecture mandate

A virtual-machine-backed Linux guest using platform-native virtualization where available.

Status: not fully verified.

### REQ-068 — 4. Architecture mandate

A host-native portable application with process sandboxing and containers for selected workloads.

Status: not fully verified.

### REQ-069 — 4. Architecture mandate

A hybrid launcher that chooses an available local backend and offers an optional cloud fallback.

Status: not fully verified.

### REQ-070 — 4. Architecture mandate

Supported architectures.

Status: not fully verified.

### REQ-071 — 4. Architecture mandate

Required privileges.

Status: not fully verified.

### REQ-072 — 4. Architecture mandate

Virtualization APIs and prerequisites.

Status: not fully verified.

### REQ-073 — 4. Architecture mandate

GPU acceleration limitations.

Status: not fully verified.

### REQ-074 — 4. Architecture mandate

Camera, microphone, USB, filesystem, clipboard, and networking behavior.

Status: not fully verified.

### REQ-075 — 4. Architecture mandate

Installation-free feasibility.

Status: not fully verified.

### REQ-076 — 4. Architecture mandate

Signing, notarization, packaging, and update requirements.

Status: not fully verified.

### REQ-077 — 4. Architecture mandate

What remains visible to the host.

Status: not fully verified.

### REQ-078 — 4. Architecture mandate

Failure and recovery behavior.

Status: not fully verified.

### REQ-079 — 5. SSD layout

The launcher must never rely on a fixed mount path.

Status: not fully verified.

### REQ-080 — 5. SSD layout

Use relative paths from the verified launcher location wherever possible.

Status: not fully verified.

### REQ-081 — 5. SSD layout

Separate immutable signed runtime assets from mutable encrypted user data.

Status: not fully verified.

### REQ-082 — 5. SSD layout

Verify hashes/signatures before executing downloaded or updated components.

Status: not fully verified.

### REQ-083 — 5. SSD layout

Deduplicate model blobs where practical.

Status: not fully verified.

### REQ-084 — 5. SSD layout

Provide storage quotas, cleanup previews, and low-space warnings.

Status: not fully verified.

### REQ-085 — 5. SSD layout

Do not delete models, caches, backups, or user data without clearly identifying the targets and obtaining appropriate confirmation.

Status: not fully verified.

### REQ-086 — 6. Identity, profiles, and consent

Personal

Status: not fully verified.

### REQ-087 — 6. Identity, profiles, and consent

Work

Status: not fully verified.

### REQ-088 — 6. Identity, profiles, and consent

Creator

Status: not fully verified.

### REQ-089 — 6. Identity, profiles, and consent

Private

Status: not fully verified.

### REQ-090 — 6. Identity, profiles, and consent

Guest

Status: not fully verified.

### REQ-091 — 6. Identity, profiles, and consent

Disposable

Status: not fully verified.

### REQ-092 — 6. Identity, profiles, and consent

Security Lab

Status: not fully verified.

### REQ-093 — 6. Identity, profiles, and consent

Browser storage and cookies.

Status: not fully verified.

### REQ-094 — 6. Identity, profiles, and consent

Connected accounts and tokens.

Status: not fully verified.

### REQ-095 — 6. Identity, profiles, and consent

AI history and memory.

Status: not fully verified.

### REQ-096 — 6. Identity, profiles, and consent

Files and search indexes.

Status: not fully verified.

### REQ-097 — 6. Identity, profiles, and consent

Automation credentials and schedules.

Status: not fully verified.

### REQ-098 — 6. Identity, profiles, and consent

Model preferences.

Status: not fully verified.

### REQ-099 — 6. Identity, profiles, and consent

Network policy.

Status: not fully verified.

### REQ-100 — 6. Identity, profiles, and consent

Device permissions.

Status: not fully verified.

### REQ-101 — 6. Identity, profiles, and consent

Clipboard and shared-folder policy.

Status: not fully verified.

### REQ-102 — 6. Identity, profiles, and consent

Audit history.

Status: not fully verified.

### REQ-103 — 6. Identity, profiles, and consent

Active profile.

Status: not fully verified.

### REQ-104 — 6. Identity, profiles, and consent

Tool or automation requesting access.

Status: not fully verified.

### REQ-105 — 6. Identity, profiles, and consent

Data being used.

Status: not fully verified.

### REQ-106 — 6. Identity, profiles, and consent

Destination/provider.

Status: not fully verified.

### REQ-107 — 6. Identity, profiles, and consent

Local or cloud processing.

Status: not fully verified.

### REQ-108 — 6. Identity, profiles, and consent

Estimated cost where available.

Status: not fully verified.

### REQ-109 — 6. Identity, profiles, and consent

Requested device/network permissions.

Status: not fully verified.

### REQ-110 — 6. Identity, profiles, and consent

One-time, session, or persistent authorization choice.

Status: not fully verified.

### REQ-111 — 7. AI system / AI layers

**Product identity:** the AI_CORE name, interface, system behavior, tools, memory policy, safety policy, and orchestration.

Status: not fully verified.

### REQ-112 — 7. AI system / AI layers

**Base models:** clearly identified local or cloud models from their actual creators.

Status: not fully verified.

### REQ-113 — 7. AI system / AI layers

**Customization:** system prompts, tool policies, RAG, adapters, fine-tunes, evaluation sets, and user-approved memory.

Status: not fully verified.

### REQ-114 — 7. AI system / Model manager

Ollama or another approved local runtime through an adapter rather than hard-coding the whole product to one runtime.

Status: not fully verified.

### REQ-115 — 7. AI system / Model manager

Model discovery, installation, integrity checks, version pinning, update, removal, and license display.

Status: not fully verified.

### REQ-116 — 7. AI system / Model manager

Hardware-aware recommendations.

Status: not fully verified.

### REQ-117 — 7. AI system / Model manager

Quantization and memory estimates.

Status: not fully verified.

### REQ-118 — 7. AI system / Model manager

Offline operation.

Status: not fully verified.

### REQ-119 — 7. AI system / Model manager

User-owned cloud API integrations.

Status: not fully verified.

### REQ-120 — 7. AI system / Model manager

Clear provenance and privacy labeling.

Status: not fully verified.

### REQ-121 — 7. AI system / Model router

Task type.

Status: not fully verified.

### REQ-122 — 7. AI system / Model router

User-selected quality, speed, privacy, and cost preference.

Status: not fully verified.

### REQ-123 — 7. AI system / Model router

Online/offline state.

Status: not fully verified.

### REQ-124 — 7. AI system / Model router

Available RAM, VRAM, architecture, and accelerator.

Status: not fully verified.

### REQ-125 — 7. AI system / Model router

Context size.

Status: not fully verified.

### REQ-126 — 7. AI system / Model router

Data sensitivity and profile policy.

Status: not fully verified.

### REQ-127 — 7. AI system / Model router

Provider availability and rate limits.

Status: not fully verified.

### REQ-128 — 7. AI system / Knowledge and memory

User-controlled document ingestion.

Status: not fully verified.

### REQ-129 — 7. AI system / Knowledge and memory

File type and malware checks.

Status: not fully verified.

### REQ-130 — 7. AI system / Knowledge and memory

Chunking and metadata provenance.

Status: not fully verified.

### REQ-131 — 7. AI system / Knowledge and memory

Encrypted indexes where feasible.

Status: not fully verified.

### REQ-132 — 7. AI system / Knowledge and memory

Source citations.

Status: not fully verified.

### REQ-133 — 7. AI system / Knowledge and memory

Per-profile knowledge boundaries.

Status: not fully verified.

### REQ-134 — 7. AI system / Knowledge and memory

Deletion and re-indexing.

Status: not fully verified.

### REQ-135 — 7. AI system / Knowledge and memory

Export and backup.

Status: not fully verified.

### REQ-136 — 7. AI system / Knowledge and memory

Memory review, edit, disable, and delete controls.

Status: not fully verified.

### REQ-137 — 7. AI system / Knowledge and memory

Optional fine-tuning only after RAG and prompt-based methods have been evaluated.

Status: not fully verified.

### REQ-138 — 8. Command-center experience / Main screen

Top-left active-profile switcher.

Status: not fully verified.

### REQ-139 — 8. Command-center experience / Main screen

Central command bar: “What do you want to accomplish?”

Status: not fully verified.

### REQ-140 — 8. Command-center experience / Main screen

Clear Offline, Hybrid, Online, Private, or Disposable status.

Status: not fully verified.

### REQ-141 — 8. Command-center experience / Main screen

AI model/provider indicator.

Status: not fully verified.

### REQ-142 — 8. Command-center experience / Main screen

Network route indicator.

Status: not fully verified.

### REQ-143 — 8. Command-center experience / Main screen

Permission indicators for camera, microphone, clipboard, USB, host files, and local network.

Status: not fully verified.

### REQ-144 — 8. Command-center experience / Main screen

Cost indicator when paid services are involved.

Status: not fully verified.

### REQ-145 — 8. Command-center experience / Main screen

Customizable tiles.

Status: not fully verified.

### REQ-146 — 8. Command-center experience / Main screen

Recent tasks and safe resume.

Status: not fully verified.

### REQ-147 — 8. Command-center experience / Main screen

Emergency lock.

Status: not fully verified.

### REQ-148 — 8. Command-center experience / Initial tiles

Ask AI

Status: not fully verified.

### REQ-149 — 8. Command-center experience / Initial tiles

Browser

Status: not fully verified.

### REQ-150 — 8. Command-center experience / Initial tiles

Email

Status: not fully verified.

### REQ-151 — 8. Command-center experience / Initial tiles

Files

Status: not fully verified.

### REQ-152 — 8. Command-center experience / Initial tiles

Coding Studio

Status: not fully verified.

### REQ-153 — 8. Command-center experience / Initial tiles

Research Studio

Status: not fully verified.

### REQ-154 — 8. Command-center experience / Initial tiles

Documents

Status: not fully verified.

### REQ-155 — 8. Command-center experience / Initial tiles

Image Studio

Status: not fully verified.

### REQ-156 — 8. Command-center experience / Initial tiles

Video Studio

Status: not fully verified.

### REQ-157 — 8. Command-center experience / Initial tiles

Audio and Voice

Status: not fully verified.

### REQ-158 — 8. Command-center experience / Initial tiles

Automation Center

Status: not fully verified.

### REQ-159 — 8. Command-center experience / Initial tiles

Models

Status: not fully verified.

### REQ-160 — 8. Command-center experience / Initial tiles

Security Lab

Status: not fully verified.

### REQ-161 — 8. Command-center experience / Initial tiles

Terminal

Status: not fully verified.

### REQ-162 — 8. Command-center experience / Initial tiles

Privacy and Security

Status: not fully verified.

### REQ-163 — 8. Command-center experience / Initial tiles

Settings

Status: not fully verified.

### REQ-164 — 8. Command-center experience / Interaction principles

Plain-language defaults, advanced details on demand.

Status: not fully verified.

### REQ-165 — 8. Command-center experience / Interaction principles

Never hide the active identity or network mode.

Status: not fully verified.

### REQ-166 — 8. Command-center experience / Interaction principles

Preview consequential operations.

Status: not fully verified.

### REQ-167 — 8. Command-center experience / Interaction principles

Provide cancel, stop, undo, and audit history where technically possible.

Status: not fully verified.

### REQ-168 — 8. Command-center experience / Interaction principles

Never represent simulated or queued work as completed.

Status: not fully verified.

### REQ-169 — 8. Command-center experience / Interaction principles

Explain blocked permissions in user language and provide safe remediation.

Status: not fully verified.

### REQ-170 — 8. Command-center experience / Interaction principles

Accessibility is required: keyboard navigation, scalable text, screen-reader labels, high contrast, and reduced-motion support.

Status: not fully verified.

### REQ-171 — 9. Browsing and network privacy

Standard browser profile.

Status: not fully verified.

### REQ-172 — 9. Browsing and network privacy

Hardened private profile.

Status: not fully verified.

### REQ-173 — 9. Browsing and network privacy

Optional Tor Browser integration or Tor-routed mode.

Status: not fully verified.

### REQ-174 — 9. Browsing and network privacy

User-configured reputable VPN integration.

Status: not fully verified.

### REQ-175 — 9. Browsing and network privacy

Optional self-hosted VPN configuration.

Status: not fully verified.

### REQ-176 — 9. Browsing and network privacy

Encrypted DNS where compatible.

Status: not fully verified.

### REQ-177 — 9. Browsing and network privacy

DNS and WebRTC leak tests.

Status: not fully verified.

### REQ-178 — 9. Browsing and network privacy

Network kill switch.

Status: not fully verified.

### REQ-179 — 9. Browsing and network privacy

Manual region selection.

Status: not fully verified.

### REQ-180 — 9. Browsing and network privacy

Clearly labeled route status and failure state.

Status: not fully verified.

### REQ-181 — 9. Browsing and network privacy

Do not implement cinematic “constantly bouncing IP” behavior as a security claim.

Status: not fully verified.

### REQ-182 — 9. Browsing and network privacy

Do not rotate endpoints during active authenticated sessions unless the user explicitly requests it and the integration supports it safely; uncontrolled changes break sessions and can trigger fraud systems.

Status: not fully verified.

### REQ-183 — 9. Browsing and network privacy

Do not use unknown free VPNs as a default dependency.

Status: not fully verified.

### REQ-184 — 9. Browsing and network privacy

Never mix anonymous and personal browser state.

Status: not fully verified.

### REQ-185 — 9. Browsing and network privacy

Warn that logging into an identifying account identifies the session to that service regardless of VPN or Tor use.

Status: not fully verified.

### REQ-186 — 9. Browsing and network privacy

Test route separation from the host without claiming that the host cannot observe the guest.

Status: not fully verified.

### REQ-187 — 10. Permissions and isolation

Host filesystem and selected shared folders.

Status: not fully verified.

### REQ-188 — 10. Permissions and isolation

Clipboard in each direction.

Status: not fully verified.

### REQ-189 — 10. Permissions and isolation

Drag and drop.

Status: not fully verified.

### REQ-190 — 10. Permissions and isolation

Camera.

Status: not fully verified.

### REQ-191 — 10. Permissions and isolation

Microphone.

Status: not fully verified.

### REQ-192 — 10. Permissions and isolation

USB devices.

Status: not fully verified.

### REQ-193 — 10. Permissions and isolation

Printers.

Status: not fully verified.

### REQ-194 — 10. Permissions and isolation

Bluetooth where supported.

Status: not fully verified.

### REQ-195 — 10. Permissions and isolation

Local network discovery.

Status: not fully verified.

### REQ-196 — 10. Permissions and isolation

Location.

Status: not fully verified.

### REQ-197 — 10. Permissions and isolation

Notifications.

Status: not fully verified.

### REQ-198 — 10. Permissions and isolation

Screen capture.

Status: not fully verified.

### REQ-199 — 10. Permissions and isolation

GPU acceleration.

Status: not fully verified.

### REQ-200 — 10. Permissions and isolation

Personal mode: convenience-oriented but explicit.

Status: not fully verified.

### REQ-201 — 10. Permissions and isolation

Work mode: policy-controlled.

Status: not fully verified.

### REQ-202 — 10. Permissions and isolation

Private mode: deny sharing by default.

Status: not fully verified.

### REQ-203 — 10. Permissions and isolation

Guest mode: minimal access.

Status: not fully verified.

### REQ-204 — 10. Permissions and isolation

Disposable mode: minimal access and ephemeral state.

Status: not fully verified.

### REQ-205 — 10. Permissions and isolation

Security Lab: isolated network by default with authorized target scoping.

Status: not fully verified.

### REQ-206 — 11. Feature workspaces / Coding Studio

Editor, terminal, Git, language runtimes, containers or compatible isolation.

Status: not fully verified.

### REQ-207 — 11. Feature workspaces / Coding Studio

AI assistance with explicit workspace scope.

Status: not fully verified.

### REQ-208 — 11. Feature workspaces / Coding Studio

Debugging, testing, preview, and dependency auditing.

Status: not fully verified.

### REQ-209 — 11. Feature workspaces / Coding Studio

No automatic execution of generated code without visibility and policy.

Status: not fully verified.

### REQ-210 — 11. Feature workspaces / Research Studio

Web and document collection.

Status: not fully verified.

### REQ-211 — 11. Feature workspaces / Research Studio

PDF and webpage analysis.

Status: not fully verified.

### REQ-212 — 11. Feature workspaces / Research Studio

Notes, citations, source provenance, and export.

Status: not fully verified.

### REQ-213 — 11. Feature workspaces / Research Studio

Distinguish quoted source material from generated conclusions.

Status: not fully verified.

### REQ-214 — 11. Feature workspaces / Documents

Documents, spreadsheets, presentations, and common conversions.

Status: not fully verified.

### REQ-215 — 11. Feature workspaces / Documents

Prefer open formats and compatible open-source components where practical.

Status: not fully verified.

### REQ-216 — 11. Feature workspaces / Creative studios

Image generation and editing.

Status: not fully verified.

### REQ-217 — 11. Feature workspaces / Creative studios

Video generation and editing.

Status: not fully verified.

### REQ-218 — 11. Feature workspaces / Creative studios

Audio cleanup, transcription, voice, and music tools.

Status: not fully verified.

### REQ-219 — 11. Feature workspaces / Creative studios

Hardware-aware capability detection.

Status: not fully verified.

### REQ-220 — 11. Feature workspaces / Creative studios

Clear model and asset licensing.

Status: not fully verified.

### REQ-221 — 11. Feature workspaces / Creative studios

Provenance metadata where supported.

Status: not fully verified.

### REQ-222 — 11. Feature workspaces / Automation Center

Visual triggers, actions, conditions, schedules, approvals, and logs.

Status: not fully verified.

### REQ-223 — 11. Feature workspaces / Automation Center

Per-step identity and permission visibility.

Status: not fully verified.

### REQ-224 — 11. Feature workspaces / Automation Center

Dry-run mode.

Status: not fully verified.

### REQ-225 — 11. Feature workspaces / Automation Center

Stop controls and timeouts.

Status: not fully verified.

### REQ-226 — 11. Feature workspaces / Automation Center

Idempotency and duplicate-action prevention.

Status: not fully verified.

### REQ-227 — 11. Feature workspaces / Automation Center

Secret redaction.

Status: not fully verified.

### REQ-228 — 11. Feature workspaces / Automation Center

Retry limits.

Status: not fully verified.

### REQ-229 — 11. Feature workspaces / Automation Center

Human approval before high-impact external actions.

Status: not fully verified.

### REQ-230 — 11. Feature workspaces / Automation Center

Rollback or compensating actions where possible.

Status: not fully verified.

### REQ-231 — 11. Feature workspaces / Authorized Security Lab

Explicit scope declaration before active testing.

Status: not fully verified.

### REQ-232 — 11. Feature workspaces / Authorized Security Lab

Local sandbox targets and CTF environments.

Status: not fully verified.

### REQ-233 — 11. Feature workspaces / Authorized Security Lab

Defensive network inventory and diagnostics.

Status: not fully verified.

### REQ-234 — 11. Feature workspaces / Authorized Security Lab

Owned-network Wi-Fi configuration review and password-strength auditing without unauthorized cracking workflows.

Status: not fully verified.

### REQ-235 — 11. Feature workspaces / Authorized Security Lab

Static and dynamic analysis of user-provided lab samples only within appropriate isolation.

Status: not fully verified.

### REQ-236 — 11. Feature workspaces / Authorized Security Lab

Audit logs and visible warnings.

Status: not fully verified.

### REQ-237 — 11. Feature workspaces / Authorized Security Lab

No credential theft, stealth, persistence, lateral movement against real systems, destructive payloads, or unauthorized exploitation.

Status: not fully verified.

### REQ-238 — 12. Encryption, vault, backup, and recovery

Use established, reviewed cryptographic libraries and formats.

Status: not fully verified.

### REQ-239 — 12. Encryption, vault, backup, and recovery

Never invent encryption algorithms.

Status: not fully verified.

### REQ-240 — 12. Encryption, vault, backup, and recovery

Encrypt sensitive AI_CORE user data at rest.

Status: not fully verified.

### REQ-241 — 12. Encryption, vault, backup, and recovery

Separate data-encryption keys from authentication material.

Status: not fully verified.

### REQ-242 — 12. Encryption, vault, backup, and recovery

Use a memory-hard password derivation scheme with reviewed parameters.

Status: not fully verified.

### REQ-243 — 12. Encryption, vault, backup, and recovery

Support optional hardware-backed keys where feasible.

Status: not fully verified.

### REQ-244 — 12. Encryption, vault, backup, and recovery

Provide recovery keys with explicit storage guidance.

Status: not fully verified.

### REQ-245 — 12. Encryption, vault, backup, and recovery

Do not make biometric authentication the sole recoverability mechanism.

Status: not fully verified.

### REQ-246 — 12. Encryption, vault, backup, and recovery

Auto-lock on inactivity, disconnect, sleep, or policy triggers as configurable.

Status: not fully verified.

### REQ-247 — 12. Encryption, vault, backup, and recovery

Zero or minimize plaintext secret persistence.

Status: not fully verified.

### REQ-248 — 12. Encryption, vault, backup, and recovery

Redact secrets from logs and crash reports.

Status: not fully verified.

### REQ-249 — 12. Encryption, vault, backup, and recovery

Encrypted, versioned backups.

Status: not fully verified.

### REQ-250 — 12. Encryption, vault, backup, and recovery

User-selected local or cloud destination.

Status: not fully verified.

### REQ-251 — 12. Encryption, vault, backup, and recovery

Restore testing, not merely backup creation.

Status: not fully verified.

### REQ-252 — 12. Encryption, vault, backup, and recovery

Clear inclusion/exclusion summary.

Status: not fully verified.

### REQ-253 — 12. Encryption, vault, backup, and recovery

Independent recovery documentation.

Status: not fully verified.

### REQ-254 — 12. Encryption, vault, backup, and recovery

Pre-migration snapshots.

Status: not fully verified.

### REQ-255 — 13. Updates and supply-chain security

Sign release artifacts.

Status: not fully verified.

### REQ-256 — 13. Updates and supply-chain security

Verify update metadata and payload integrity.

Status: not fully verified.

### REQ-257 — 13. Updates and supply-chain security

Use staged rollout and rollback.

Status: not fully verified.

### REQ-258 — 13. Updates and supply-chain security

Maintain a software bill of materials.

Status: not fully verified.

### REQ-259 — 13. Updates and supply-chain security

Pin critical dependencies.

Status: not fully verified.

### REQ-260 — 13. Updates and supply-chain security

Scan dependencies and release artifacts.

Status: not fully verified.

### REQ-261 — 13. Updates and supply-chain security

Track upstream security advisories.

Status: not fully verified.

### REQ-262 — 13. Updates and supply-chain security

Separate application updates, guest-image updates, model updates, and user-data migrations.

Status: not fully verified.

### REQ-263 — 13. Updates and supply-chain security

Never execute an update directly from an unverified URL.

Status: not fully verified.

### REQ-264 — 13. Updates and supply-chain security

Preserve the last known-good launcher and environment.

Status: not fully verified.

### REQ-265 — 13. Updates and supply-chain security

Provide offline update packages with signature verification.

Status: not fully verified.

### REQ-266 — 14. Observability and privacy

Default to local logs.

Status: not fully verified.

### REQ-267 — 14. Observability and privacy

Redact secrets and sensitive content.

Status: not fully verified.

### REQ-268 — 14. Observability and privacy

Make telemetry opt-in.

Status: not fully verified.

### REQ-269 — 14. Observability and privacy

Document every collected field, purpose, retention period, and destination.

Status: not fully verified.

### REQ-270 — 14. Observability and privacy

Provide log export and deletion.

Status: not fully verified.

### REQ-271 — 14. Observability and privacy

Record security-relevant events without recording document contents or passwords.

Status: not fully verified.

### REQ-272 — 14. Observability and privacy

Give users a simple status page for health, storage, models, network route, updates, and recent failures.

Status: not fully verified.

### REQ-273 — 15. Quality strategy

Written requirements.

Status: not fully verified.

### REQ-274 — 15. Quality strategy

Threat and privacy review proportional to risk.

Status: not fully verified.

### REQ-275 — 15. Quality strategy

Unit tests.

Status: not fully verified.

### REQ-276 — 15. Quality strategy

Integration tests.

Status: not fully verified.

### REQ-277 — 15. Quality strategy

End-to-end tests for critical flows.

Status: not fully verified.

### REQ-278 — 15. Quality strategy

Negative and failure-path tests.

Status: not fully verified.

### REQ-279 — 15. Quality strategy

Documentation.

Status: not fully verified.

### REQ-280 — 15. Quality strategy

Traceability entry.

Status: not fully verified.

### REQ-281 — 15. Quality strategy

Platform verification where claimed.

Status: not fully verified.

### REQ-282 — 15. Quality strategy

A rollback or disable path.

Status: not fully verified.

### REQ-283 — 15. Quality strategy / Mandatory test categories

Fresh launch and first-run onboarding.

Status: not fully verified.

### REQ-284 — 15. Quality strategy / Mandatory test categories

SSD disconnect during idle, model use, writes, updates, and backup.

Status: not fully verified.

### REQ-285 — 15. Quality strategy / Mandatory test categories

Low storage and read-only filesystem.

Status: not fully verified.

### REQ-286 — 15. Quality strategy / Mandatory test categories

Corrupted config, partial update, and corrupted guest image.

Status: not fully verified.

### REQ-287 — 15. Quality strategy / Mandatory test categories

Wrong password, lost recovery key workflow, and vault lockout behavior.

Status: not fully verified.

### REQ-288 — 15. Quality strategy / Mandatory test categories

Profile isolation.

Status: not fully verified.

### REQ-289 — 15. Quality strategy / Mandatory test categories

Clipboard and shared-folder isolation.

Status: not fully verified.

### REQ-290 — 15. Quality strategy / Mandatory test categories

Offline-mode network blocking.

Status: not fully verified.

### REQ-291 — 15. Quality strategy / Mandatory test categories

VPN/Tor route failure and kill-switch behavior.

Status: not fully verified.

### REQ-292 — 15. Quality strategy / Mandatory test categories

DNS and WebRTC leak checks.

Status: not fully verified.

### REQ-293 — 15. Quality strategy / Mandatory test categories

Cloud-model consent and data-destination display.

Status: not fully verified.

### REQ-294 — 15. Quality strategy / Mandatory test categories

Model installation integrity and license display.

Status: not fully verified.

### REQ-295 — 15. Quality strategy / Mandatory test categories

Automation duplication, cancellation, timeout, retry, and approval.

Status: not fully verified.

### REQ-296 — 15. Quality strategy / Mandatory test categories

Host sleep, hibernation, shutdown, and sudden removal.

Status: not fully verified.

### REQ-297 — 15. Quality strategy / Mandatory test categories

Upgrade and rollback.

Status: not fully verified.

### REQ-298 — 15. Quality strategy / Mandatory test categories

Backup and actual restore.

Status: not fully verified.

### REQ-299 — 15. Quality strategy / Mandatory test categories

Accessibility.

Status: not fully verified.

### REQ-300 — 15. Quality strategy / Mandatory test categories

Performance on minimum, recommended, and high-end hardware.

Status: not fully verified.

### REQ-301 — 15. Quality strategy / Mandatory test categories

Unsupported-host behavior.

Status: not fully verified.

### REQ-302 — 16. Compatibility policy

**Verified:** tested on named hardware/OS combinations with passing acceptance tests.

Status: not fully verified.

### REQ-303 — 16. Compatibility policy

**Supported:** expected to work and covered by automated tests, with known limitations.

Status: not fully verified.

### REQ-304 — 16. Compatibility policy

**Experimental:** available but incomplete or lightly tested.

Status: not fully verified.

### REQ-305 — 16. Compatibility policy

**Unsupported:** known not to work or intentionally blocked.

Status: not fully verified.

### REQ-306 — 16. Compatibility policy

**Unknown:** not evaluated.

Status: not fully verified.

### REQ-307 — 17. Stage plan and gates / Stage 0 — Safe discovery and charter

Verified host and SSD inventory with no destructive changes.

Status: not fully verified.

### REQ-308 — 17. Stage plan and gates / Stage 0 — Safe discovery and charter

Product charter.

Status: not fully verified.

### REQ-309 — 17. Stage plan and gates / Stage 0 — Safe discovery and charter

Requirements catalog.

Status: not fully verified.

### REQ-310 — 17. Stage plan and gates / Stage 0 — Safe discovery and charter

Explicit non-goals.

Status: not fully verified.

### REQ-311 — 17. Stage plan and gates / Stage 0 — Safe discovery and charter

Initial risk register.

Status: not fully verified.

### REQ-312 — 17. Stage plan and gates / Stage 0 — Safe discovery and charter

Initial license strategy.

Status: not fully verified.

### REQ-313 — 17. Stage plan and gates / Stage 0 — Safe discovery and charter

Project repository and control documents.

Status: not fully verified.

### REQ-314 — 17. Stage plan and gates / Stage 0 — Safe discovery and charter

SSD target safely resolved.

Status: not fully verified.

### REQ-315 — 17. Stage plan and gates / Stage 0 — Safe discovery and charter

Existing user data protected.

Status: not fully verified.

### REQ-316 — 17. Stage plan and gates / Stage 0 — Safe discovery and charter

Scope and truthfulness constraints recorded.

Status: not fully verified.

### REQ-317 — 17. Stage plan and gates / Stage 1 — Feasibility spikes

Windowed environment on one primary platform.

Status: not fully verified.

### REQ-318 — 17. Stage plan and gates / Stage 1 — Feasibility spikes

Relative-path execution from external storage.

Status: not fully verified.

### REQ-319 — 17. Stage plan and gates / Stage 1 — Feasibility spikes

Hardware detection.

Status: not fully verified.

### REQ-320 — 17. Stage plan and gates / Stage 1 — Feasibility spikes

Local AI runtime and one small model.

Status: not fully verified.

### REQ-321 — 17. Stage plan and gates / Stage 1 — Feasibility spikes

Basic encrypted data store.

Status: not fully verified.

### REQ-322 — 17. Stage plan and gates / Stage 1 — Feasibility spikes

Basic host/guest networking and file-sharing controls.

Status: not fully verified.

### REQ-323 — 17. Stage plan and gates / Stage 1 — Feasibility spikes

Disconnect and recovery behavior.

Status: not fully verified.

### REQ-324 — 17. Stage plan and gates / Stage 1 — Feasibility spikes

Evidence-backed architecture decision.

Status: not fully verified.

### REQ-325 — 17. Stage plan and gates / Stage 1 — Feasibility spikes

Known platform gaps documented.

Status: not fully verified.

### REQ-326 — 17. Stage plan and gates / Stage 1 — Feasibility spikes

No universal-compatibility claim.

Status: not fully verified.

### REQ-327 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

Launcher.

Status: not fully verified.

### REQ-328 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

Unlock/onboarding.

Status: not fully verified.

### REQ-329 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

One profile.

Status: not fully verified.

### REQ-330 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

Command center.

Status: not fully verified.

### REQ-331 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

Local AI chat.

Status: not fully verified.

### REQ-332 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

User-controlled document ingestion with citations.

Status: not fully verified.

### REQ-333 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

Browser.

Status: not fully verified.

### REQ-334 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

Permission display.

Status: not fully verified.

### REQ-335 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

Save, close, reopen, and recover.

Status: not fully verified.

### REQ-336 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

Clean install test.

Status: not fully verified.

### REQ-337 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

SSD deployment test.

Status: not fully verified.

### REQ-338 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

Backup/restore test.

Status: not fully verified.

### REQ-339 — 17. Stage plan and gates / Stage 2 — Vertical-slice MVP

No critical security findings.

Status: not fully verified.

### REQ-340 — 17. Stage plan and gates / Stage 3 — Profiles, vault, and policy

Multiple isolated profiles.

Status: not fully verified.

### REQ-341 — 17. Stage plan and gates / Stage 3 — Profiles, vault, and policy

Encrypted credential vault.

Status: not fully verified.

### REQ-342 — 17. Stage plan and gates / Stage 3 — Profiles, vault, and policy

OAuth integration framework.

Status: not fully verified.

### REQ-343 — 17. Stage plan and gates / Stage 3 — Profiles, vault, and policy

Permission broker.

Status: not fully verified.

### REQ-344 — 17. Stage plan and gates / Stage 3 — Profiles, vault, and policy

Offline/Hybrid/Online/Private/Disposable policies.

Status: not fully verified.

### REQ-345 — 17. Stage plan and gates / Stage 3 — Profiles, vault, and policy

Identity-safe background-task handling.

Status: not fully verified.

### REQ-346 — 17. Stage plan and gates / Stage 3 — Profiles, vault, and policy

Profile isolation and negative tests pass.

Status: not fully verified.

### REQ-347 — 17. Stage plan and gates / Stage 3 — Profiles, vault, and policy

Secret-handling review passes.

Status: not fully verified.

### REQ-348 — 17. Stage plan and gates / Stage 4 — Model platform

Runtime adapters.

Status: not fully verified.

### REQ-349 — 17. Stage plan and gates / Stage 4 — Model platform

Model manager.

Status: not fully verified.

### REQ-350 — 17. Stage plan and gates / Stage 4 — Model platform

Hardware-aware router.

Status: not fully verified.

### REQ-351 — 17. Stage plan and gates / Stage 4 — Model platform

Provenance and licensing UI.

Status: not fully verified.

### REQ-352 — 17. Stage plan and gates / Stage 4 — Model platform

Cloud-provider adapters using user credentials.

Status: not fully verified.

### REQ-353 — 17. Stage plan and gates / Stage 4 — Model platform

RAG and controllable memory.

Status: not fully verified.

### REQ-354 — 17. Stage plan and gates / Stage 4 — Model platform

Evaluation suite.

Status: not fully verified.

### REQ-355 — 17. Stage plan and gates / Stage 4 — Model platform

Routing policy tests pass.

Status: not fully verified.

### REQ-356 — 17. Stage plan and gates / Stage 4 — Model platform

No unauthorized cloud fallback.

Status: not fully verified.

### REQ-357 — 17. Stage plan and gates / Stage 4 — Model platform

Model licensing verified.

Status: not fully verified.

### REQ-358 — 17. Stage plan and gates / Stage 5 — Network privacy

Separate workspace routing where supported.

Status: not fully verified.

### REQ-359 — 17. Stage plan and gates / Stage 5 — Network privacy

VPN integration framework.

Status: not fully verified.

### REQ-360 — 17. Stage plan and gates / Stage 5 — Network privacy

Optional Tor mode.

Status: not fully verified.

### REQ-361 — 17. Stage plan and gates / Stage 5 — Network privacy

Kill switch.

Status: not fully verified.

### REQ-362 — 17. Stage plan and gates / Stage 5 — Network privacy

Leak testing.

Status: not fully verified.

### REQ-363 — 17. Stage plan and gates / Stage 5 — Network privacy

Identity-mixing warnings.

Status: not fully verified.

### REQ-364 — 17. Stage plan and gates / Stage 5 — Network privacy

Failure-mode tests pass.

Status: not fully verified.

### REQ-365 — 17. Stage plan and gates / Stage 5 — Network privacy

Claims match measured behavior.

Status: not fully verified.

### REQ-366 — 17. Stage plan and gates / Stage 6 — Productivity workspaces

Coding Studio.

Status: not fully verified.

### REQ-367 — 17. Stage plan and gates / Stage 6 — Productivity workspaces

Research Studio.

Status: not fully verified.

### REQ-368 — 17. Stage plan and gates / Stage 6 — Productivity workspaces

Documents.

Status: not fully verified.

### REQ-369 — 17. Stage plan and gates / Stage 6 — Productivity workspaces

Search and personal knowledge base.

Status: not fully verified.

### REQ-370 — 17. Stage plan and gates / Stage 6 — Productivity workspaces

Each module is independently disableable.

Status: not fully verified.

### REQ-371 — 17. Stage plan and gates / Stage 6 — Productivity workspaces

Permissions and data flows are documented.

Status: not fully verified.

### REQ-372 — 17. Stage plan and gates / Stage 7 — Creative workspaces

Image, video, audio, voice, music, and transcription modules.

Status: not fully verified.

### REQ-373 — 17. Stage plan and gates / Stage 7 — Creative workspaces

Hardware-aware fallbacks.

Status: not fully verified.

### REQ-374 — 17. Stage plan and gates / Stage 7 — Creative workspaces

Asset provenance and license handling.

Status: not fully verified.

### REQ-375 — 17. Stage plan and gates / Stage 7 — Creative workspaces

Storage, performance, and licensing tests pass.

Status: not fully verified.

### REQ-376 — 17. Stage plan and gates / Stage 8 — Automation Center

Visual workflow engine.

Status: not fully verified.

### REQ-377 — 17. Stage plan and gates / Stage 8 — Automation Center

Scheduling.

Status: not fully verified.

### REQ-378 — 17. Stage plan and gates / Stage 8 — Automation Center

Approvals.

Status: not fully verified.

### REQ-379 — 17. Stage plan and gates / Stage 8 — Automation Center

Idempotency.

Status: not fully verified.

### REQ-380 — 17. Stage plan and gates / Stage 8 — Automation Center

Audit history.

Status: not fully verified.

### REQ-381 — 17. Stage plan and gates / Stage 8 — Automation Center

Cancellation and bounded retries.

Status: not fully verified.

### REQ-382 — 17. Stage plan and gates / Stage 8 — Automation Center

No high-impact external action occurs without policy-compatible authorization.

Status: not fully verified.

### REQ-383 — 17. Stage plan and gates / Stage 8 — Automation Center

Recovery from partial execution is tested.

Status: not fully verified.

### REQ-384 — 17. Stage plan and gates / Stage 9 — Authorized Security Lab

Isolated CTF and lab targets.

Status: not fully verified.

### REQ-385 — 17. Stage plan and gates / Stage 9 — Authorized Security Lab

Defensive diagnostics.

Status: not fully verified.

### REQ-386 — 17. Stage plan and gates / Stage 9 — Authorized Security Lab

Scope and authorization workflows.

Status: not fully verified.

### REQ-387 — 17. Stage plan and gates / Stage 9 — Authorized Security Lab

Owned-network auditing tools.

Status: not fully verified.

### REQ-388 — 17. Stage plan and gates / Stage 9 — Authorized Security Lab

Safety boundary review passes.

Status: not fully verified.

### REQ-389 — 17. Stage plan and gates / Stage 9 — Authorized Security Lab

Lab isolation is tested.

Status: not fully verified.

### REQ-390 — 17. Stage plan and gates / Stage 9 — Authorized Security Lab

No unauthorized attack workflow is shipped.

Status: not fully verified.

### REQ-391 — 17. Stage plan and gates / Stage 10 — Cross-platform expansion

Signing/notarization completed.

Status: not fully verified.

### REQ-392 — 17. Stage plan and gates / Stage 10 — Cross-platform expansion

Clean-host installation/launch tested.

Status: not fully verified.

### REQ-393 — 17. Stage plan and gates / Stage 10 — Cross-platform expansion

Permissions, virtualization, networking, device access, updates, disconnect, and recovery tested.

Status: not fully verified.

### REQ-394 — 17. Stage plan and gates / Stage 10 — Cross-platform expansion

Compatibility matrix updated.

Status: not fully verified.

### REQ-395 — 17. Stage plan and gates / Stage 11 — Hardening and external review

Threat model review.

Status: not fully verified.

### REQ-396 — 17. Stage plan and gates / Stage 11 — Hardening and external review

Dependency and supply-chain audit.

Status: not fully verified.

### REQ-397 — 17. Stage plan and gates / Stage 11 — Hardening and external review

Penetration testing within scope.

Status: not fully verified.

### REQ-398 — 17. Stage plan and gates / Stage 11 — Hardening and external review

Privacy review.

Status: not fully verified.

### REQ-399 — 17. Stage plan and gates / Stage 11 — Hardening and external review

Accessibility audit.

Status: not fully verified.

### REQ-400 — 17. Stage plan and gates / Stage 11 — Hardening and external review

Performance and endurance testing.

Status: not fully verified.

### REQ-401 — 17. Stage plan and gates / Stage 11 — Hardening and external review

Data-loss and disaster-recovery exercises.

Status: not fully verified.

### REQ-402 — 17. Stage plan and gates / Stage 11 — Hardening and external review

No unresolved critical findings.

Status: not fully verified.

### REQ-403 — 17. Stage plan and gates / Stage 11 — Hardening and external review

High findings either resolved or explicitly block release.

Status: not fully verified.

### REQ-404 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

Signed installers/launchers.

Status: not fully verified.

### REQ-405 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

Versioned SSD deployment package.

Status: not fully verified.

### REQ-406 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

Recovery environment.

Status: not fully verified.

### REQ-407 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

User guide.

Status: not fully verified.

### REQ-408 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

Administrator and support guide.

Status: not fully verified.

### REQ-409 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

License and attribution bundle.

Status: not fully verified.

### REQ-410 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

SBOM.

Status: not fully verified.

### REQ-411 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

Known limitations.

Status: not fully verified.

### REQ-412 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

Rollback package.

Status: not fully verified.

### REQ-413 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

Full release checklist passes on every claimed platform.

Status: not fully verified.

### REQ-414 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

Backup and restore verified from release artifacts.

Status: not fully verified.

### REQ-415 — 17. Stage plan and gates / Stage 12 — Release candidate and production release

Product claims reviewed against evidence.

Status: not fully verified.

### REQ-416 — 18. Session execution loop

Read project instructions and persistent control documents completely.

Status: not fully verified.

### REQ-417 — 18. Session execution loop

Inspect repository and host state.

Status: not fully verified.

### REQ-418 — 18. Session execution loop

Verify the exact SSD target before any SSD write.

Status: not fully verified.

### REQ-419 — 18. Session execution loop

Summarize current verified state in no more than ten bullets.

Status: not fully verified.

### REQ-420 — 18. Session execution loop

Select the smallest valuable milestone from `NEXT_ACTIONS.md`.

Status: not fully verified.

### REQ-421 — 18. Session execution loop

State assumptions, risks, acceptance tests, and rollback plan.

Status: not fully verified.

### REQ-422 — 18. Session execution loop

Inspect relevant existing implementation before editing.

Status: not fully verified.

### REQ-423 — 18. Session execution loop

Implement the minimal coherent change.

Status: not fully verified.

### REQ-424 — 18. Session execution loop

Run formatting, static checks, focused tests, then broader relevant tests.

Status: not fully verified.

### REQ-425 — 18. Session execution loop

Test at least one failure path.

Status: not fully verified.

### REQ-426 — 18. Session execution loop

Review the diff for secrets, unsafe paths, licensing issues, and unintended changes.

Status: not fully verified.

### REQ-427 — 18. Session execution loop

If tests fail, diagnose from evidence; do not repeatedly apply speculative fixes.

Status: not fully verified.

### REQ-428 — 18. Session execution loop

After three materially different failed approaches to the same blocker, stop, document the blocker and evidence, preserve a clean state, and request direction if necessary.

Status: not fully verified.

### REQ-429 — 18. Session execution loop

Commit only a coherent passing change, unless preserving a clearly labeled diagnostic checkpoint.

Status: not fully verified.

### REQ-430 — 18. Session execution loop

Update traceability and project memory.

Status: not fully verified.

### REQ-431 — 18. Session execution loop

Report what is verified, what is not verified, and the next step.

Status: not fully verified.

### REQ-432 — 19. Failure handling and backtracking

Reproduce it with a minimal test.

Status: not fully verified.

### REQ-433 — 19. Failure handling and backtracking

Identify the first known bad change using version history and test evidence.

Status: not fully verified.

### REQ-434 — 19. Failure handling and backtracking

Preserve logs and a sanitized reproduction.

Status: not fully verified.

### REQ-435 — 19. Failure handling and backtracking

Prefer a focused corrective patch when the root cause is understood.

Status: not fully verified.

### REQ-436 — 19. Failure handling and backtracking

If risk is high or cause is unclear, restore the last known-good release or checkpoint without destroying unrelated work.

Status: not fully verified.

### REQ-437 — 19. Failure handling and backtracking

Re-run the full affected test set.

Status: not fully verified.

### REQ-438 — 19. Failure handling and backtracking

Add a regression test.

Status: not fully verified.

### REQ-439 — 19. Failure handling and backtracking

Record the incident, root cause, fix, and prevention.

Status: not fully verified.

### REQ-440 — 20. Decision rules

User safety and data preservation.

Status: not fully verified.

### REQ-441 — 20. Decision rules

Honest security and privacy claims.

Status: not fully verified.

### REQ-442 — 20. Decision rules

Correctness and recoverability.

Status: not fully verified.

### REQ-443 — 20. Decision rules

Simple user experience.

Status: not fully verified.

### REQ-444 — 20. Decision rules

Maintainability and portability.

Status: not fully verified.

### REQ-445 — 20. Decision rules

Performance.

Status: not fully verified.

### REQ-446 — 20. Decision rules

Feature breadth.

Status: not fully verified.

### REQ-447 — 20. Decision rules

Prefer open standards and replaceable adapters.

Status: not fully verified.

### REQ-448 — 20. Decision rules

Prefer fewer privileges.

Status: not fully verified.

### REQ-449 — 20. Decision rules

Prefer well-maintained, auditable dependencies.

Status: not fully verified.

### REQ-450 — 20. Decision rules

Prefer deterministic builds.

Status: not fully verified.

### REQ-451 — 20. Decision rules

Prefer local processing for sensitive data when hardware permits.

Status: not fully verified.

### REQ-452 — 20. Decision rules

Prefer explicit consent over invisible convenience.

Status: not fully verified.

### REQ-453 — 20. Decision rules

Prefer measured compatibility over theoretical compatibility.

Status: not fully verified.

### REQ-454 — 21. Definition of done

Requirements and non-goals are documented.

Status: not fully verified.

### REQ-455 — 21. Definition of done

Implementation is reviewed.

Status: not fully verified.

### REQ-456 — 21. Definition of done

Tests cover normal and failure paths.

Status: not fully verified.

### REQ-457 — 21. Definition of done

Security and privacy implications are recorded.

Status: not fully verified.

### REQ-458 — 21. Definition of done

Permissions and data flows are visible to the user.

Status: not fully verified.

### REQ-459 — 21. Definition of done

Documentation exists.

Status: not fully verified.

### REQ-460 — 21. Definition of done

Licensing is verified.

Status: not fully verified.

### REQ-461 — 21. Definition of done

It works from the intended SSD deployment on every platform claimed for that feature.

Status: not fully verified.

### REQ-462 — 21. Definition of done

Rollback or disable behavior is tested.

Status: not fully verified.

### REQ-463 — 21. Definition of done

Traceability is updated.

Status: not fully verified.

### REQ-464 — 21. Definition of done

Known limitations are stated plainly.

Status: not fully verified.

### REQ-465 — 22. Initial response required from the executing agent

Detected host OS and architecture.

Status: not fully verified.

### REQ-466 — 22. Initial response required from the executing agent

Current workspace and repository status.

Status: not fully verified.

### REQ-467 — 22. Initial response required from the executing agent

Whether exactly one mounted volume labeled `AI_CORE` was found, its absolute path, filesystem, capacity, free space, and whether it appears external/removable.

Status: not fully verified.

### REQ-468 — 22. Initial response required from the executing agent

A warning if existing files are present, without exposing private filenames unnecessarily.

Status: not fully verified.

### REQ-469 — 22. Initial response required from the executing agent

Available virtualization and GPU capabilities.

Status: not fully verified.

### REQ-470 — 22. Initial response required from the executing agent

Proposed primary-platform MVP architecture.

Status: not fully verified.

### REQ-471 — 22. Initial response required from the executing agent

The first five milestones.

Status: not fully verified.

### REQ-472 — 22. Initial response required from the executing agent

The exact read-only discovery commands/checks already performed.

Status: not fully verified.

### REQ-473 — 22. Initial response required from the executing agent

Any required user decision that materially changes architecture or could risk data.

Status: not fully verified.

### REQ-474 — 22. Initial response required from the executing agent

Confirmation that no destructive or external-volume write has occurred.

Status: not fully verified.
