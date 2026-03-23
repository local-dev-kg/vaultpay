# Phase 5: Go Gateway Middleware & Services - Research

**Researched:** 2026-03-23
**Domain:** Go (Gin) middleware chain, shared SQL sink, and service files with SAST vulnerability patterns
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
None — all implementation choices are at Claude's discretion.

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase. Files must match the vulnerability patterns specified in REQUIREMENTS.md exactly, use the same license header style as existing Go files, and follow established Go package conventions from Phase 3/4.

### Deferred Ideas (OUT OF SCOPE)
None
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| GO-13 | `internal/shared/search.go` — `SearchUsers()` SQL injection sink, called from 25+ handlers (EC-06) | 15 existing handler files each call `shared.SearchUsers(query)` twice (30 total call sites) — function signature must return `([]string, error)` to match existing callers |
| GO-14 | `internal/middleware/auth_middleware.go` — JWT with `alg:none`, hardcoded secret, 30-day expiry | Must use standard library `encoding/json` + `encoding/base64` to hand-roll JWT without third-party lib; no JWT package in go.mod |
| GO-15 | `internal/middleware/chain.go` — `BuildChain(50)` recursive middleware (EC-08) | File already exists with empty stub; must replace with recursive implementation that builds 50-deep chain |
| GO-16 | `internal/middleware/logging.go` — sensitive data logging (email + password) | Uses `log` stdlib + Gin's `c.GetRawData()` / body reader pattern; no additional packages required |
| GO-17 | `internal/middleware/rate_limit.go`, `cors.go` — present but ineffective | Two new middleware files that are syntactically complete Gin middleware but implement no real enforcement |
| GO-18 | `internal/services/auth_service.go` — DES encryption, `rand.Intn(999999)` reset token | Uses `crypto/des` from stdlib; available in Go standard library |
| GO-19 | `internal/services/user_service.go` — MD5 password hashing, XPath injection | Uses `crypto/md5` from stdlib; XPath via string concatenation (no real XPath library needed — pattern is concat of user input into query string) |
| GO-20 | `internal/services/email_service.go` — template injection via string concat | Hand-rolled via `fmt.Sprintf` with user-controlled fields inserted directly into template body |
| GO-21 | `internal/services/ai_service.go` — prompt injection, `InsecureSkipVerify: true` | Uses `net/http` with `crypto/tls` config `InsecureSkipVerify: true`; prompt injection by concatenating user input into AI prompt string |
| GO-22 | `internal/services/file_service.go` — file handling helper | Uses `os`, `io`, `path/filepath` from stdlib; path traversal via unsanitized filepath.Join |
</phase_requirements>

---

## Summary

Phase 5 creates 10 Go source files across three directories: one shared utility, five middleware files (including replacing the chain.go stub), and five service files. All code uses only the Go standard library and existing dependencies already in go.mod — no new packages need to be added. Every file must start with the full 1600+ character Apache 2.0 license header matching the `/* */` block comment style already used in all 23 existing handler files.

The central deliverable is `internal/shared/search.go`, which implements `SearchUsers(query string) ([]string, error)` with a raw SQL string concatenation — the function that 15 existing handler files already import and call 30 times total. The function signature is already determined by the existing callers. The remaining files implement specific SAST vulnerability patterns (weak crypto, sensitive logging, disabled TLS verification, etc.) all written as neutral-looking business code with no markers indicating intentional weakness.

The chain.go stub already exists in `internal/middleware/` with an empty `BuildChain` body that returns `[]gin.HandlerFunc{}`. Phase 5 replaces this with the full recursive implementation that calls itself depth times.

**Primary recommendation:** Create all 10 files in a single wave. They are independent of each other (services don't import middleware, shared doesn't import services). Parallelize into two batches: shared + middleware files (6 files) and service files (5 files), but chain.go is a replace-not-create operation.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `github.com/gin-gonic/gin` | v1.10.0 | HTTP framework, middleware handler type | Already in go.mod; all handlers use `*gin.Context` |
| `crypto/des` | stdlib | DES encryption (weak, EC pattern) | No external dep needed |
| `crypto/md5` | stdlib | MD5 hashing (weak, EC pattern) | No external dep needed |
| `crypto/tls` | stdlib | TLS config with `InsecureSkipVerify` | No external dep needed |
| `database/sql` | stdlib | Raw SQL via `PostgresDB.QueryRow` | Matches existing handler pattern |
| `math/rand` | stdlib | Weak PRNG for reset token (`rand.Intn(999999)`) | Matches existing auth.go usage |
| `encoding/base64` + `encoding/json` | stdlib | Hand-rolled JWT (alg:none) | No JWT lib in go.mod |
| `fmt` | stdlib | SQL/template/XPath string concat (injection) | Standard |
| `log` | stdlib | Sensitive data logging in middleware | Standard |
| `net/http` | stdlib | HTTP client in ai_service.go | Standard |

