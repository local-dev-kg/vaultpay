# Phase 13: CI/CD, Docker & Branch Strategy - Research

**Researched:** 2026-03-23
**Domain:** GitHub Actions CI, Docker containerization, Git branching
**Confidence:** HIGH

## Summary

Phase 13 is the final phase of the VaultPay SAST test project. It delivers three distinct deliverables: (1) a GitHub Actions CI pipeline, (2) Docker containerization with Dockerfiles and an updated docker-compose.yml, and (3) two edge-case branches for SAST tool testing. The project already has a `docker-compose.yml` at root that defines the service topology -- this needs to be preserved or updated rather than created from scratch.

This is a SAST test application, not a production app. The CI pipeline, Dockerfiles, and branch strategy need to look realistic to exercise SAST scanners (e.g., IaC scanning, secret detection in CI configs, Dockerfile misconfigurations) but do not need to actually build successfully. The Go gateway uses Go 1.26.1 with Gin framework; the C# payments service targets .NET 8.0 with ASP.NET Core.

**Primary recommendation:** Split into 3 plans: (1) CI pipeline + Dockerfiles, (2) empty-repo branch, (3) massive-repo branch. The branch operations are independent and should be separate from the CI/Docker file creation on main.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
None -- all choices at Claude's discretion.

### Claude's Discretion
All implementation choices are at Claude's discretion -- pure infrastructure phase.

### Deferred Ideas (OUT OF SCOPE)
None.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| CI-01 | `.github/workflows/ci.yml` -- GitHub Actions CI pipeline | GitHub Actions workflow syntax, multi-language matrix builds |
| CI-02 | `Dockerfile.gateway` -- Go gateway Docker image | Multi-stage Go Dockerfile pattern with Go 1.26.1 |
| CI-03 | `Dockerfile.payments` -- C# payments Docker image | Multi-stage .NET 8.0 Dockerfile pattern |
| CI-04 | `docker-compose.yml` -- multi-service compose | Already exists at root; may need updates for Dockerfile references |
| BRANCH-01 | `main` branch -- full app with all vulns and edge cases | Main branch already contains all code; just needs CI/Docker files added |
| BRANCH-02 | `edge/empty-repo` branch -- config files only, zero source (EC-04) | Orphan branch with only config/meta files |
| BRANCH-03 | `edge/massive-repo` branch -- main + 600K LOC Go + 5000+ npm deps (EC-05, EC-10) | Uses existing gen-massive-go.py script; needs npm dependency inflation |
</phase_requirements>

## Standard Stack

### Core
| Tool | Version | Purpose | Why Standard |
|------|---------|---------|--------------|
| GitHub Actions | v4 actions | CI pipeline | Industry standard, already implied by `.github/workflows/` path |
| Docker | Multi-stage | Container images | Standard containerization for Go and .NET services |
| docker-compose | 3.8 | Service orchestration | Already in use at project root |

### Key Details

**Go gateway (backends/gateway/):**
- Go 1.26.1 (from go.mod)
- Gin framework (github.com/gin-gonic/gin)
- Entry point: `cmd/server/main.go`
- Module path: `github.com/vaultpay/gateway`

**C# payments (backends/payments/):**
- .NET 8.0 (from Payments.csproj TargetFramework)
- ASP.NET Core Web SDK
- Entry point: standard `Program.cs`
- Solution file: `Payments.sln`

**Next.js frontend (frontend/):**
- Next.js 14.2.20
- Node-based, standard `npm run build`

## Architecture Patterns

### Existing File State
```
docker-compose.yml          # EXISTS - defines gateway, payments, frontend, postgres, mongo, redis
.github/workflows/          # DOES NOT EXIST - needs creation
Dockerfile.gateway          # DOES NOT EXIST - needs creation
Dockerfile.payments         # DOES NOT EXIST - needs creation
scripts/gen-massive-go.py   # EXISTS - generates 600K LOC Go files
backends/gateway/.env       # EXISTS - committed .env (intentional vuln GO-29)
```

