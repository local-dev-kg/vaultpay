---
phase: 11
slug: kotlin-mobile-features
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 11 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | file existence checks + grep pattern matching |
| **Config file** | none — SAST test codebase, no runtime tests |
| **Quick run command** | `find mobile/app/src/main/java/com/vaultpay/app -name "*.kt" \| wc -l` |
| **Full suite command** | `bash -c 'for d in auth data network crypto deeplink services ui util; do echo "== ${d} =="; ls mobile/app/src/main/java/com/vaultpay/app/${d}/*.kt 2>/dev/null \|\| echo "  (empty)"; done'` |
| **Estimated runtime** | ~1 second |

---

## Sampling Rate

- **After every task commit:** Run file existence check for created files
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 1 second

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | Status |
|---------|------|------|-------------|-----------|-------------------|--------|
| 11-01-01 | 01 | 1 | MOB-07..10 | grep | `grep -l 'BIOMETRIC_WEAK' mobile/.../auth/BiometricManager.kt` | ⬜ pending |
| 11-01-02 | 01 | 1 | MOB-11..16 | grep | `grep -l 'DES' mobile/.../crypto/CryptoHelper.kt` | ⬜ pending |
| 11-02-01 | 02 | 1 | MOB-17..19 | grep | `grep -l 'TLSv1' mobile/.../network/TlsConfig.kt` | ⬜ pending |
| 11-02-02 | 02 | 1 | MOB-20..28 | grep | `grep -l 'setJavaScriptEnabled' mobile/.../ui/WebViewActivity.kt` | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- Existing infrastructure covers all phase requirements — files are created during execution.

---

## Manual-Only Verifications

*All phase behaviors have automated verification via grep pattern matching.*

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 1s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
