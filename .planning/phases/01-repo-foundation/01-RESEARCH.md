# Phase 1: Repo Foundation - Research

**Researched:** 2026-03-23
**Domain:** Monorepo scaffolding, npm workspaces, YAML configuration, Apache 2.0 licensing
**Confidence:** HIGH

## Summary

Phase 1 establishes the root of the VaultPay monorepo with configuration files, boundary definitions, npm workspace setup, a gitignored vulnerability map, and an Apache 2.0 license header source file. This is a pure infrastructure phase with no source code -- only config and metadata files.

The key technical considerations are: (1) npm workspaces require `private: true` in root package.json and a `workspaces` array listing subdirectories, (2) the license header must be 1600+ characters which exceeds the standard Apache 2.0 short boilerplate (~600 chars), so it needs to include substantial license text to serve as EC-01 edge case for SAST parsers, (3) boundaries.yaml is a project-specific schema (not an industry standard), and (4) VULNERABILITIES.md must exist but be gitignored so it never appears in tracked files.

**Primary recommendation:** Create all files directly with verified content. No libraries or build tools needed for this phase.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
None -- all choices at Claude's discretion for this infrastructure phase.

### Claude's Discretion
All implementation choices are at Claude's discretion -- pure infrastructure phase.

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| REPO-01 | Monorepo root with `boundaries.yaml`, `docker-compose.yml`, `README.md`, `.gitignore`, `.env.example` | Standard monorepo config files; docker-compose placeholder for 6 services defined later (Phase 13); .gitignore must cover Go, C#, TypeScript, Kotlin, C++, plus VULNERABILITIES.md |
| REPO-02 | Root `package.json` and `package-lock.json` (npm workspace) | npm workspaces pattern: `private: true`, `workspaces` array pointing to `frontend/` |
| REPO-03 | `boundaries.yaml` defining 5 service boundaries (gateway, payments, frontend, mobile, vaultcrypto) | Custom YAML schema; each boundary should have name, language, path at minimum |
| REPO-04 | `VULNERABILITIES.md` at root, added to `.gitignore` | File must exist locally but be in .gitignore; serves as private vulnerability map |
| REPO-05 | `scripts/license-header.txt` with 1600+ char Apache 2.0 text (EC-01) | Full Apache 2.0 license preamble + boilerplate totaling 1600+ chars; this is the EC-01 edge case for SAST comment-skipping |
| REPO-06 | All source files prefixed with 1600+ char Apache 2.0 license header (EC-01) | No source files exist yet in Phase 1; this requirement carries forward -- the header TEXT is created here, application happens in later phases via `scripts/add-headers.sh` (BUILD-04) |
</phase_requirements>

## Standard Stack

### Core
| Tool | Version | Purpose | Why Standard |
|------|---------|---------|--------------|
| npm | 10.x | Workspace management | Built-in monorepo support, no extra tooling needed |
| YAML | 1.2 | boundaries.yaml config | Human-readable structured data |

### Supporting
No additional libraries needed. This phase creates only static files.

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| npm workspaces | pnpm/yarn workspaces | npm is simpler, no extra install; project spec says npm |
| YAML for boundaries | JSON/TOML | YAML is more readable for service definitions; spec says YAML |

## Architecture Patterns

### Recommended Project Structure
```
/                           # Monorepo root
├── boundaries.yaml         # Service boundary definitions (REPO-03)
├── docker-compose.yml      # Multi-service compose placeholder (REPO-01)
├── README.md               # Project README (REPO-01)
├── .gitignore              # Polyglot gitignore + VULNERABILITIES.md (REPO-01)
├── .env.example            # Environment variable documentation (REPO-01)
├── package.json            # npm workspace root (REPO-02)
├── package-lock.json       # Lockfile (REPO-02)
├── VULNERABILITIES.md      # Private vuln map, gitignored (REPO-04)
└── scripts/
    └── license-header.txt  # 1600+ char Apache 2.0 header (REPO-05)
```

### Pattern 1: npm Workspace Root
**What:** Root package.json declares workspace members
**When to use:** Always for the monorepo root
**Example:**
```json
{
  "name": "vaultpay",
  "version": "1.0.0",
  "private": true,
  "workspaces": [
    "frontend"
  ],
  "description": "VaultPay Digital Wallet Platform"
}
```
Key points:
- `private: true` is REQUIRED -- npm workspaces only work with private root
- Only `frontend/` needs to be in workspaces (it is the only npm-based package)
- The Go, C#, Kotlin, and C++ projects are not npm packages and should NOT be listed