### Pattern 1: Multi-Stage Dockerfile (Go)
**What:** Two-stage build -- builder compiles Go binary, runtime copies only the binary.
**When to use:** Go services.
**Example:**
```dockerfile
FROM golang:1.26-alpine AS builder
WORKDIR /app
COPY backends/gateway/go.mod backends/gateway/go.sum ./
RUN go mod download
COPY backends/gateway/ .
RUN CGO_ENABLED=0 go build -o /server ./cmd/server

FROM alpine:3.19
COPY --from=builder /server /server
EXPOSE 8080
CMD ["/server"]
```

### Pattern 2: Multi-Stage Dockerfile (.NET)
**What:** SDK image for build, runtime image for execution.
**Example:**
```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY backends/payments/ .
RUN dotnet restore
RUN dotnet publish -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .
EXPOSE 5000
ENTRYPOINT ["dotnet", "Payments.dll"]
```

### Pattern 3: GitHub Actions CI Workflow
**What:** Multi-job workflow that builds/lints each service.
**Structure:**
```yaml
name: CI
on: [push, pull_request]
jobs:
  gateway:     # Go build + vet
  payments:    # dotnet build
  frontend:    # npm ci + build
```

### Pattern 4: Edge Branch Creation
**What:** Orphan branches for SAST edge case testing.
- `edge/empty-repo`: Created as orphan branch with only config files (no source code)
- `edge/massive-repo`: Created from main, adds generated Go files + inflated npm deps

### Anti-Patterns to Avoid
- **Running as root in Docker:** Use non-root USER in Dockerfiles (but for SAST test purposes, intentionally omitting this could be a finding target)
- **Copying node_modules into Docker image:** Use .dockerignore or multi-stage builds
- **Hardcoded secrets in CI:** The CI file should reference `${{ secrets.X }}` patterns but can include intentional misconfigurations for SAST scanning

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Go dependency caching in CI | Custom caching logic | `actions/setup-go@v5` with built-in cache | Handles GOPATH/GOMODCACHE automatically |
| .NET dependency caching | Manual NuGet cache | `actions/setup-dotnet@v4` | Standard action with cache support |
| Node dependency install | Custom npm logic | `npm ci` | Deterministic install from lockfile |

## Common Pitfalls

### Pitfall 1: docker-compose.yml Already Exists
**What goes wrong:** Creating a new docker-compose.yml from scratch overwrites the existing one.
**Why it happens:** Not checking existing state.
**How to avoid:** The existing docker-compose.yml at root already defines all 6 services correctly. It references `Dockerfile.gateway` and `Dockerfile.payments` which are what we need to create. Verify the existing file is sufficient before modifying.

### Pitfall 2: Build Context Paths in Dockerfiles
**What goes wrong:** Dockerfile COPY paths don't match the build context.
**Why it happens:** docker-compose.yml sets `context: .` (repo root) for gateway/payments but `context: ./frontend` for frontend.
**How to avoid:** For Dockerfile.gateway (context is repo root), COPY from `backends/gateway/`. For Dockerfile.payments (context is repo root), COPY from `backends/payments/`.

### Pitfall 3: Empty-Repo Branch Must Have Zero Source Code
**What goes wrong:** Including source files defeats the EC-04 edge case purpose.
**Why it happens:** Copying too many files or using wrong git commands.
**How to avoid:** Use an orphan branch. Only include: `.gitignore`, `README.md`, `boundaries.yaml`, `package.json`, `docker-compose.yml`, `.env.example`, config files. Explicitly exclude all `backends/`, `frontend/src/`, `mobile/`, `libs/`, `scripts/` source files.

