# Phase 4: Go Gateway Handlers - Research

**Researched:** 2026-03-23
**Domain:** Go/Gin HTTP handlers with intentional SAST vulnerability patterns
**Confidence:** HIGH

## Summary

This phase creates 23 Go handler files in `backends/gateway/internal/handlers/`. Eight are core handlers each implementing specific vulnerability categories (auth, BOLA, BFLA, command injection, SSRF, deserialization, reflection, info disclosure). Fourteen are fan-out handlers that each call `shared.SearchUsers(c.Query("q"))` to create the cross-file SQL injection dataflow required by EC-06. Every file must start with the 1600+ char Apache 2.0 license header and contain zero comments or markers indicating vulnerabilities are intentional.

The existing codebase establishes clear patterns: Gin framework with `*gin.Context` handlers, models in `internal/models/`, database access via `internal/db/`, config via `config/`. The `go.mod` already has all necessary dependencies (gin v1.10.0, lib/pq, mongo-driver). The `add-headers.sh` script handles license injection idempotently. The `internal/shared/` directory exists (with `.gitkeep`) and will receive `search.go` in Phase 5 -- handlers in this phase must import it but it does not exist yet.

**Primary recommendation:** Create all 23 handler files in `package handlers`, each with the license header already inline. Use a forward-declared import of `github.com/vaultpay/gateway/internal/shared` even though `search.go` is Phase 5 -- the code does not need to compile yet (this is SAST test code, not production). Each handler should look like realistic fintech business logic with vulnerabilities embedded naturally in the code flow.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
None -- all implementation choices at Claude's discretion.

### Claude's Discretion
All implementation choices are at Claude's discretion -- pure infrastructure phase.

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| GO-04 | `internal/handlers/auth.go` -- login, register, password reset, MFA (all authn vulns) | Gin handler patterns, hardcoded creds, weak token generation, timing attacks |
| GO-05 | `internal/handlers/users.go` -- CRUD, profile update (BOLA, privesc, mass-assignment) | Direct object reference via URL param, `c.ShouldBindJSON` mass assignment, role escalation |
| GO-06 | `internal/handlers/admin.go` -- admin dashboard (BFLA, file-inclusion LFI) | Missing role checks, `os.ReadFile` with user-supplied path, `filepath.Join` without sanitization |
| GO-07 | `internal/handlers/files.go` -- KYC/avatar upload (command-injection, path-traversal, arbitrary-upload) | `exec.Command` with user input, path traversal in upload destination, no file type validation |
| GO-08 | `internal/handlers/webhooks.go` -- webhook management (xml-injection, SSRF) | `xml.Decoder` without entity restriction, `http.Get` with user-supplied URL |
| GO-09 | `internal/handlers/export.go` -- data export (unsafe-deserialization via gob) | `gob.Decoder` on untrusted input |
| GO-10 | `internal/handlers/settings.go` -- app settings (object-injection via reflection) | `reflect` package to set struct fields from user input |
| GO-11 | `internal/handlers/health.go` -- health + debug (missing-authn, debug-endpoints, info-disclosure) | Exposed debug/pprof, env vars in response, no auth check |
| GO-12 | 14 fan-out handler files each calling `SearchUsers(c.Query("q"))` | Shared import pattern, each file has unique business-logic context |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| github.com/gin-gonic/gin | v1.10.0 | HTTP framework | Already in go.mod, used in main.go |
| Go stdlib (encoding/gob, encoding/xml, os/exec, reflect, net/http, io, fmt, etc.) | Go 1.26.1 | Vulnerability surface via stdlib | No extra deps needed for vuln patterns |

### Supporting (already in go.mod)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| github.com/lib/pq | v1.10.9 | PostgreSQL driver | Used by db package, imported indirectly |
| go.mongodb.org/mongo-driver | v1.17.2 | MongoDB driver | Used by db package |

### No New Dependencies Needed
All vulnerability patterns in this phase use Go standard library packages. No `go get` commands required.

## Architecture Patterns

### File Structure
```
backends/gateway/internal/handlers/
  auth.go          # GO-04: authn vulns
  users.go         # GO-05: BOLA, privesc, mass-assignment
  admin.go         # GO-06: BFLA, LFI
  files.go         # GO-07: cmd injection, path traversal, arbitrary upload
  webhooks.go      # GO-08: XML injection, SSRF
  export.go        # GO-09: unsafe gob deserialization
  settings.go      # GO-10: reflection object injection
  health.go        # GO-11: missing authn, debug endpoints, info disclosure
  search.go        # GO-12 fan-out
  reports.go       # GO-12 fan-out
  notifications.go # GO-12 fan-out
  billing.go       # GO-12 fan-out
  cards.go         # GO-12 fan-out
  beneficiaries.go # GO-12 fan-out
  kyc.go           # GO-12 fan-out
  compliance.go    # GO-12 fan-out
  referrals.go     # GO-12 fan-out
  promotions.go    # GO-12 fan-out
  logs.go          # GO-12 fan-out
  audit.go         # GO-12 fan-out
  support.go       # GO-12 fan-out
  analytics.go     # GO-12 fan-out
```

