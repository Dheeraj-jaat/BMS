# Architecture decisions

## ADR-001 — Mac-first native wrapper with replaceable local services
Context: M4 16 GB host; Metal inference is available in Ollama. VM support exists but guest GPU compute is unverified.
Options: full VM; host-native; hybrid native+optional VM.
Choice: provisional hybrid direction. First feasibility slice uses a Swift AppKit/WKWebView wrapper and a Node local service. No VM is shipped yet. Node built-ins avoid a large dependency surface. No final UI-framework commitment for other platforms.
Consequences: host Node/Ollama prerequisites, no hostile-host isolation, platform-specific wrapper. Process scope and network policy require further hardening.
Reversal: replace wrapper or inference adapter behind existing HTTP/service boundaries; export vault data only under user authorization.
Evidence: Apple Virtualization documentation; https://docs.ollama.com/gpu and https://docs.ollama.com/faq. Native Metal supported; Docker Desktop macOS inference GPU passthrough not supported by Ollama documentation.

## ADR-002 — Development vault
Choice: Node/OpenSSL AES-256-GCM, 96-bit fresh nonce, 128-bit tag, scrypt N=32768/r=8/p=1 with 128-bit salt and 256-bit key. Versioned envelope, fixed KDF parameters, authenticated constant format label. No custom cryptographic primitives.
Consequences: prototype format is not externally audited. Password-derived data key lacks separate wrapped DEK/recovery keys. Passphrase change/key rotation are deferred. JavaScript strings cannot guarantee erasure. This is explicitly below the final security mandate.
Reversal: implement reviewed envelope encryption and a tested versioned migration with pre-migration backups; never silently reinterpret version 1.

## ADR-003 — Preserve APFS SSD
Keep current filesystem and data untouched. Cross-platform media design remains open. ExFAT portability is not a reason to reformat existing data. A later migration requires a verified independent backup and explicit approval.

## ADR-004 — No false Offline claim
Label mode Local AI · network unrestricted. Disable cloud features in the managed runtime and omit cloud adapters. Enforced network isolation remains a separate gate. A cloud-disabled environment variable alone is not a network firewall.

## ADR-005 — Tiny-model rejection
Initial Qwen3 0.6B candidate returned 2 for a 2+2 prompt during live smoke testing. Retain the failure as evidence. Evaluate Qwen3 4B before choosing the development default. Model tags must be resolved to manifest digests; runtime and model provenance must be recorded.


## ADR-006 — Browser interface is the development default
Native cold startup and file dialogs remain inconsistent. Start AI_CORE.command now starts or reuses the loopback service and opens the browser interface, whose typing, local chat, import, backup and restore flows have been exercised. The native wrapper remains explicitly experimental. This browser host does not implement the separate isolated Browser workspace in the product brief.


## ADR-007 — Explicit non-thinking model for interactive chat
The pinned qwen3:4b digest maps to qwen3:4b-thinking-2507-q4_K_M, as confirmed by the official Ollama tag list. Ordinary five-bullet and seven-day-plan prompts exhausted 768 output tokens with no final answer; think:false plus /no_think still produced reasoning-like text and exhausted 1024 tokens. The Instruct-2507 variant is explicitly non-thinking according to the upstream model card. Verified development default: qwen3:4b-instruct-2507-q4_K_M, pinned to 0edcdef34593eac1aa2be9c7d06c432dcf81945adca5eca2f27662c18f168ba0. Keep the previous model files for rollback. Full layer hashing and synthetic arithmetic, capability, plan, and citation checks passed. An initial Instruct evaluation invented citations without sources; strengthened prompt rules and explicit assertions passed on rerun. Prompt rules are not a guarantee against hallucination. No cloud fallback is introduced. Output remains bounded and incomplete responses remain rejected.

Sources: https://ollama.com/library/qwen3/tags and https://huggingface.co/Qwen/Qwen3-4B-Instruct-2507 .

## ADR-008 — Validated study-plan structure
Repeated prompt-only changes did not fix negative or duplicate day labels. Explicit 1–14 day study/practice plan requests without source excerpts or a custom output format now use Ollama's JSON-schema format. Validate the exact array count, required bounded fields and completed response before returning text. Array order determines the app-rendered Day 1…N headings; redundant title ordinals are removed while topic text and exercises remain model-authored. Malformed responses fail without saving partial content. Other tasks remain ordinary chat with the exact selected model, existing cancellation, and no cloud fallback. The first structured response still included “Day -5” in a title; its synthetic raw response is retained as evidence explaining the normalization. This change guarantees only the validated output shape for eligible requests, not factual correctness or educational quality.

Source: [Ollama structured outputs](https://docs.ollama.com/capabilities/structured-outputs). Reversal: remove the narrow structured route without changing stored conversations or vault format.