### Pattern 2: boundaries.yaml Schema
**What:** Custom configuration defining service boundaries for the monorepo
**When to use:** Referenced by tooling and documentation
**Example:**
```yaml
boundaries:
  - name: gateway
    language: go
    path: backends/gateway
    description: API gateway and authentication service
  - name: payments
    language: csharp
    path: backends/payments
    description: Payment processing service
  - name: frontend
    language: typescript
    path: frontend
    description: Next.js web application
  - name: mobile
    language: kotlin
    path: mobile
    description: Android mobile application
  - name: vaultcrypto
    language: cpp
    path: libs/vaultcrypto
    description: Shared cryptography library
```

### Pattern 3: Polyglot .gitignore
**What:** Combined gitignore covering Go, C#, TypeScript, Kotlin, C++ plus project-specific entries
**Critical entries:**
- `VULNERABILITIES.md` -- the private vulnerability map must NEVER be tracked
- Standard ignores for: `node_modules/`, `bin/`, `obj/`, `*.exe`, `build/`, `.gradle/`, `*.o`, `*.so`
- IDE ignores: `.idea/`, `.vscode/`, `*.swp`
- Environment: `.env`, `.env.local`

### Pattern 4: docker-compose.yml Placeholder
**What:** Skeleton docker-compose defining 6 services (gateway, payments, frontend, postgres, mongo, redis)
**Note:** Full Dockerfiles created in Phase 13 (CI-02, CI-03, CI-04). This phase creates the compose file structure referencing services that will be built later.

### Anti-Patterns to Avoid
- **Listing non-npm projects in workspaces:** Go, C#, Kotlin, C++ are not npm packages -- do not add them to the workspaces array
- **Tracking VULNERABILITIES.md:** Must be in .gitignore BEFORE any commit that includes it
- **Short license header:** The standard Apache 2.0 boilerplate is only ~600 chars. EC-01 requires 1600+ chars to stress-test SAST comment parsing. Must include substantial license text.
- **Vulnerability markers in README:** Do not mention "intentionally vulnerable" or similar in any tracked file

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| package-lock.json | Write it manually | `npm install` in root | Lock file format is complex and version-specific |
| .gitignore | Write from scratch | Combine known patterns for Go/C#/TS/Kotlin/C++ | Missing entries cause accidental commits |

**Key insight:** package-lock.json must be generated by npm, not hand-written. Run `npm install` after creating package.json.

## Common Pitfalls

### Pitfall 1: package-lock.json Format Mismatch
**What goes wrong:** Hand-writing or copying an outdated lockfile format causes npm to reject or rewrite it
**Why it happens:** Lockfile schema changes between npm major versions
**How to avoid:** Create package.json first, then run `npm install` to generate the lockfile
**Warning signs:** npm warnings about lockfile version

### Pitfall 2: VULNERABILITIES.md Accidentally Tracked
**What goes wrong:** If .gitignore is added after VULNERABILITIES.md is committed, git continues tracking it
**Why it happens:** .gitignore only affects untracked files
**How to avoid:** Ensure .gitignore with VULNERABILITIES.md entry exists BEFORE creating VULNERABILITIES.md, or add both in the same commit where VULNERABILITIES.md has not been staged
**Warning signs:** `git status` shows VULNERABILITIES.md as tracked

### Pitfall 3: License Header Too Short
**What goes wrong:** Standard Apache 2.0 boilerplate (~600 chars) doesn't meet the 1600+ char requirement
**Why it happens:** Confusing the short per-file boilerplate with the EC-01 requirement
**How to avoid:** Include the full Apache 2.0 license text (or a large portion) in license-header.txt, not just the standard short boilerplate
**Warning signs:** `wc -c scripts/license-header.txt` returns < 1600

### Pitfall 4: npm Workspaces Without private:true
**What goes wrong:** npm refuses to install workspace dependencies or behaves unpredictably
**Why it happens:** Workspace roots must be private packages
**How to avoid:** Always set `"private": true` in root package.json

## Code Examples

### Apache 2.0 License Header (1600+ chars)
The license-header.txt should contain the full Apache License 2.0 preamble and terms. The official text from https://www.apache.org/licenses/LICENSE-2.0.txt is approximately 11,000+ characters. For EC-01, include at minimum the copyright notice, the full license terms through Section 9, and the APPENDIX boilerplate. A good approach: include the complete Apache 2.0 license text with VaultPay copyright notice, which naturally exceeds 1600 chars.

Structure:
```
Copyright 2024 VaultPay Technologies, Inc.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
...
[Continue with full license terms to exceed 1600 chars]
```

