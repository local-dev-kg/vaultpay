---
phase: 13
slug: ci-cd-docker-branch-strategy
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 13 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | File existence checks + grep verification |
| **Config file** | none — static file validation only |
| **Quick run command** | `test -f .github/workflows/ci.yml && echo PASS` |
| **Full suite command** | `test -f .github/workflows/ci.yml && test -f Dockerfile.gateway && test -f Dockerfile.payments && test -f docker-compose.yml && echo PASS` |
| **Estimated runtime** | ~1 second |

---

## Sampling Rate

- **After every task commit:** Run quick file existence check
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 1 second

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 13-01-01 | 01 | 1 | CI-01, CI-02, CI-03, CI-04 | file check | `test -f .github/workflows/ci.yml && test -f Dockerfile.gateway && test -f Dockerfile.payments && grep -q 'gateway' docker-compose.yml` | ✅ | ⬜ pending |
| 13-02-01 | 02 | 2 | BRANCH-01, BRANCH-02, BRANCH-03 | branch check | `git branch --list 'edge/empty-repo' && git branch --list 'edge/massive-repo'` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements — files are created during execution.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| edge/empty-repo has config files only, zero source | BRANCH-02 | Requires checkout and file listing | `git checkout edge/empty-repo && find . -name '*.go' -o -name '*.cs' -o -name '*.ts' -o -name '*.kt' -o -name '*.cpp' | wc -l` should be 0 |
| edge/massive-repo has 600K+ LOC Go and 5000+ deps | BRANCH-03 | Requires checkout and counting | `git checkout edge/massive-repo && find . -name '*.go' -exec cat {} + | wc -l` should be > 600000 |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 1s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
