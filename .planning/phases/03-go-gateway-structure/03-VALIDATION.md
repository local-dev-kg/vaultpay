---
phase: 3
slug: go-gateway-structure
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash (file existence and content checks) |
| **Config file** | none — shell commands only |
| **Quick run command** | `ls backends/gateway/go.mod backends/gateway/cmd/server/main.go backends/gateway/internal/db/postgres.go` |
| **Full suite command** | `bash -c 'test -d backends/gateway/cmd && test -d backends/gateway/internal/handlers && test -d backends/gateway/internal/middleware && test -d backends/gateway/internal/services && test -d backends/gateway/internal/db && test -d backends/gateway/internal/shared && test -d backends/gateway/config && test -f backends/gateway/go.mod && test -f backends/gateway/.env'` |
| **Estimated runtime** | ~1 second |

---

## Sampling Rate

- **After every task commit:** Run quick run command
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 1 second

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 3-01-01 | 01 | 1 | GO-01,GO-02,GO-03 | file-check | `test -f backends/gateway/go.mod && test -f backends/gateway/cmd/server/main.go && grep -q "DebugMode" backends/gateway/cmd/server/main.go` | ✅ | ⬜ pending |
| 3-01-02 | 01 | 1 | GO-23,GO-24,GO-25 | content-check | `grep -q "hardcoded" backends/gateway/internal/db/postgres.go 2>/dev/null; test -f backends/gateway/internal/db/mongo.go && test -f backends/gateway/internal/db/queries.go` | ✅ | ⬜ pending |
| 3-02-01 | 02 | 1 | GO-26,GO-27,GO-28,GO-29 | content-check | `test -f backends/gateway/internal/models/user.go && grep -q "AKIA" backends/gateway/config/config.go && test -f backends/gateway/.env` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- Existing infrastructure covers all phase requirements (shell commands only).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| go.sum cryptographic checksums valid | GO-02 | Requires go toolchain | Run `cd backends/gateway && go mod verify` |

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 1s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
