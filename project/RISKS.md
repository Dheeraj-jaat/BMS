# Risk register

| Risk | Likelihood / impact | Mitigation / trigger | Owner / status |
|---|---|---|---|
| Existing SSD data overwritten | Low / critical | New destination only, inventory, collision refusal, dry run | Maintainer / guarded |
| Host reads unlocked data | Possible / high | Explicit threat boundary; do not claim hostile-host privacy | Security / inherent |
| Vault implementation flaw | Possible / critical | Established primitives, tamper tests, independent review before release | Security / open |
| Passphrase loss | Possible / critical | First-run warning, separate passphrase storage, backup; recovery-key design needed | Product / open |
| APFS fails portability goal | Certain / high | Mac-only preview; later non-destructive storage design | Platform / open |
| SSD removal corrupts state | Possible / high | Atomic writes, missing-root detection, real surprise-removal tests needed | Storage / partially tested |
| Model hallucination | High / medium-high | Source excerpts, provenance, evaluations, no automatic tool execution | AI / open |
| Local service reachable by another process | Possible / high | Loopback, per-launch secret, origin/host checks; hostile local process not excluded | Security / partial |
| Native wrapper cache / secret residues | Possible / high | Nonpersistent WKWebView; no full forensic-erasure claim | Platform / open |
| Unsigned release replaced | Possible / critical | No production distribution; production signatures/updater pending | Release / open |
| Model licensing/version drift | Possible / medium | Record full digest and license, integrity verification | AI / active |
| Missing runtime on another Mac | Certain / medium | State host prerequisites, clean-host test before portability claim | Platform / open |
