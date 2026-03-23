---
phase: 12
slug: c-shared-library
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-23
---

# Phase 12 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | file existence checks + grep pattern matching |
| **Config file** | none — SAST test codebase, no runtime tests |
| **Quick run command** | `find libs/vaultcrypto -name "*.cpp" -o -name "*.h" \| wc -l` |
| **Full suite command** | `bash -c 'echo "=== Headers ==="; for f in crypto parser validator archiver http template; do test -f "libs/vaultcrypto/include/vaultcrypto/${f}.h" && echo "✓ ${f}.h" \|\| echo "✗ ${f}.h"; done; echo "=== Sources ==="; for f in crypto xml_parser yaml_parser validator archiver http_client template_engine command path_utils serializer eval; do test -f "libs/vaultcrypto/src/${f}.cpp" && echo "✓ ${f}.cpp" \|\| echo "✗ ${f}.cpp"; done'` |
| **Estimated runtime** | ~1 second |

---

## Sampling Rate

- **After every task commit:** Run file existence check
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 1 second

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | Status |
|---------|------|------|-------------|-----------|-------------------|--------|
| 12-01-01 | 01 | 1 | CPP-01,CPP-02 | file | `test -f libs/vaultcrypto/CMakeLists.txt` | ⬜ pending |
| 12-01-02 | 01 | 1 | CPP-03,CPP-04,CPP-05 | grep | `grep -l 'srand' libs/vaultcrypto/src/crypto.cpp` | ⬜ pending |
| 12-02-01 | 02 | 1 | CPP-06..CPP-12 | grep | `grep -l 'popen' libs/vaultcrypto/src/command.cpp` | ⬜ pending |
| 12-02-02 | 02 | 1 | CPP-13..CPP-15 | grep | `grep -l 'system' libs/vaultcrypto/src/eval.cpp` | ⬜ pending |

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