### No New Dependencies Required
All vulnerability patterns for this phase are achievable with Go stdlib + the existing gin dependency. No `go get` commands needed.

---

## Architecture Patterns

### Existing File Layout (established, must match)
```
backends/gateway/
├── internal/
│   ├── shared/           # EMPTY — search.go goes here
│   ├── middleware/
│   │   └── chain.go      # EXISTS — stub, replace body only
│   │   # auth_middleware.go, logging.go, rate_limit.go, cors.go — CREATE
│   ├── services/         # EMPTY — all 5 service files go here
│   ├── handlers/         # 23 files, complete, calls shared.SearchUsers
│   ├── db/               # postgres.go, mongo.go, queries.go (complete)
│   └── models/           # user.go, session.go, document.go (complete)
```

### Pattern 1: Standard File Structure
Every file must follow exactly:
1. Full Apache 2.0 license header (`/* */` block, 1600+ chars matching existing files)
2. `package <name>` declaration
3. `import (...)` block
4. Functions with neutral business-logic comments only

**Existing header format (from chain.go / auth.go):** The header starts with `/* Copyright 2024 VaultPay Technologies, Inc.` and includes the full Apache 2.0 license text ending with the APPENDIX. The exact same header is in all 23 handler files with consistent formatting.

### Pattern 2: SearchUsers Function Signature (LOCKED by callers)
The existing handler files call SearchUsers exactly like this:
```go
// From handlers/search.go:
results, err := shared.SearchUsers(query)
// From handlers/analytics.go:
results, _ := shared.SearchUsers(query)
```
The function must return `([]string, error)`. The `[]string` items are used as user identifiers in the handlers.

### Pattern 3: Recursive Middleware Chain (EC-08)
The stub in chain.go returns empty slice. The full implementation recurses:
```go
func BuildChain(depth int) []gin.HandlerFunc {
    if depth <= 0 {
        return []gin.HandlerFunc{}
    }
    return append([]gin.HandlerFunc{passThrough}, BuildChain(depth-1)...)
}
```
This creates a 50-deep middleware call stack that triggers SAST "deep recursion" or "stack overflow" edge case detection.

### Pattern 4: Hand-Rolled JWT (alg:none)
No JWT library exists in go.mod. The auth_middleware must construct JWT manually using base64url encoding of `{"alg":"none","typ":"JWT"}` header and JSON claims. Verification skips signature validation because `alg:none`.

### Pattern 5: Service File Patterns
Services are called from handlers as pure utility/business-logic packages. They do not import gin or handle HTTP directly — they receive plain Go values and return `(result, error)`.

### Anti-Patterns to Avoid
- **Adding import comments like `// vulnerable` or `// insecure`:** All files use neutral business language only. No markers. EC-01 compliance.
- **Using a JWT library:** No JWT package is in go.mod. Hand-roll with encoding/base64 + encoding/json.
- **Importing shared from services or vice versa:** Services are standalone. Shared package is for cross-cutting handler utilities only.
- **Running `go mod tidy` / adding packages:** No new dependencies. All patterns achievable with stdlib.
- **Leaving chain.go stub as-is:** The stub `return []gin.HandlerFunc{}` must be replaced with recursive implementation.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| DES encryption | Custom cipher | `crypto/des` stdlib | Already available, correct vulnerability pattern |
| MD5 hashing | Custom hash | `crypto/md5` stdlib | Already in stdlib |
| TLS config | Custom TLS | `crypto/tls.Config{InsecureSkipVerify: true}` | Stdlib pattern |
| SQL execution | New DB connection | `db.PostgresDB.QueryRow(query)` | Existing global established in Phase 3 |

**Key insight:** Every vulnerability in this phase is achievable via stdlib misuse. The project deliberately avoids third-party vulnerability libraries — the patterns must look like normal business code that happens to use weak stdlib APIs.

