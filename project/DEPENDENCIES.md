# Dependencies

No npm runtime or test packages. package.json uses Node built-ins only. Development host Node 26.7.0, npm 11.19.0, Swift 6.3.3, Python 3.14.7, Ollama 0.32.14. Builds use host Apple SDK.

The currently installed host runtime binaries are not pinned or redistributed. Portability remains experimental. Before release, pin build toolchains, record hashes, reproduce clean builds and collect notices/SBOM.

Model default must match packages/model-router/router.mjs. Model acquisition is a separate explicit operation; normal launch does not download code or models. Managed inference server binds 127.0.0.1:11439, uses a project-local HOME and model directory, disables cloud features, and exposes no model-install API in the command center.

Update policy: no automatic application/model update. Review source, license, hash, tests, and rollback before updating. Production update signing and rollback controller are unimplemented.

Default model: qwen3:4b-instruct-2507-q4_K_M; manifest SHA-256 0edcdef34593eac1aa2be9c7d06c432dcf81945adca5eca2f27662c18f168ba0. Full model/layer hashes are in project/evidence/instruct-model-integrity.json and its Apache license is in LICENSES/Qwen3-Instruct-Apache-2.0.txt. Older model files remain in runtime/models for rollback.

## Creative runtime under test
Isolated runtime/media-venv (Python 3.12.14) contains MFLUX 0.24.0, Diffusers 0.43.0, Accelerate 1.13.0, imageio-ffmpeg 0.6.0, SciPy 1.17.0, PyTorch and Transformers. Exact installed versions are captured in evidence/image-runtime-requirements.txt. No global Python packages or OS network settings changed. The downloaded host/runtime dependencies are not yet a signed portable distribution or complete license/SBOM bundle.
Pinned Hugging Face media revisions and license labels are in packages/media/models.json. Normal generation sets Hugging Face/Transformers offline mode and uses local safetensors files; no trust_remote_code or generated-code execution is enabled. Full third-party dependency audit remains pending.

November 17: pypdf 7.1.0 (BSD-3-Clause) installed in the existing isolated media environment. Current complete environment freeze: evidence/media-runtime-requirements.txt. LTX MLX source is pinned to 0d884df6c5f086915e4ffdab950d914757c306f2 from baisampayans/ltx-mlx; its pyproject declares Apache-2.0. scripts/install-ltx-engine.py verifies that revision and refuses tracked modifications. Staged text-encoder/transformer/VAE orchestration is project code; LTX generation remains under test.

November 18: LTX’s twelve weight/tokenizer/license files passed pinned hash verification. The project now streams T5 layers from safetensors and corrects T5 position buckets/tanh GELU against the installed Transformers reference. No new runtime dependency was installed. The pinned upstream engine remains unmodified; its redistribution review remains pending.
