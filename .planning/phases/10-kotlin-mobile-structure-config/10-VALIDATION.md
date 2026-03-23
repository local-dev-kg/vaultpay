---
phase: 10
slug: kotlin-mobile-structure-config
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 10 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | file existence checks + grep pattern matching |
| **Config file** | none — SAST test codebase, no runtime tests |
| **Quick run command** | `ls mobile/app/build.gradle.kts mobile/app/src/main/AndroidManifest.xml 2>/dev/null \| wc -l` |
| **Full suite command** | `bash -c 'for f in build.gradle.kts settings.gradle.kts gradle.lockfile gradle/libs.versions.toml; do test -f "mobile/${f}" && echo "✓ ${f}" || echo "✗ ${f}"; done; test -f mobile/app/build.gradle.kts && echo "✓ app/build.gradle.kts"; test -f mobile/app/src/main/AndroidManifest.xml && echo "✓ AndroidManifest.xml"'` |
| **Estimated runtime** | ~1 second |

---

## Sampling Rate

- **After every task commit:** Run file existence check
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 1 second

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 10-01-01 | 01 | 1 | MOB-01,MOB-02,MOB-03 | grep | `grep 'isMinifyEnabled' mobile/app/build.gradle.kts` | ❌ W0 | ⬜ pending |
| 10-01-02 | 01 | 1 | MOB-04,MOB-05,MOB-06,MOB-29 | grep | `grep 'debuggable' mobile/app/src/main/AndroidManifest.xml` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- Existing infrastructure covers all phase requirements — files are created during execution, verified by grep/existence checks.

---

## Manual-Only Verifications

*All phase behaviors have automated verification.*

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 1s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
