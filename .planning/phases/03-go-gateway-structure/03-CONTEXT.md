# Phase 3: Go Gateway Structure - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Scaffold the Go gateway backend directory structure with module files, database connectors (Postgres hardcoded connection, MongoDB NoSQL injection, raw SQL builder), models, configuration (split AWS key, committed .env with fake secrets), and the Gin server main.go.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- scripts/license-header.txt — 11,842 char Apache 2.0 header for all .go files

### Established Patterns
- Monorepo root with boundaries.yaml established in Phase 1

### Integration Points
- backends/gateway/ is the Go service boundary defined in boundaries.yaml
- go.mod module path and dependencies affect all Go phases (4, 5)
- cmd/server/main.go calls BuildChain(50) from middleware (Phase 5)
- .env committed before .gitignore entry — contains fake AWS/OpenAI/Stripe/JWT/SendGrid keys (EC-43)
- config.go has split AWS key pattern: "AKIA" + "IOSFODNN7EXAMPLE"

</code_context>

<specifics>
## Specific Ideas

- GO-01: Directory structure — cmd/, internal/handlers/, internal/middleware/, internal/services/, internal/db/, internal/shared/, config/
- GO-02: go.mod and go.sum lockfiles
- GO-03: cmd/server/main.go — gin.SetMode(gin.DebugMode), BuildChain(50) middleware
- GO-23: internal/db/postgres.go — hardcoded connection string, no SSL
- GO-24: internal/db/mongo.go — NoSQL injection via BSON from user JSON
- GO-25: internal/db/queries.go — raw SQL query builder
- GO-26: internal/models/user.go, session.go, document.go
- GO-27: config/config.go — split AWS key, os.Getenv references
- GO-28: config/config.sample.yaml — placeholder secrets (false positive targets)
- GO-29: .env committed to git with fake AWS, OpenAI, Stripe, JWT, SendGrid keys

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>