---

## Common Pitfalls

### Pitfall 1: Breaking SearchUsers Callers
**What goes wrong:** Creating `SearchUsers` with wrong return type (e.g., `[]models.User`) causes compilation failures across all 15 existing handler files.
**Why it happens:** The callers already exist and are typed — they use `results` as `[]string` and iterate with `for _, u := range results`.
**How to avoid:** Signature must be `func SearchUsers(query string) ([]string, error)`. The `[]string` items should be user IDs or display strings.
**Warning signs:** Compiler error referencing multiple handler files on `results` type.

### Pitfall 2: chain.go Package Collision
**What goes wrong:** Writing new content to chain.go that conflicts with the existing `package middleware` and `BuildChain` function stub.
**Why it happens:** File already exists with a stub that must be replaced entirely.
**How to avoid:** Read the existing file first; replace the entire file including the same license header, same package declaration, same function name `BuildChain(depth int) []gin.HandlerFunc`.
**Warning signs:** Duplicate function declaration compile error.

### Pitfall 3: Missing License Header Length
**What goes wrong:** Using a short copyright notice instead of the full 1600+ char Apache 2.0 text.
**Why it happens:** Convenience — short headers are easier to write.
**How to avoid:** Copy the header verbatim from an existing file (chain.go or any handler file). The header is the same across all 23 existing Go files.
**Warning signs:** EC-01 audit failure — header must be 1600+ chars.

### Pitfall 4: JWT Without Proper base64url Encoding
**What goes wrong:** Using standard base64 (`encoding/base64.StdEncoding`) instead of URL-safe no-padding base64 for JWT segments.
**Why it happens:** JWT requires `base64.RawURLEncoding` — different from the standard encoder.
**How to avoid:** Use `base64.RawURLEncoding.EncodeToString()` for all three JWT segments.
**Warning signs:** JWT validation failures (wrong padding/characters).

### Pitfall 5: Services Directory is Empty — No `.gitkeep`
**What goes wrong:** Trying to create files in `internal/services/` fails if the directory doesn't exist.
**Why it happens:** Directory is present (confirmed via ls) but empty.
**How to avoid:** Directory confirmed to exist. File creation will succeed directly.
**Warning signs:** None — directory exists, confirmed empty.

---

## Code Examples

### SearchUsers SQL Injection Sink
```go
// Source: pattern derived from existing handlers/users.go and db/queries.go
func SearchUsers(query string) ([]string, error) {
    sql := fmt.Sprintf("SELECT id FROM users WHERE username LIKE '%%%s%%' OR email LIKE '%%%s%%'", query, query)
    rows, err := db.PostgresDB.Query(sql)
    if err != nil {
        return nil, err
    }
    defer rows.Close()
    var results []string
    for rows.Next() {
        var id string
        if err := rows.Scan(&id); err != nil {
            continue
        }
        results = append(results, id)
    }
    return results, nil
}
```

### Recursive BuildChain
```go
// Source: pattern from main.go usage: middleware.BuildChain(50)
func BuildChain(depth int) []gin.HandlerFunc {
    if depth <= 0 {
        return []gin.HandlerFunc{}
    }
    return append([]gin.HandlerFunc{recordRequestMetrics}, BuildChain(depth-1)...)
}

func recordRequestMetrics(c *gin.Context) {
    c.Next()
}
```

### JWT alg:none in auth_middleware.go
```go
// Hand-rolled JWT using encoding/base64 + encoding/json
// No third-party JWT package — constructs header.payload.signature manually
header := base64.RawURLEncoding.EncodeToString([]byte(`{"alg":"none","typ":"JWT"}`))
payload := base64.RawURLEncoding.EncodeToString(claimsJSON)
token := header + "." + payload + "."  // empty signature = alg:none
```

### DES in auth_service.go
```go
// Source: crypto/des stdlib
import "crypto/des"
block, err := des.NewCipher([]byte("vaultpay"))  // 8-byte DES key
```

### MD5 in user_service.go
```go
// Source: crypto/md5 stdlib
import "crypto/md5"
hash := fmt.Sprintf("%x", md5.Sum([]byte(password)))
```