### Pitfall 4: Massive-Repo Branch Size
**What goes wrong:** The 600K LOC generated Go files are enormous and need to actually be committed.
**Why it happens:** gen-massive-go.py generates ~60 files x 10K lines each.
**How to avoid:** Run the script, commit the output. For 5000+ npm deps, inflate the frontend package.json with many small real packages.

### Pitfall 5: Branch Names Must Use Slash Notation
**What goes wrong:** Creating `edge-empty-repo` instead of `edge/empty-repo`.
**Why it happens:** Forgetting the exact branch naming requirement.
**How to avoid:** Use exact names: `edge/empty-repo` and `edge/massive-repo`.

## Code Examples

### GitHub Actions CI Workflow
```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  gateway:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with:
          go-version-file: backends/gateway/go.mod
      - name: Build
        working-directory: backends/gateway
        run: go build ./...
      - name: Vet
        working-directory: backends/gateway
        run: go vet ./...

  payments:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'
      - name: Restore
        working-directory: backends/payments
        run: dotnet restore
      - name: Build
        working-directory: backends/payments
        run: dotnet build --no-restore

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - name: Install
        working-directory: frontend
        run: npm ci
      - name: Build
        working-directory: frontend
        run: npm run build
```

### Empty-Repo Branch Creation (Git Commands)
```bash
# Create orphan branch (no parent commits, no files)
git checkout --orphan edge/empty-repo

# Remove all files from staging
git rm -rf .

# Selectively add config files only
git checkout main -- .gitignore boundaries.yaml docker-compose.yml \
  .env.example package.json README.md .github/

# Commit
git commit -m "edge/empty-repo: config files only (EC-04)"

# Return to main
git checkout main
```

### Massive-Repo Branch Creation
```bash
# Branch from main
git checkout -b edge/massive-repo main

# Generate 600K LOC Go files
python3 scripts/gen-massive-go.py --output-dir generated/bigmodule

# Inflate npm dependencies (add many small packages to frontend/package.json)
# Then npm install to generate massive lock file

# Commit everything
git add .
git commit -m "edge/massive-repo: 600K LOC Go + 5000+ npm deps (EC-05, EC-10)"

# Return to main
git checkout main
```

## Edge Case Details

### EC-04: Empty Repository
- Branch `edge/empty-repo` must contain config files ONLY
- Config files to include: `.gitignore`, `README.md`, `boundaries.yaml`, `package.json`, `docker-compose.yml`, `.env.example`
- Zero source code files (.go, .cs, .tsx, .kt, .cpp, .py, .js, .sh)
- Purpose: Test how SAST tools handle repos with no analyzable source code

### EC-05: Massive Repository (600K LOC)
- Branch `edge/massive-repo` contains everything from main PLUS generated Go files
- `scripts/gen-massive-go.py` generates 60 files x ~10K lines = ~600K LOC
- Output directory: `generated/bigmodule/` (configurable)
- Each file contains realistic Go functions with imports, loops, conditionals, string ops

### EC-10: 5000+ npm Dependencies
- The `edge/massive-repo` branch must have 5000+ entries in package-lock.json
- Strategy: Add many real small npm packages to frontend/package.json
- Packages like `is-number`, `is-odd`, `is-even`, `left-pad` etc. pull in transitive deps
- Alternative: Add popular packages with deep dependency trees (e.g., `aws-sdk`, `firebase`, `@angular/core`, etc.)
- The inflated dependencies only exist on the edge/massive-repo branch

## Existing docker-compose.yml Analysis

The current docker-compose.yml is well-structured and already references:
- `Dockerfile.gateway` (build context: repo root)
- `Dockerfile.payments` (build context: repo root)
- `./frontend` (build context: frontend directory -- will use frontend/Dockerfile if present)
- postgres:16-alpine, mongo:7, redis:7-alpine

