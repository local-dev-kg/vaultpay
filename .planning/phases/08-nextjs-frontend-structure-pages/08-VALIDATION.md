---
phase: 08
slug: nextjs-frontend-structure-pages
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 08 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | File existence checks + grep pattern matching |
| **Config file** | none — no test framework needed for static file verification |
| **Quick run command** | `ls frontend/src/app/layout.tsx frontend/src/app/page.tsx frontend/package.json 2>/dev/null` |
| **Full suite command** | `bash -c 'for f in layout page; do test -f frontend/src/app/${f}.tsx && echo "✅ ${f}.tsx" || echo "❌ ${f}.tsx"; done && test -f frontend/package.json && echo "✅ package.json" || echo "❌ package.json" && test -f frontend/package-lock.json && echo "✅ package-lock.json" || echo "❌ package-lock.json" && test -f frontend/next.config.js && echo "✅ next.config.js" || echo "❌ next.config.js" && test -f frontend/tsconfig.json && echo "✅ tsconfig.json" || echo "❌ tsconfig.json"'` |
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
| 08-01-01 | 01 | 1 | FE-01 | file+grep | `test -f frontend/package.json && grep -q "@vaultpay/ui-kit" frontend/package.json` | ⬜ | ⬜ pending |
| 08-01-02 | 01 | 1 | FE-02,FE-03 | file+grep | `test -f frontend/next.config.js && grep -q "productionBrowserSourceMaps" frontend/next.config.js` | ⬜ | ⬜ pending |
| 08-02-01 | 02 | 2 | FE-04,FE-05,FE-06,FE-07 | file | `ls frontend/src/app/layout.tsx frontend/src/app/page.tsx frontend/src/app/dashboard/page.tsx frontend/src/app/admin/page.tsx 2>/dev/null` | ⬜ | ⬜ pending |
| 08-02-02 | 02 | 2 | FE-08 | file+grep | `test -f frontend/src/app/callback/page.tsx && grep -q "searchParams" frontend/src/app/callback/page.tsx` | ⬜ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

*Existing infrastructure covers all phase requirements — file existence and grep checks only.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| npm install succeeds | FE-01/EC-11 | Requires network + npm registry | Run `cd frontend && npm install` and verify package-lock.json generated |

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 1s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