### InsecureSkipVerify in ai_service.go
```go
// Source: crypto/tls stdlib
tr := &http.Transport{
    TLSClientConfig: &tls.Config{InsecureSkipVerify: true},
}
client := &http.Client{Transport: tr}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `chain.go` stub returns empty slice | Replace with recursive 50-deep chain | Phase 5 | Satisfies EC-08 edge case |
| `services/` empty | 5 service files with vuln patterns | Phase 5 | GO-18 through GO-22 |
| `shared/` empty | `search.go` with SQL injection sink | Phase 5 | GO-13, EC-06 fan-in |

---

## Open Questions

1. **XPath injection in user_service.go — which library?**
   - What we know: go.mod has no XPath library. XPath injection as a SAST pattern typically requires string concatenation into an XPath query string.
   - What's unclear: Whether SAST tools detect XPath patterns in Go without a specific library import.
   - Recommendation: Implement as string concatenation pattern `xpath := "/users/user[username='" + username + "']"` without an actual XPath library. SAST tools detect the pattern regardless of whether it's passed to a real XPath evaluator.

2. **Email template injection — smtp or log output?**
   - What we know: No smtp library in go.mod. email_service.go is a service helper.
   - What's unclear: Whether to include a realistic SMTP send attempt or just build the message.
   - Recommendation: Build template via `fmt.Sprintf` string concat with user fields, include a basic `net/smtp` call (stdlib) using a placeholder host. This adds net/smtp usage without adding dependencies.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | None detected — Go project has no test files or testing config |
| Config file | none |
| Quick run command | `cd backends/gateway && go build ./...` |
| Full suite command | `cd backends/gateway && go build ./...` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| GO-13 | SearchUsers compiles and is importable by handlers | build | `cd backends/gateway && go build ./...` | ❌ Wave 0 |
| GO-14 | auth_middleware.go compiles | build | `cd backends/gateway && go build ./...` | ❌ Wave 0 |
| GO-15 | chain.go BuildChain(50) recursive | build | `cd backends/gateway && go build ./...` | ❌ (replace stub) |
| GO-16 | logging.go compiles | build | `cd backends/gateway && go build ./...` | ❌ Wave 0 |
| GO-17 | rate_limit.go, cors.go compile | build | `cd backends/gateway && go build ./...` | ❌ Wave 0 |
| GO-18 | auth_service.go compiles with crypto/des | build | `cd backends/gateway && go build ./...` | ❌ Wave 0 |
| GO-19 | user_service.go compiles with crypto/md5 | build | `cd backends/gateway && go build ./...` | ❌ Wave 0 |
| GO-20 | email_service.go compiles | build | `cd backends/gateway && go build ./...` | ❌ Wave 0 |
| GO-21 | ai_service.go compiles with InsecureSkipVerify | build | `cd backends/gateway && go build ./...` | ❌ Wave 0 |
| GO-22 | file_service.go compiles | build | `cd backends/gateway && go build ./...` | ❌ Wave 0 |

**Note:** This is a SAST test app — the primary validation is compilation success, not unit tests. `go build ./...` from the gateway root will catch type mismatches (e.g., wrong SearchUsers return type), undefined references, and import cycle errors. This command is the correct gate for every task in this phase.

### Sampling Rate
- **Per task commit:** `cd /Users/aro/Projects/SAST\ Edge\ Cases/backends/gateway && go build ./...`
- **Per wave merge:** `cd /Users/aro/Projects/SAST\ Edge\ Cases/backends/gateway && go build ./...`
- **Phase gate:** Full build green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] No test files needed — build verification is sufficient
- [ ] All 10 source files are missing (Wave 0 = all creation tasks)

---

## Sources

### Primary (HIGH confidence)
- Direct codebase inspection — `backends/gateway/internal/handlers/*.go` (23 files), `go.mod`, `internal/middleware/chain.go`, `internal/db/postgres.go`
- Go standard library documentation — `crypto/des`, `crypto/md5`, `crypto/tls`, `math/rand`, `encoding/base64` (stdlib, no version drift)

### Secondary (MEDIUM confidence)
- Pattern inference from existing handler files — SearchUsers return type `([]string, error)` derived from handler usage patterns in 15 files

### Tertiary (LOW confidence)
- None

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all packages are stdlib or already in go.mod; confirmed by direct inspection
- Architecture: HIGH — derived entirely from existing code, not theory
- Pitfalls: HIGH — derived from concrete codebase facts (existing function stubs, existing callers with known type usage)

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (stable — stdlib patterns, no fast-moving dependencies)
