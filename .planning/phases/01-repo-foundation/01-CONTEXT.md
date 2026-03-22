# Phase 1: Repo Foundation - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish the monorepo root with all configuration files, boundary definitions, npm workspace setup, the gitignored vulnerability map, and the Apache 2.0 license header source file.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- No existing codebase — this is the first phase

### Established Patterns
- No patterns yet — this phase establishes them

### Integration Points
- boundaries.yaml defines 5 service boundaries used by all subsequent phases
- scripts/license-header.txt provides the header content for EC-01 across all phases
- Root package.json establishes the npm workspace for the frontend phase

</code_context>

<specifics>
## Specific Ideas

- boundaries.yaml must define exactly 5 boundaries: gateway, payments, frontend, mobile, vaultcrypto
- VULNERABILITIES.md must be gitignored — no vulnerability markers in tracked code
- License header must be 1600+ characters of Apache 2.0 text
- .env.example at root for environment variable documentation

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>
