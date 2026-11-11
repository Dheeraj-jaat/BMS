# Compatibility

| Combination | Status | Evidence / gaps |
|---|---|---|
| macOS 26.5.1, M4 ARM64, 16 GB | Experimental | Node service tests; native build/UI/live-model verification recorded in TEST_MATRIX |
| Other Apple-silicon Macs | Unknown | Clean-host/prerequisite/signature checks pending |
| Intel macOS | Unknown | No build/runtime/performance tests |
| Windows x64/ARM64 | Unknown | No wrapper, packaging or storage tests |
| Linux x64/ARM64 | Unknown | No wrapper, packaging or storage tests |
| APFS external USB | Experimental | Target inventory verified; full disconnect/recovery matrix pending |
| ExFAT | Unknown | Atomic replacement/permissions/durability tests pending |

No platform has full product-level Verified status. Hardware virtualization availability does not establish functioning guest isolation. No installation-free compatibility claim.
