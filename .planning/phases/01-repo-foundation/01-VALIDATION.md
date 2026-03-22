---
phase: 1
slug: repo-foundation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | bash (file existence and content checks) |
| **Config file** | none — shell commands only |
| **Quick run command** | `ls boundaries.yaml docker-compose.yml README.md .gitignore .env.example package.json` |
| **Full suite command** | `bash -c 'test -f boundaries.yaml && test -f package.json && test -f scripts/license-header.txt && grep -q VULNERABILITIES .gitignore && wc -c < scripts/license-header.txt | xargs test 1600 -le'` |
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
| 1-01-01 | 01 | 1 | REPO-01 | file-check | `test -f boundaries.yaml && test -f docker-compose.yml && test -f README.md && test -f .gitignore && test -f .env.example` | ✅ | ⬜ pending |
| 1-01-02 | 01 | 1 | REPO-02 | file-check | `test -f package.json && jq '.workspaces' package.json` | ✅ | ⬜ pending |
| 1-01-03 | 01 | 1 | REPO-03 | content-check | `grep -c 'gateway\|payments\|frontend\|mobile\|vaultcrypto' boundaries.yaml | xargs test 5 -le` | ✅ | ⬜ pending |
| 1-01-04 | 01 | 1 | REPO-04 | content-check | `test -f VULNERABILITIES.md && grep -q VULNERABILITIES .gitignore` | ✅ | ⬜ pending |
| 1-01-05 | 01 | 1 | REPO-05 | content-check | `test -f scripts/license-header.txt && test $(wc -c < scripts/license-header.txt) -ge 1600` | ✅ | ⬜ pending |
| 1-01-06 | 01 | 1 | REPO-06 | deferred | Deferred to later phases — header text created here, application in Phases 2-12 | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- Existing infrastructure covers all phase requirements (shell commands only).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| REPO-06 header application | REPO-06 | Headers applied in later phases | Verify after Phase 2+ that source files start with license header |

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 1s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
