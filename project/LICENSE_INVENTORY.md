# License inventory

| Component | Source/version | License | Distribution status |
|---|---|---|---|
| AI_CORE original source/UI | This repository 0.1.3-dev | No public license assigned by owner | Private development only |
| Node.js | Host v26.7.0; nodejs.org | MIT plus third-party notices | External prerequisite, not bundled |
| Ollama | Host CLI 0.32.14; github.com/ollama/ollama | MIT plus dependencies/model licenses | External prerequisite, not bundled |
| Qwen3 models, including 4B Instruct 2507 | ollama.com/library/qwen3, upstream Qwen team | Apache-2.0 | Downloaded for local use; model digest and actual license captured separately |
| Apple AppKit/WebKit | Host system frameworks | Apple platform terms | Linked as system frameworks, not redistributed |
| Swift compiler | Host 6.3.3 | Apache-2.0 with runtime exceptions; toolchain notices | Build prerequisite |
| Python | Host 3.14.7 | PSF and included notices | Build prerequisite |
| Git | Host 2.55.0 | GPL-2.0 | Development tool, not bundled |
| UI font | System font stack | Host-provided | No font binaries bundled |
| UI icons | Unicode characters, original layout | No downloaded icon assets | No third-party icon package |

Before public distribution: choose source license, obtain complete notices for every bundled binary/dependency, verify commercial/redistribution rights and trademarks, produce SBOM. Model license text must travel with model distribution. No paid/proprietary application is bundled.
