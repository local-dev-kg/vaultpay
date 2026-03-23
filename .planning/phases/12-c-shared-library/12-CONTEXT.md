# Phase 12: C++ Shared Library - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Create the vaultcrypto C++ shared library with CMake build system, Conan dependency files, 6 header files, 12 source files implementing SAST vulnerability patterns (weak crypto, XXE, unsafe YAML, catastrophic regex, zip slip, SSRF, template injection, command injection, path traversal, deserialization, eval injection), and test fixtures.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase. C++ files should follow standard library conventions while embedding the specified vulnerability patterns naturally. All files need Apache 2.0 license headers.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- scripts/add-headers.sh — license header injection for .cpp/.h files
- Existing monorepo structure with backends/, frontend/, mobile/ directories

### Established Patterns
- Apache 2.0 license headers on all source files
- Realistic fintech library content with no vulnerability-indicating comments
- Standard project directory naming conventions

### Integration Points
- shared/vaultcrypto/ directory at monorepo root
- CMakeLists.txt at shared/vaultcrypto/ root
- Headers in include/vaultcrypto/, sources in src/, tests in tests/

</code_context>

<specifics>
## Specific Ideas

No specific requirements — infrastructure phase

</specifics>

<deferred>
## Deferred Ideas

None

</deferred>
