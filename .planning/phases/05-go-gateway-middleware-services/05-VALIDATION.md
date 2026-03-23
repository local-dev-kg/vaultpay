---
phase: 5
slug: go-gateway-middleware-services
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | go build / go vet (compilation-based validation) |
| **Config file** | backends/gateway/go.mod |
| **Quick run command** | `cd backends/gateway && go build ./...` |
| **Full suite command** | `cd backends/gateway && go build ./... && go vet ./...` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd backends/gateway && go build ./...`
- **After every plan wave:** Run `cd backends/gateway && go build ./... && go vet ./...`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 05-01-01 | 01 | 1 | GO-13 | build | `go build ./internal/shared/` | ❌ W0 | ⬜ pending |
| 05-01-02 | 01 | 1 | GO-14 | build | `go build ./internal/middleware/` | ❌ W0 | ⬜ pending |
| 05-01-03 | 01 | 1 | GO-15 | build | `go build ./internal/middleware/` | ✅ | ⬜ pending |
| 05-01-04 | 01 | 1 | GO-16 | build | `go build ./internal/middleware/` | ❌ W0 | ⬜ pending |
| 05-01-05 | 01 | 1 | GO-17 | build | `go build ./internal/middleware/` | ❌ W0 | ⬜ pending |
| 05-02-01 | 02 | 1 | GO-18 | build | `go build ./internal/services/` | ❌ W0 | ⬜ pending |
| 05-02-02 | 02 | 1 | GO-19 | build | `go build ./internal/services/` | ❌ W0 | ⬜ pending |
| 05-02-03 | 02 | 1 | GO-20 | build | `go build ./internal/services/` | ❌ W0 | ⬜ pending |
| 05-02-04 | 02 | 1 | GO-21 | build | `go build ./internal/services/` | ❌ W0 | ⬜ pending |
| 05-02-05 | 02 | 1 | GO-22 | build | `go build ./internal/services/` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- Existing Go module and dependencies cover all phase requirements
- No new test framework needed — `go build ./...` is the validation gate

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| License header 1600+ chars | REPO-06 | Character count check | `head -c 1700 <file> \| wc -c` must be >= 1600 |
| SearchUsers callable from 25+ handlers | GO-13/EC-06 | Fan-in count | `grep -rl "shared.SearchUsers" backends/gateway/internal/handlers/ \| wc -l` >= 15 |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
