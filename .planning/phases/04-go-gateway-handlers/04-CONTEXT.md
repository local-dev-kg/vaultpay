# Phase 4: Go Gateway Handlers - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Create all 23 Go handler files in backends/gateway/internal/handlers/. Each implements specified vulnerability patterns. All 14 fan-out handlers call SearchUsers() with c.Query("q"). Every file starts with the 1600+ char Apache 2.0 license header. No vulnerability markers in code.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- scripts/license-header.txt — 11,842 char Apache 2.0 header
- scripts/add-headers.sh — idempotent header injector
- backends/gateway/internal/models/ — User, Session, Document structs
- backends/gateway/internal/db/ — postgres.go, mongo.go, queries.go
- backends/gateway/config/config.go — LoadConfig()

### Established Patterns
- Go module at github.com/vaultpay/gateway
- Gin framework for HTTP handling
- Package structure: internal/handlers/

### Integration Points
- All handlers import shared.SearchUsers() (created in Phase 5)
- Handlers use models from internal/models/
- Handlers use db functions from internal/db/
- main.go (Phase 3) will route to these handlers

</code_context>

<specifics>
## Specific Ideas

Core handlers (8 files):
- GO-04: auth.go — login, register, password reset, MFA (authn vulns)
- GO-05: users.go — CRUD, profile update (BOLA, privesc, mass-assignment)
- GO-06: admin.go — admin dashboard (BFLA, file-inclusion LFI)
- GO-07: files.go — KYC/avatar upload (command-injection, path-traversal, arbitrary-upload)
- GO-08: webhooks.go — webhook management (xml-injection, SSRF)
- GO-09: export.go — data export (unsafe-deserialization via gob)
- GO-10: settings.go — app settings (object-injection via reflection)
- GO-11: health.go — health + debug (missing-authn, debug-endpoints, info-disclosure)

Fan-out handlers (14 files, GO-12):
- search.go, reports.go, notifications.go, billing.go, cards.go, beneficiaries.go, kyc.go, compliance.go, referrals.go, promotions.go, logs.go, audit.go, support.go, analytics.go
- Each calls SearchUsers(c.Query("q")) — the shared SQL injection sink (EC-06)
- proxy.go also listed in GO-12

All files: No comments/markers indicating vulnerabilities are intentional (GO-04 criterion)

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>
