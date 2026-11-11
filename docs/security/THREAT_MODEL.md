# Development threat review

Assets: passphrases, unlocked profile, encrypted data, model inputs, session bearer, source integrity. Trust boundaries: WebView/local HTTP service; service/local model endpoint; encrypted file/host filesystem; external drive/host. Documents and model outputs are untrusted text.

Controls: loopback bind, random per-launch bearer token, exact Host validation, reject foreign Origin, no CORS allowance, CSP, bounded inputs, plain text DOM rendering, no generated-code execution, explicit file picker, AES-GCM authentication, scrypt password derivation, atomic replacement, no cloud fallback, cancel/lock epochs to reject late model answers, idle lock, no background automation.

Out of scope for this preview: malicious administrator, compromised host, side channels, forensic erasure, secure enclave, remote attestation, network kill switch, other local process using the unauthenticated Ollama endpoint. The application token protects the command-center API; it does not authenticate Ollama. A local attacker can interfere with model service availability or replace that endpoint. Production requires stronger runtime identity/lifecycle controls.

Vault limitations: password-derived encryption key rather than wrapped DEK; no recovery keys/rotation; fixed scrypt parameters need hardware review; JS strings persist until garbage collection; one profile; no formal cryptographic format audit. Backups expose size and modification timing. No guarantee that fsync protects against every physical drive failure.

No production-secure claim until external review and all release gates pass.