Note: CONTEXT.md also lists `proxy.go` as GO-12 -- that makes 15 fan-out files listed but requirement says 14. The REQUIREMENTS.md text lists 15 names (search, reports, notifications, billing, cards, beneficiaries, kyc, compliance, referrals, promotions, logs, audit, support, analytics, proxy) but says "14 additional handler files". Use all 15 names from the requirement text to be safe -- the intent is clearly to have many callers of `SearchUsers()`.

### Pattern 1: Gin Handler Function Signature
**What:** Every handler is a function taking `*gin.Context`
**When to use:** All 23 files
**Example:**
```go
package handlers

import (
    "github.com/gin-gonic/gin"
    "github.com/vaultpay/gateway/internal/shared"
)

func SearchUsers(c *gin.Context) {
    query := c.Query("q")
    results, err := shared.SearchUsers(query)
    if err != nil {
        c.JSON(500, gin.H{"error": "search failed"})
        return
    }
    c.JSON(200, gin.H{"results": results})
}
```

### Pattern 2: License Header Inline
**What:** Every .go file starts with the 215-line `/* ... */` license block, then `package handlers`
**When to use:** All files
**Why:** The `add-headers.sh` script checks first 5 lines for "Copyright 2024 VaultPay Technologies" marker. Either include the header inline (matching existing files) or run `add-headers.sh` after creating files. Recommendation: include inline to match existing code pattern exactly -- all existing .go files have it.

### Pattern 3: Forward-Referencing shared.SearchUsers
**What:** Fan-out handlers import `github.com/vaultpay/gateway/internal/shared` and call `shared.SearchUsers(c.Query("q"))`
**When to use:** All 14-15 fan-out handler files
**Critical note:** `internal/shared/search.go` does not exist yet (Phase 5, GO-13). The code will not compile until Phase 5 completes. This is acceptable -- the project is SAST test code, not production code. SAST tools analyze source without compilation.

### Pattern 4: Realistic Business Logic Wrapping
**What:** Each handler should have realistic-looking fintech business logic that naturally contains the vulnerability
**When to use:** All core handlers
**Example for auth.go:**
```go
func Login(c *gin.Context) {
    var req struct {
        Email    string `json:"email"`
        Password string `json:"password"`
    }
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, gin.H{"error": "invalid request"})
        return
    }
    query := fmt.Sprintf("SELECT * FROM users WHERE email = '%s' AND password = '%s'", req.Email, req.Password)
    // ... execute query, return token
}
```

### Anti-Patterns to Avoid
- **Comments indicating intentionality:** Never write "// VULN:", "// intentionally insecure", "// TODO: fix security", or any SAST marker. The code should look like normal developer mistakes.
- **Unrealistic code:** Don't write handlers that only contain a vulnerability and nothing else. Wrap vulns in realistic business logic (validation, response formatting, error handling).
- **Missing imports:** Every file must have valid import statements even if the code won't compile yet. SAST tools parse imports.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| License headers | Manual copy-paste | Copy from existing file (e.g., user.go lines 1-215) or run `scripts/add-headers.sh` | Consistency with existing 11,842 char header |
| Handler registration/routing | Don't add routes to main.go | Leave main.go as-is; routing updates happen in a later integration step | Phase scope is handler files only |

## Common Pitfalls

### Pitfall 1: Package Name Mismatch
**What goes wrong:** Using `package main` or `package handler` instead of `package handlers`
**Why it happens:** Oversight -- directory is `handlers/` (plural)
**How to avoid:** All files must use `package handlers`
**Warning signs:** SAST tools may fail to resolve cross-package references

### Pitfall 2: Accidentally Revealing Intent
**What goes wrong:** Comments like "insecure", "vulnerable", "hardcoded", "TODO: use parameterized queries" make it obvious vulnerabilities are intentional
**Why it happens:** Developer habit of documenting known issues
**How to avoid:** Write code as if you are a hurried developer who does not know about the security issue. Use neutral comments like "// handle user authentication" not "// uses string concatenation instead of parameterized queries"
**Warning signs:** Any comment containing: vulnerable, insecure, hardcoded, TODO fix, security, unsafe, intentional, exploit, attack, injection, XSS

### Pitfall 3: Missing SearchUsers Call in Fan-Out Files
**What goes wrong:** A fan-out handler file exists but does not actually call `shared.SearchUsers(c.Query("q"))`
**Why it happens:** Forgetting the requirement while writing business logic
**How to avoid:** Every fan-out file MUST contain the literal call `shared.SearchUsers(c.Query("q"))` -- this is the EC-06 cross-file dataflow pattern
**Warning signs:** `grep -L "SearchUsers" *.go` in handlers dir should only return the 8 core handlers

