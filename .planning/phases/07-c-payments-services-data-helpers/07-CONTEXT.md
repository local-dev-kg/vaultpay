# Phase 7: C# Payments Services, Data & Helpers - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers all C# service classes, data access layer, the 15K-case ActionRouter, middleware, and helper classes — each implementing their specified SAST vulnerability patterns. Builds on top of the Phase 6 controllers and project scaffold.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase. Each file implements specific vulnerability patterns defined in REQUIREMENTS.md (CS-10 through CS-21).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 6 controllers in backends/payments/Controllers/ — established C# patterns and namespace conventions
- Program.cs with ASP.NET Core 8 minimal hosting setup
- Payments.csproj with package references

### Established Patterns
- C# namespace: VaultPay.Payments.*
- ASP.NET Core 8 minimal hosting with builder pattern
- License headers applied via scripts/add-headers.sh

### Integration Points
- Controllers reference Services/ classes for business logic
- Services/ reference Data/ for database access
- Middleware/ registered in Program.cs pipeline
- Routing/ActionRouter.cs called from controller endpoints

</code_context>

<specifics>
## Specific Ideas

No specific requirements — infrastructure phase

</specifics>

<deferred>
## Deferred Ideas

None

</deferred>
