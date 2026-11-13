# Dependencies

No npm runtime or test packages. package.json uses Node built-ins only. Development host Node 26.7.0, npm 11.19.0, Swift 6.3.3, Python 3.14.7, Ollama 0.32.14. Builds use host Apple SDK.

The currently installed host runtime binaries are not pinned or redistributed. Portability remains experimental. Before release, pin build toolchains, record hashes, reproduce clean builds and collect notices/SBOM.

Model default must match packages/model-router/router.mjs. Model acquisition is a separate explicit operation; normal launch does not download code or models. Managed inference server binds 127.0.0.1:11439, uses a project-local HOME and model directory, disables cloud features, and exposes no model-install API in the command center.

Update policy: no automatic application/model update. Review source, license, hash, tests, and rollback before updating. Production update signing and rollback controller are unimplemented.

Default model: qwen3:4b-instruct-2507-q4_K_M; manifest SHA-256 0edcdef34593eac1aa2be9c7d06c432dcf81945adca5eca2f27662c18f168ba0. Full model/layer hashes are in project/evidence/instruct-model-integrity.json and its Apache license is in LICENSES/Qwen3-Instruct-Apache-2.0.txt. Older model files remain in runtime/models for rollback.
