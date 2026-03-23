# Phase 6: C# Payments Structure & Controllers - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers the C# payments service scaffolding (project files, Program.cs, configuration) and all 5 controller files with their specified vulnerability patterns per requirements CS-01 through CS-09.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase. Files must match the vulnerability patterns specified in REQUIREMENTS.md exactly, use the same license header style as other source files, and follow standard ASP.NET Core 8 conventions.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/license-header.txt` — Apache 2.0 license header text (1600+ chars, EC-01)
- `scripts/add-headers.sh` — header injection script for .cs files
- `boundaries.yaml` — defines payments service boundary

### Established Patterns
- All source files use /* */ block comment license header (1600+ chars, EC-01)
- No vulnerability markers or comments indicating intentional weakness
- Monorepo structure with backends/ directory for backend services

### Integration Points
- `backends/payments/` — new C# service directory
- `docker-compose.yml` — will eventually reference this service (Phase 13)
- `boundaries.yaml` — already defines payments boundary

</code_context>

<specifics>
## Specific Ideas

No specific requirements — infrastructure phase

</specifics>

<deferred>
## Deferred Ideas

None

</deferred>
