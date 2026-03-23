---
phase: 07
slug: c-payments-services-data-helpers
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 07 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | File existence checks + grep pattern matching |
| **Config file** | none — no test framework needed for static file verification |
| **Quick run command** | `ls backends/payments/Services/*.cs backends/payments/Data/*.cs backends/payments/Routing/*.cs backends/payments/Middleware/*.cs backends/payments/Helpers/*.cs 2>/dev/null` |
| **Full suite command** | `bash -c 'for f in PaymentService TransferService InvoiceService CryptoService SerializationService; do test -f backends/payments/Services/${f}.cs && echo "✅ ${f}.cs" || echo "❌ ${f}.cs"; done && for f in AppDbContext RawQueries; do test -f backends/payments/Data/${f}.cs && echo "✅ ${f}.cs" || echo "❌ ${f}.cs"; done && test -f backends/payments/Routing/ActionRouter.cs && echo "✅ ActionRouter.cs" || echo "❌ ActionRouter.cs" && for f in ErrorHandlerMiddleware LoggingMiddleware; do test -f backends/payments/Middleware/${f}.cs && echo "✅ ${f}.cs" || echo "❌ ${f}.cs"; done && for f in XmlParser TokenGenerator; do test -f backends/payments/Helpers/${f}.cs && echo "✅ ${f}.cs" || echo "❌ ${f}.cs"; done'` |
| **Estimated runtime** | ~1 seconds |

---

## Sampling Rate

- **After every task commit:** Run quick file existence check
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 1 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 07-01-01 | 01 | 1 | CS-10 | file+grep | `test -f backends/payments/Services/PaymentService.cs` | ⬜ | ⬜ pending |
| 07-01-02 | 01 | 1 | CS-11 | file+grep | `grep -l "TOCTOU\|race" backends/payments/Services/TransferService.cs` | ⬜ | ⬜ pending |
| 07-01-03 | 01 | 1 | CS-12 | file+grep | `grep -l "Razor\|template" backends/payments/Services/InvoiceService.cs` | ⬜ | ⬜ pending |
| 07-01-04 | 01 | 1 | CS-13 | file+grep | `grep -l "DES\|MD5" backends/payments/Services/CryptoService.cs` | ⬜ | ⬜ pending |
| 07-01-05 | 01 | 1 | CS-14 | file+grep | `grep -l "BinaryFormatter" backends/payments/Services/SerializationService.cs` | ⬜ | ⬜ pending |
| 07-02-01 | 02 | 1 | CS-15 | file+grep | `grep -l "DbContext" backends/payments/Data/AppDbContext.cs` | ⬜ | ⬜ pending |
| 07-02-02 | 02 | 1 | CS-16 | file+grep | `grep -l "Dapper\|SqlConnection" backends/payments/Data/RawQueries.cs` | ⬜ | ⬜ pending |
| 07-03-01 | 03 | 2 | CS-17 | file+grep | `grep -c "case" backends/payments/Routing/ActionRouter.cs \| awk '{if ($1 > 14000) print "✅"; else print "❌"}'` | ⬜ | ⬜ pending |
| 07-04-01 | 04 | 1 | CS-18 | file+grep | `grep -l "UseDeveloperExceptionPage" backends/payments/Middleware/ErrorHandlerMiddleware.cs` | ⬜ | ⬜ pending |
| 07-04-02 | 04 | 1 | CS-19 | file+grep | `grep -l "CVV\|CardNumber" backends/payments/Middleware/LoggingMiddleware.cs` | ⬜ | ⬜ pending |
| 07-05-01 | 05 | 1 | CS-20 | file+grep | `grep -l "DtdProcessing.Parse" backends/payments/Helpers/XmlParser.cs` | ⬜ | ⬜ pending |
| 07-05-02 | 05 | 1 | CS-21 | file+grep | `grep -l "Random()\|Stripe" backends/payments/Helpers/TokenGenerator.cs` | ⬜ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

*Existing infrastructure covers all phase requirements — file existence and grep checks only.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| ActionRouter 15K cases | CS-17/EC-07 | File size verification | Verify ActionRouter.cs has 15000+ case statements and action_07777 routes to SQL injection |

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 1s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
