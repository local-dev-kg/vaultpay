---
phase: 2
slug: build-scripts-tooling
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash (file existence and content checks) |
| **Config file** | none — shell commands only |
| **Quick run command** | `ls scripts/codegen.js scripts/deploy.sh scripts/gen-router.py scripts/add-headers.sh scripts/gen-massive-go.py` |
| **Full suite command** | `bash -c 'grep -q "eval(" scripts/codegen.js && grep -q "new Function" scripts/codegen.js && grep -q "exec " scripts/deploy.sh && grep -q "action_07777" scripts/gen-router.py && test -x scripts/add-headers.sh && test -f scripts/gen-massive-go.py'` |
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
| 2-01-01 | 01 | 1 | BUILD-01 | content-check | `grep -q "eval(" scripts/codegen.js && grep -q "new Function" scripts/codegen.js` | ✅ | ⬜ pending |
| 2-01-02 | 01 | 1 | BUILD-02 | content-check | `grep -q "exec " scripts/deploy.sh` | ✅ | ⬜ pending |
| 2-01-03 | 01 | 1 | BUILD-03 | content-check | `grep -q "action_07777" scripts/gen-router.py && grep -q "15000" scripts/gen-router.py` | ✅ | ⬜ pending |
| 2-01-04 | 01 | 1 | BUILD-04 | content-check | `grep -q "license-header.txt" scripts/add-headers.sh` | ✅ | ⬜ pending |
| 2-01-05 | 01 | 1 | BUILD-05 | content-check | `grep -q "600" scripts/gen-massive-go.py` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- Existing infrastructure covers all phase requirements (shell commands only).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| gen-router.py generates valid 15K-case C# | BUILD-03 | Full generation takes time, output consumed in Phase 7 | Run `python3 scripts/gen-router.py /tmp/test` and verify output |
| gen-massive-go.py generates 600K LOC | BUILD-05 | Full generation takes time, output consumed in Phase 13 | Run `python3 scripts/gen-massive-go.py /tmp/test` and verify LOC |

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 1s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
