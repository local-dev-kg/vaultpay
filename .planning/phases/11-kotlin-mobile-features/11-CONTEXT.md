# Phase 11: Kotlin Mobile Features - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Create all Kotlin feature module files across 8 package directories (auth, data, network, crypto, deeplink, services, ui, util). Each file implements specific SAST-detectable vulnerability patterns — insecure biometrics, plaintext storage, weak crypto, missing cert pinning, unvalidated deeplinks, exported services, WebView misconfigurations, credential logging, and hardcoded secrets.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase. Kotlin files should follow standard Android conventions and realistic fintech app patterns while embedding the specified vulnerability patterns naturally. All files need Apache 2.0 license headers.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 10 scaffolded mobile/app/src/main/java/com/vaultpay/app/ with 8 feature package dirs
- VaultPayApp.kt and MainActivity.kt establish the app entry point patterns
- scripts/add-headers.sh for license header injection on .kt files

### Established Patterns
- Apache 2.0 license headers on all source files (/* */ block comment style)
- Realistic fintech content with no vulnerability-indicating comments
- Package structure: com.vaultpay.app.{module}

### Integration Points
- Feature modules referenced by AndroidManifest.xml exported components
- Deep link handler called from MainActivity intent routing
- All feature classes under existing package directories

</code_context>

<specifics>
## Specific Ideas

No specific requirements — infrastructure phase

</specifics>

<deferred>
## Deferred Ideas

None

</deferred>