### docker-compose.yml Skeleton
```yaml
version: "3.8"
services:
  gateway:
    build:
      context: .
      dockerfile: Dockerfile.gateway
    ports:
      - "8080:8080"
    depends_on:
      - postgres
      - mongo
      - redis
    env_file:
      - .env

  payments:
    build:
      context: .
      dockerfile: Dockerfile.payments
    ports:
      - "5000:5000"
    depends_on:
      - postgres
      - redis
    env_file:
      - .env

  frontend:
    build:
      context: ./frontend
    ports:
      - "3000:3000"
    env_file:
      - .env

  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: vaultpay
      POSTGRES_USER: vaultpay
      POSTGRES_PASSWORD: vaultpay_dev_password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
  mongo_data:
```

### .env.example
```bash
# VaultPay Environment Configuration

# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=vaultpay
POSTGRES_USER=vaultpay
POSTGRES_PASSWORD=

# MongoDB
MONGO_URI=mongodb://localhost:27017/vaultpay

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=
JWT_EXPIRY=30d

# AWS
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1
AWS_S3_BUCKET=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# SendGrid
SENDGRID_API_KEY=

# OpenAI
OPENAI_API_KEY=

# Application
NODE_ENV=development
GO_ENV=development
ASPNETCORE_ENVIRONMENT=Development
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Lerna for monorepos | npm workspaces (built-in) | npm 7+ (2021) | No extra dependency needed |
| docker-compose v2 file format | v3.8 with services syntax | 2019+ | Better defaults, simpler config |

## REPO-06 Forward Reference

REPO-06 requires all source files to have the license header prefix. Since no source files exist in Phase 1, this requirement is partially addressed here (creating the header text) and fully completed across Phases 2-12 as source files are created. Phase 2's BUILD-04 (`scripts/add-headers.sh`) provides the tooling to apply headers retroactively.

**Planner note:** REPO-06 should be tracked as "partially complete" after Phase 1 (header text exists) with full completion deferred to when source files are created and `add-headers.sh` runs.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Shell assertions (bash) |
| Config file | none -- Phase 1 has no test framework |
| Quick run command | Manual file existence and content checks |
| Full suite command | N/A |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| REPO-01 | Root config files exist | smoke | `test -f boundaries.yaml && test -f docker-compose.yml && test -f README.md && test -f .gitignore && test -f .env.example` | N/A -- inline check |
| REPO-02 | package.json + lockfile with workspace | smoke | `node -e "const p=require('./package.json'); assert(p.private===true); assert(p.workspaces)"` | N/A -- inline check |
| REPO-03 | boundaries.yaml has 5 boundaries | smoke | `grep -c 'name:' boundaries.yaml` should return 5 | N/A -- inline check |
| REPO-04 | VULNERABILITIES.md gitignored | smoke | `test -f VULNERABILITIES.md && grep -q 'VULNERABILITIES.md' .gitignore` | N/A -- inline check |
| REPO-05 | License header 1600+ chars | smoke | `test $(wc -c < scripts/license-header.txt) -ge 1600` | N/A -- inline check |
| REPO-06 | Source files have header | manual-only | No source files in Phase 1; verified in later phases | N/A |

### Sampling Rate
- **Per task commit:** Run relevant file-existence checks
- **Per wave merge:** All smoke checks above
- **Phase gate:** All REPO-01 through REPO-05 checks pass

### Wave 0 Gaps
None -- this phase requires no test framework. Validation is file-existence and content checks only.

## Open Questions

1. **boundaries.yaml exact schema**
   - What we know: Must define 5 boundaries with names gateway, payments, frontend, mobile, vaultcrypto
   - What is unclear: No industry-standard schema exists; this is project-specific
   - Recommendation: Keep it simple -- name, language, path, description fields. Can be extended later.

2. **REPO-06 completion tracking**
   - What we know: Header text created in Phase 1, applied to files in later phases
   - What is unclear: Whether planner should mark REPO-06 complete after Phase 1 or defer
   - Recommendation: Mark as "text created" in Phase 1; full completion tracked per-phase as files are created

## Sources

### Primary (HIGH confidence)
- [Apache License 2.0 full text](https://www.apache.org/licenses/LICENSE-2.0.txt) - License content and character count verification
- [npm workspaces documentation](https://docs.npmjs.com/cli/v7/using-npm/workspaces/) - Workspace configuration requirements
- [ASF Source Header Policy](https://www.apache.org/legal/src-headers.html) - Header application guidance

### Secondary (MEDIUM confidence)
- [Applying Apache License](https://www.apache.org/legal/apply-license.html) - Per-file boilerplate format

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - npm workspaces are well-documented and stable
- Architecture: HIGH - file creation with known formats, no ambiguity
- Pitfalls: HIGH - known issues with lockfiles, gitignore ordering, and header length

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (stable domain, no fast-moving dependencies)