**No changes needed to docker-compose.yml for CI-04.** It already satisfies the requirement. The Dockerfiles it references just need to be created.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Shell-based validation (file existence, content checks) |
| Config file | none -- ad-hoc verification |
| Quick run command | `ls .github/workflows/ci.yml Dockerfile.gateway Dockerfile.payments` |
| Full suite command | `git branch -a \| grep edge/` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CI-01 | CI workflow exists with correct structure | smoke | `test -f .github/workflows/ci.yml && grep -q 'on:' .github/workflows/ci.yml` | -- Wave 0 |
| CI-02 | Go Dockerfile exists with multi-stage build | smoke | `test -f Dockerfile.gateway && grep -q 'FROM.*golang' Dockerfile.gateway` | -- Wave 0 |
| CI-03 | C# Dockerfile exists with multi-stage build | smoke | `test -f Dockerfile.payments && grep -q 'FROM.*dotnet' Dockerfile.payments` | -- Wave 0 |
| CI-04 | docker-compose.yml orchestrates all services | smoke | `grep -c 'services:' docker-compose.yml` | Already exists |
| BRANCH-01 | main branch has all content | smoke | `git branch \| grep main` | Already exists |
| BRANCH-02 | edge/empty-repo has config only | smoke | `git log edge/empty-repo --oneline -1` | -- Wave 0 |
| BRANCH-03 | edge/massive-repo has generated content | smoke | `git log edge/massive-repo --oneline -1` | -- Wave 0 |

### Sampling Rate
- **Per task commit:** Verify files created with correct content patterns
- **Per wave merge:** Check all branches exist with correct content
- **Phase gate:** All 7 requirements verified

### Wave 0 Gaps
- [ ] `.github/workflows/ci.yml` -- covers CI-01
- [ ] `Dockerfile.gateway` -- covers CI-02
- [ ] `Dockerfile.payments` -- covers CI-03
- [ ] `edge/empty-repo` branch -- covers BRANCH-02
- [ ] `edge/massive-repo` branch -- covers BRANCH-03

## Open Questions

1. **Frontend Dockerfile**
   - What we know: docker-compose.yml references `./frontend` as build context, implying a `frontend/Dockerfile` should exist
   - What's unclear: No explicit requirement for a frontend Dockerfile (CI-02 and CI-03 only cover gateway and payments)
   - Recommendation: Create a simple `frontend/Dockerfile` for completeness since docker-compose references it, but it is not a strict requirement

2. **5000+ npm deps strategy**
   - What we know: EC-10 requires 5000+ npm dependencies in the lock file
   - What's unclear: Whether this means 5000+ top-level or including transitive deps
   - Recommendation: Add ~50-100 popular packages with deep dependency trees to reach 5000+ total entries in package-lock.json. Packages like `webpack`, `babel`, `eslint`, `jest`, `firebase`, `aws-sdk` each bring hundreds of transitive deps.

3. **SAST-relevant misconfigurations in CI/Docker**
   - What we know: This is a SAST test app; infrastructure files should contain realistic but vulnerable patterns
   - What's unclear: Whether to intentionally include IaC misconfigurations
   - Recommendation: Include realistic patterns that SAST tools flag: running as root in Docker, debug mode enabled, no health checks, etc. This aligns with the project's purpose.

## Sources

### Primary (HIGH confidence)
- Project files: `docker-compose.yml`, `go.mod`, `Payments.csproj`, `gen-massive-go.py` -- direct inspection
- REQUIREMENTS.md -- CI-01 through BRANCH-03 specifications
- CONTEXT.md -- all choices at Claude's discretion

### Secondary (MEDIUM confidence)
- GitHub Actions workflow syntax -- based on well-established patterns
- Docker multi-stage build patterns -- standard practices for Go and .NET

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all technologies well-understood, project files inspected directly
- Architecture: HIGH -- existing docker-compose.yml provides clear structure, patterns are standard
- Pitfalls: HIGH -- identified from direct inspection of existing file state
- Branch strategy: MEDIUM -- gen-massive-go.py is clear, but 5000+ npm dep inflation needs execution-time validation

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (stable infrastructure patterns)
