# VaultPay

## What This Is

VaultPay is a digital wallet and payment platform built as a 5-language polyglot monorepo. It is intentionally designed to exercise every scan type, vulnerability category, and structural edge case of the Keygraph SAST Engine. The app simulates a realistic fintech product with authentication, payment processing, KYC document handling, mobile payments, and an admin dashboard.

## Core Value

A realistic, fully-functional-looking payment platform that exercises every SAST scan category across all five tech stacks — with zero in-code indication that vulnerabilities are intentional.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Go Gateway backend (Gin) — auth, user management, file uploads, admin, proxy
- [ ] C# Payments backend (ASP.NET Core 8) — transactions, transfers, invoices, balance
- [ ] Next.js 14 frontend — web dashboard, admin panel, KYC upload
- [ ] Kotlin Android app — mobile wallet, QR payments, biometric auth
- [ ] C++ shared library (vaultcrypto) — crypto, XML/YAML parsing, regex validation
- [ ] All vulnerabilities embedded with no comments or markers indicating intent
- [ ] Private vulnerability map file (gitignored)
- [ ] Edge cases EC-01 through EC-15 implemented per spec
- [ ] Branch strategy: main, edge/empty-repo, edge/massive-repo
- [ ] All lockfile types present (npm, Go, NuGet, Gradle, Conan)

### Out of Scope

- Real authentication or real payment processing — this is a test app
- Production deployment infrastructure — focus is source code correctness
- Mobile app compilation/running — Kotlin source files only

## Context

- **Source:** VaultPay spec from Notion (VaultPay — Vulnerable Test App Master Plan)
- **Purpose:** SAST engine test fixture for Keygraph — exercises path explosion, fan-out, deep call graphs, mixed language support, and all vulnerability categories
- **Key constraint:** Vulnerabilities must appear as normal code — no `// vulnerable`, `// TODO fix`, or any marker that indicates intentional weakness
- **Vulnerability reference:** Maintained in a gitignored file at project root

## Constraints

- **No vuln markers**: All intentional vulnerabilities must look like real developer mistakes — no comments, no flags, no obvious naming
- **License headers**: Every `.go`, `.cs`, `.kt`, `.cpp`, `.tsx`, `.ts` file must start with a 1600+ char Apache 2.0 header (EC-01)
- **Five languages**: Go, C#, TypeScript/Next.js, Kotlin, C++ — all must be present
- **Lockfiles**: All five ecosystem lockfiles must exist (npm, go.mod/go.sum, packages.lock.json, gradle.lockfile, conan.lock)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| No vuln comments in source | Matches real-world SAST test requirements — scanner must find vulns without hints | — Pending |
| Separate gitignored vuln map | Keep vulnerability intent private; source looks like authentic bad code | — Pending |
| 3-branch strategy | EC-04 (empty repo) and EC-05/10 (massive) can't coexist with main | — Pending |
| Monorepo structure | Payment platform naturally justifies all 5 stacks | — Pending |

---
*Last updated: 2026-03-23 after initialization*
