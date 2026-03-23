---
phase: 6
slug: c-payments-structure-controllers
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 6 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | File existence + content checks (no SDK needed — SAST source-only app) |
| **Config file** | none |
| **Quick run command** | `ls backends/payments/Controllers/*.cs backends/payments/Program.cs` |
| **Full suite command** | `find backends/payments -name "*.cs" -o -name "*.csproj" -o -name "*.sln" \| sort` |
| **Estimated runtime** | ~1 second |

---

## Sampling Rate

- **After every task commit:** Run quick run command
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must show all expected files
- **Max feedback latency:** 1 second

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 06-01-01 | 01 | 1 | CS-01 | file check | `test -d backends/payments/Controllers` | ❌ W0 | ⬜ pending |
| 06-01-02 | 01 | 1 | CS-02 | file check | `test -f backends/payments/Payments.csproj` | ❌ W0 | ⬜ pending |
| 06-01-03 | 01 | 1 | CS-03 | grep | `grep "UseDeveloperExceptionPage" backends/payments/Program.cs` | ❌ W0 | ⬜ pending |
| 06-01-04 | 01 | 1 | CS-04 | grep | `grep "ConnectionString" backends/payments/appsettings.json` | ❌ W0 | ⬜ pending |
| 06-02-01 | 02 | 1 | CS-05 | file check | `test -f backends/payments/Controllers/PaymentsController.cs` | ❌ W0 | ⬜ pending |
| 06-02-02 | 02 | 1 | CS-06 | file check | `test -f backends/payments/Controllers/TransactionsController.cs` | ❌ W0 | ⬜ pending |
| 06-02-03 | 02 | 1 | CS-07 | file check | `test -f backends/payments/Controllers/InvoicesController.cs` | ❌ W0 | ⬜ pending |
| 06-02-04 | 02 | 1 | CS-08 | file check | `test -f backends/payments/Controllers/BalanceController.cs` | ❌ W0 | ⬜ pending |
| 06-02-05 | 02 | 1 | CS-09 | grep | `grep "\\[Authorize\\]" backends/payments/Controllers/AdminController.cs` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

*Existing infrastructure covers all phase requirements — no test framework needed for file/content checks.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| License header 1600+ chars on all .cs files | REPO-06 | Character count | `head -c 1700 <file> \| wc -c` must be >= 1600 |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 1s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