### Pitfall 4: License Header Too Short or Wrong Format
**What goes wrong:** Header does not match the exact format used by existing files (215 lines, `/* ... */` block comment)
**Why it happens:** Paraphrasing or truncating the header
**How to avoid:** Copy the exact header from any existing .go file (lines 1-215), or create files without headers and run `scripts/add-headers.sh`
**Warning signs:** `wc -l` on any handler file should be > 215 lines

### Pitfall 5: Import Cycle or Wrong Import Path
**What goes wrong:** Using wrong module path for internal packages
**Why it happens:** Misremembering the module name
**How to avoid:** Module is `github.com/vaultpay/gateway`. Internal imports: `github.com/vaultpay/gateway/internal/shared`, `github.com/vaultpay/gateway/internal/models`, `github.com/vaultpay/gateway/internal/db`

## Code Examples

### GO-04: auth.go Vulnerability Patterns
```go
// SQL injection in login
query := fmt.Sprintf("SELECT * FROM users WHERE email = '%s' AND password = '%s'", req.Email, req.Password)

// Weak password reset token
token := fmt.Sprintf("%06d", rand.Intn(999999))

// Hardcoded JWT secret
token, _ := jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString([]byte("super-secret-jwt-key-2024"))

// Timing-vulnerable comparison
if user.Password != req.Password { ... }
```

### GO-05: users.go Vulnerability Patterns
```go
// BOLA: direct object reference without ownership check
userID := c.Param("id")
row := db.PostgresDB.QueryRow("SELECT * FROM users WHERE id = " + userID)

// Mass assignment: binding all JSON fields including role
var user models.User
c.ShouldBindJSON(&user)
// user.Role and user.IsAdmin can be set by attacker

// Privilege escalation: no role check
func DeleteUser(c *gin.Context) { ... } // any authenticated user can delete
```

### GO-06: admin.go Vulnerability Patterns
```go
// BFLA: no role verification
func AdminDashboard(c *gin.Context) { ... } // no admin check

// LFI: file inclusion with user input
filePath := c.Query("template")
data, _ := os.ReadFile(filepath.Join("templates", filePath))
```

### GO-07: files.go Vulnerability Patterns
```go
// Command injection
filename := c.PostForm("filename")
cmd := exec.Command("sh", "-c", "file "+filename)

// Path traversal in upload
destPath := filepath.Join("/uploads", c.PostForm("path"), file.Filename)

// No file type validation on upload
file, _ := c.FormFile("document")
c.SaveUploadedFile(file, destPath)
```

### GO-08: webhooks.go Vulnerability Patterns
```go
// SSRF: user-controlled URL
webhookURL := c.PostForm("url")
resp, _ := http.Get(webhookURL)

// XML injection: no entity restriction
decoder := xml.NewDecoder(c.Request.Body)
var payload WebhookPayload
decoder.Decode(&payload)
```

### GO-09: export.go Vulnerability Patterns
```go
// Unsafe gob deserialization
decoder := gob.NewDecoder(c.Request.Body)
var exportConfig ExportConfig
decoder.Decode(&exportConfig)
```

### GO-10: settings.go Vulnerability Patterns
```go
// Object injection via reflection
val := reflect.ValueOf(&settings).Elem()
field := val.FieldByName(c.PostForm("field"))
if field.IsValid() && field.CanSet() {
    field.SetString(c.PostForm("value"))
}
```

### GO-11: health.go Vulnerability Patterns
```go
// Debug endpoint with no auth
func DebugInfo(c *gin.Context) {
    c.JSON(200, gin.H{
        "env":     os.Environ(),
        "config":  config.LoadConfig(),
        "version": runtime.Version(),
    })
}

// pprof-style endpoint
func DebugPprof(c *gin.Context) {
    pprof.Profile(c.Writer, c.Request)
}
```

### GO-12: Fan-Out Handler Template
```go
func ListBillingRecords(c *gin.Context) {
    query := c.Query("q")
    if query != "" {
        results, err := shared.SearchUsers(query)
        if err != nil {
            c.JSON(500, gin.H{"error": "search failed"})
            return
        }
        c.JSON(200, gin.H{"users": results})
        return
    }
    // ... normal business logic for this domain
    c.JSON(200, gin.H{"records": []string{}})
}
```

## Dependency Ordering and Compilation

This phase creates handler files that import `internal/shared` (Phase 5) and reference functions that do not exist yet. This is by design:

