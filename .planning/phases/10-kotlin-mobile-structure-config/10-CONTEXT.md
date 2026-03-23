# Phase 10: Kotlin Mobile Structure & Config - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Scaffold the Android/Kotlin mobile app directory with Gradle build files, AndroidManifest.xml with insecure settings (debuggable, allowBackup, exported components, deeplink scheme), XML configs (network security, backup rules), and app entry points (Application class, MainActivity). Each config implements specific SAST-detectable insecure patterns per the requirements map.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase. The Android app structure should follow standard Android project conventions while embedding the specified security misconfigurations naturally.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- scripts/add-headers.sh — license header injection for .kt files
- Existing monorepo structure with backends/ and frontend/ directories

### Established Patterns
- Apache 2.0 license headers on all source files
- Realistic fintech app content with no vulnerability-indicating comments
- Standard project directory naming conventions

### Integration Points
- mobile/ directory at monorepo root alongside backends/ and frontend/
- Gradle wrapper files at mobile/ root
- Package structure under app/src/main/java/com/vaultpay/app/

</code_context>

<specifics>
## Specific Ideas

No specific requirements — infrastructure phase

</specifics>

<deferred>
## Deferred Ideas

None

</deferred>
