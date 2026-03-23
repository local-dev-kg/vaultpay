# Phase 5: Go Gateway Middleware & Services - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers the Go gateway's shared SQL injection sink, middleware chain (auth, logging, rate limit, CORS), and all service files (auth, user, email, AI, file) — each implementing specified vulnerability patterns per requirements GO-13 through GO-22.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase. Files must match the vulnerability patterns specified in REQUIREMENTS.md exactly, use the same license header style as existing Go files, and follow established Go package conventions from Phase 3/4.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `backends/gateway/internal/db/` — postgres.go, mongo.go, queries.go already exist with DB connection patterns
- `backends/gateway/internal/models/` — user.go, session.go, document.go define data structures
- `backends/gateway/internal/middleware/chain.go` — already exists from Phase 3 (BuildChain(50) recursive middleware, EC-08)
- `config/config.go` — split AWS key pattern, os.Getenv references

### Established Patterns
- All .go files use /* */ block comment Apache 2.0 license header (1600+ chars, EC-01)
- Handlers use Gin context (`*gin.Context`), call `db.ExecuteRawQuery` for SQL operations
- No vulnerability markers or comments indicating intentional weakness
- Package naming follows Go conventions: `package handlers`, `package middleware`, etc.

### Integration Points
- `internal/shared/search.go` — SearchUsers() must be importable by all 25+ handlers that already call it
- `internal/middleware/` — auth_middleware.go, logging.go, rate_limit.go, cors.go integrate with Gin middleware chain
- `internal/services/` — service files called from handlers for business logic

</code_context>

<specifics>
## Specific Ideas

No specific requirements — infrastructure phase

</specifics>

<deferred>
## Deferred Ideas

None

</deferred>
