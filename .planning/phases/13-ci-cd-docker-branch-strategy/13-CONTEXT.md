# Phase 13: CI/CD, Docker & Branch Strategy - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers the CI/CD pipeline, Docker containerization, and branch strategy for the VaultPay SAST test application. It creates the GitHub Actions workflow, Dockerfiles for Go and C# services, docker-compose orchestration, and two edge-case branches (empty-repo, massive-repo).

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/gen-massive-go.py` — generates 600K LOC Go files for massive-repo branch
- `scripts/codegen.js` — eval-based code generation
- `scripts/deploy.sh` — exec-based deploy script
- `scripts/add-headers.sh` — license header injector

### Established Patterns
- Go gateway at `backends/gateway/`
- C# payments at `backends/payments/`
- Next.js frontend at `frontend/`
- Kotlin mobile at `mobile/`
- C++ library at `libs/vaultcrypto/`

### Integration Points
- Docker needs to containerize backends/gateway (Go) and backends/payments (C#)
- docker-compose orchestrates gateway, payments, frontend, postgres, mongo, redis
- CI pipeline builds/tests all services
- Branch strategy creates edge/empty-repo and edge/massive-repo from main

</code_context>

<specifics>
## Specific Ideas

No specific requirements — infrastructure phase

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>
