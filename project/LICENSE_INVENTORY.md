# License inventory

| Component | Source/version | License | Distribution status |
|---|---|---|---|
| AI_CORE original source/UI | This repository 0.1.7-dev | No public license assigned by owner | Private development only |
| Node.js | Host v26.7.0; nodejs.org | MIT plus third-party notices | External prerequisite, not bundled |
| Ollama | Host CLI 0.32.14; github.com/ollama/ollama | MIT plus dependencies/model licenses | External prerequisite, not bundled |
| Qwen3 models, including 4B Instruct 2507 | ollama.com/library/qwen3, upstream Qwen team | Apache-2.0 | Downloaded for local use; model digest and actual license captured separately |
| Qwen2.5 Coder 1.5B/7B and Qwen2.5 7B Instruct | Qwen official model cards; pinned Ollama manifests | Apache-2.0 | Downloaded locally, layer hashes and license text captured |
| FLUX.2 Klein 4B quantized | mflux-community/flux2-klein-4b-mflux-q4; pinned revision | Apache-2.0 | Local image generation verified; not a bundled portable release |
| MusicGen Small | facebook/musicgen-small; pinned revision | CC-BY-NC-4.0 | Local noncommercial music previews; restriction visible in app |
| ModelScope text-to-video 1.7B | damo-vilab/text-to-video-ms-1.7b; pinned revision | CC-BY-NC-4.0 | Local noncommercial video previews; restriction visible in app |
| Qwen3.5 4B Q4_K_M | Qwen/Qwen3.5-4B; pinned Ollama digest | Apache-2.0 | Local layers/license verified |
| Z-Image Turbo Q4 | mflux-community/z-image-turbo-mflux-q4; pinned revision | Apache-2.0 | Local generation verified |
| LTX 2B 0.9.8 distilled | Lightricks/LTX-Video; pinned revision | LTXV Open Weights 0.X | Installed and hash-verified; usage restrictions, local license copied to LICENSES; not an unrestricted Apache model |
| LTX MLX engine | baisampayans/ltx-mlx at 0d884df6c5f086915e4ffdab950d914757c306f2 | Apache-2.0 declared in pyproject | Local development source; full redistribution review pending |
| pypdf | 7.1.0 | BSD-3-Clause | Project-local parser; license copied to LICENSES |
| Python media dependencies | project/evidence/image-runtime-requirements.txt | Various upstream licenses | Private installed environment; full redistribution notices/SBOM pending |
| Apple AppKit/WebKit | Host system frameworks | Apple platform terms | Linked as system frameworks, not redistributed |
| Swift compiler | Host 6.3.3 | Apache-2.0 with runtime exceptions; toolchain notices | Build prerequisite |
| Python | Host 3.14.7 | PSF and included notices | Build prerequisite |
| Git | Host 2.55.0 | GPL-2.0 | Development tool, not bundled |
| UI font | System font stack | Host-provided | No font binaries bundled |
| UI icons | Unicode characters, original layout | No downloaded icon assets | No third-party icon package |

Before public distribution: choose source license, obtain complete notices for every bundled binary/dependency, verify commercial/redistribution rights and trademarks, produce SBOM. Model license text must travel with model distribution. No paid/proprietary application is bundled.
