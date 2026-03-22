---
phase: 4
slug: go-gateway-handlers
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash (file existence and content checks) |
| **Config file** | none — shell commands only |
| **Quick run command** | `ls backends/gateway/internal/handlers/auth.go backends/gateway/internal/handlers/users.go backends/gateway/internal/handlers/search.go` |
| **Full suite command** | `bash -c 'find backends/gateway/internal/handlers -name "*.go" \| wc -l \| xargs test 23 -le && grep -rL "SearchUsers" backends/gateway/internal/handlers/{search,reports,notifications,billing,cards,beneficiaries,kyc,compliance,referrals,promotions,logs,audit,support,analytics,proxy}.go 2>/dev/null \| wc -l \| xargs test 0 -eq'` |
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
| 4-01-01 | 01 | 1 | GO-04,GO-05,GO-06,GO-07 | content-check | `test -f backends/gateway/internal/handlers/auth.go && test -f backends/gateway/internal/handlers/files.go` | ✅ | ⬜ pending |
| 4-01-02 | 01 | 1 | GO-08,GO-09,GO-10,GO-11 | content-check | `test -f backends/gateway/internal/handlers/webhooks.go && test -f backends/gateway/internal/handlers/health.go` | ✅ | ⬜ pending |
| 4-02-01 | 02 | 1 | GO-12 | content-check | `grep -l "SearchUsers" backends/gateway/internal/handlers/search.go backends/gateway/internal/handlers/billing.go` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- Existing infrastructure covers all phase requirements (shell commands only).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| No vuln markers in any handler | SC-4 | Requires human review of code intent | Spot-check 3 random handlers for comments like // vulnerable, // TODO fix |

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 1s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
