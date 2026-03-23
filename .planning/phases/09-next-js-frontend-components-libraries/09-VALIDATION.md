---
phase: 09
slug: next-js-frontend-components-libraries
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 09 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | file existence checks + grep pattern matching |
| **Config file** | none — SAST test codebase, no runtime tests |
| **Quick run command** | `ls frontend/src/components/*.tsx frontend/src/lib/*.ts 2>/dev/null \| wc -l` |
| **Full suite command** | `bash -c 'for f in UserCard SearchBar RichEditor ThemeProvider ExternalWidget MessageHandler ConfigMerge TransactionList; do test -f "frontend/src/components/${f}.tsx" && echo "✓ ${f}" || echo "✗ ${f}"; done; for f in auth api crypto utils; do test -f "frontend/src/lib/${f}.ts" && echo "✓ ${f}" || echo "✗ ${f}"; done'` |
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
| 09-01-01 | 01 | 1 | FE-09,FE-10,FE-11,FE-12,FE-13,FE-14,FE-15,FE-16 | grep | `grep -l 'dangerouslySetInnerHTML' frontend/src/components/UserCard.tsx` | ❌ W0 | ⬜ pending |
| 09-01-02 | 01 | 1 | FE-17,FE-18,FE-19,FE-20 | grep | `grep -l 'localStorage' frontend/src/lib/auth.ts` | ❌ W0 | ⬜ pending |
| 09-02-01 | 02 | 2 | FE-21 | grep | `grep -l 'role' frontend/src/middleware.ts` | ✅ | ⬜ pending |
| 09-02-02 | 02 | 2 | FE-22 | file | `test -d frontend/public/sourcemaps` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- Existing infrastructure covers all phase requirements — files are created during execution, verified by grep/existence checks.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| None | — | — | All phase behaviors have automated verification via grep pattern matching |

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
