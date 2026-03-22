# Phase 2: Build Scripts & Tooling - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Create all build-time scripts: eval-based JS codegen, exec-based shell deploy, Python router generator (15K-case ActionRouter.cs), shell header injector, and Python massive Go file generator (600K LOC).

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- scripts/license-header.txt (created in Phase 1) — header content for add-headers.sh

### Established Patterns
- Monorepo root established in Phase 1

### Integration Points
- scripts/codegen.js must use eval() and new Function() for route generation (BUILD-01)
- scripts/deploy.sh must use exec and backtick substitution (BUILD-02)
- scripts/gen-router.py generates Routing/ActionRouter.cs for C# payments service (BUILD-03, CS-17)
- scripts/add-headers.sh uses scripts/license-header.txt from Phase 1 (BUILD-04)
- scripts/gen-massive-go.py generates files for edge/massive-repo branch (BUILD-05)

</code_context>

<specifics>
## Specific Ideas

- codegen.js: eval() and new Function() for dynamic route generation
- deploy.sh: exec and backtick command substitution
- gen-router.py: Must generate 15K-case switch statement, case action_07777 routes to SQL injection
- add-headers.sh: Injects license headers from scripts/license-header.txt into .go, .cs, .kt, .cpp, .tsx, .ts files
- gen-massive-go.py: Generates 600K LOC Go files for edge/massive-repo branch

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>