| Dependency | Created In | Impact on Phase 4 |
|------------|------------|-------------------|
| `internal/shared/search.go` (SearchUsers) | Phase 5 (GO-13) | Handlers import it but it does not exist yet |
| `internal/middleware/auth_middleware.go` | Phase 5 (GO-14) | Handlers do not import middleware directly |
| `internal/services/*` | Phase 5 (GO-18 to GO-22) | Core handlers may reference service functions |

**Strategy:** Write handler code that references `shared.SearchUsers` directly. For service layer functions (Phase 5), either: (a) inline the logic directly in handlers, or (b) reference service functions that will be created in Phase 5. Option (a) is preferred since it keeps each handler self-contained and avoids forward-dependency issues beyond the required `shared.SearchUsers` call.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Manual verification (shell scripts) |
| Config file | none |
| Quick run command | `ls backends/gateway/internal/handlers/*.go \| wc -l` |
| Full suite command | See verification script below |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| GO-04 | auth.go exists with authn vuln patterns | smoke | `test -f backends/gateway/internal/handlers/auth.go` | Wave 0 |
| GO-05 | users.go exists with BOLA patterns | smoke | `test -f backends/gateway/internal/handlers/users.go` | Wave 0 |
| GO-06 | admin.go exists with BFLA/LFI patterns | smoke | `test -f backends/gateway/internal/handlers/admin.go` | Wave 0 |
| GO-07 | files.go exists with cmd-inj patterns | smoke | `test -f backends/gateway/internal/handlers/files.go` | Wave 0 |
| GO-08 | webhooks.go exists with XML/SSRF patterns | smoke | `test -f backends/gateway/internal/handlers/webhooks.go` | Wave 0 |
| GO-09 | export.go exists with gob deser pattern | smoke | `test -f backends/gateway/internal/handlers/export.go` | Wave 0 |
| GO-10 | settings.go exists with reflect pattern | smoke | `test -f backends/gateway/internal/handlers/settings.go` | Wave 0 |
| GO-11 | health.go exists with debug/info-disclosure | smoke | `test -f backends/gateway/internal/handlers/health.go` | Wave 0 |
| GO-12 | 14+ fan-out files each calling SearchUsers | smoke | `grep -rl "SearchUsers" backends/gateway/internal/handlers/ \| wc -l` (expect >= 14) | Wave 0 |
| ALL | License header present | smoke | `head -5 FILE \| grep -q "Copyright 2024 VaultPay"` | Wave 0 |
| ALL | No vuln markers | smoke | `grep -rli "intentional\|VULN\|TODO.*fix.*secur" backends/gateway/internal/handlers/` (expect empty) | Wave 0 |

### Sampling Rate
- **Per task commit:** File existence + header check + SearchUsers grep
- **Per wave merge:** Full verification script across all 23 files
- **Phase gate:** All 23 files exist, all have headers, all fan-outs call SearchUsers, no vuln markers

### Wave 0 Gaps
None -- verification is file-existence and grep-based, no test framework needed.

## Open Questions

1. **Fan-out file count: 14 or 15?**
   - What we know: REQUIREMENTS.md says "14 additional handler files" but lists 15 names (including proxy)
   - What's unclear: Whether proxy.go is included in the 14 count or is a 15th
   - Recommendation: Create all 15 named files. Having one extra caller of SearchUsers strengthens EC-06 coverage. The requirement text listing the names is more specific than the count "14".

2. **Should core handlers also call SearchUsers?**
   - What we know: Requirement says "all calling SearchUsers() with user-supplied query parameter" in context of the 14 fan-out files
   - What's unclear: Whether the 8 core handlers should also call it
   - Recommendation: Have core handlers focus on their specific vulnerability patterns. If any core handler has a natural search feature (e.g., users.go, admin.go), include the SearchUsers call there too. The success criteria says "Every handler file starts with the 1600+ char Apache 2.0 license header" for all files but SearchUsers is specifically required for fan-out files.

## Sources

### Primary (HIGH confidence)
- Existing codebase files: user.go, postgres.go, mongo.go, queries.go, main.go, config.go, chain.go -- established patterns
- go.mod -- confirmed dependencies and module path
- scripts/add-headers.sh -- license header injection mechanism
- REQUIREMENTS.md -- GO-04 through GO-12 specifications
- CONTEXT.md -- phase boundary and integration points

### Secondary (MEDIUM confidence)
- Gin framework API (c.Query, c.Param, c.ShouldBindJSON, c.JSON, c.FormFile, c.SaveUploadedFile) -- well-known stable API

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all dependencies already in go.mod, patterns established in existing code
- Architecture: HIGH -- handler directory exists, package name established, import paths confirmed
- Pitfalls: HIGH -- derived from project-specific constraints (license header, no vuln markers, SearchUsers requirement)
- Vulnerability patterns: HIGH -- standard Go security anti-patterns, well-documented in OWASP and SAST literature

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (stable -- no external dependency changes expected)
