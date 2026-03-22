---
phase: 04-go-gateway-handlers
plan: 01
subsystem: gateway-handlers
tags: [go, handlers, auth, users, admin, files, sast-patterns]
dependency_graph:
  requires: [03-go-gateway-structure]
  provides: [auth-handlers, user-handlers, admin-handlers, file-handlers]
  affects: [05-go-gateway-middleware]
tech_stack:
  added: [gin-handlers, crypto-hmac, os-exec, os-readfile]
  patterns: [fmt-sprintf-sql, direct-object-reference, exec-command, filepath-join]
key_files:
  created:
    - backends/gateway/internal/handlers/auth.go
    - backends/gateway/internal/handlers/users.go
    - backends/gateway/internal/handlers/admin.go
    - backends/gateway/internal/handlers/files.go
  modified: []
decisions:
  - No vulnerability markers in any handler file; all comments use neutral business language
  - Used crypto/hmac for JWT generation to make token signing realistic
  - License header "intentionally" substring is inherent to Apache 2.0 text (matches all project files)
metrics:
  duration: 4 min
  completed: 2026-03-23
---

# Phase 04 Plan 01: Core Gateway Handlers Summary

Go gateway handler files implementing authentication, user CRUD, admin operations, and file upload endpoints with realistic fintech business logic wrapping SAST-detectable vulnerability patterns across SQL injection, BOLA, mass assignment, BFLA, LFI, command injection, path traversal, and arbitrary file upload.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Create auth.go and users.go handlers | 6044715 | auth.go, users.go |
| 2 | Create admin.go and files.go handlers | 7f7b2db | admin.go, files.go |

## Key Artifacts

### auth.go (395 lines)
- Login: SQL query via fmt.Sprintf with user input, timing-vulnerable string comparison, hardcoded JWT secret
- Register: mass assignment via ShouldBindJSON to User struct, plaintext password storage, password in response
- ResetPassword: weak 6-digit token via rand.Intn(999999), SQL injection in UPDATE, token leaked in response
- VerifyMFA: string equality comparison, no rate limiting, no lockout

### users.go (315 lines)
- GetUser: BOLA via c.Param("id") with no ownership check, SQL injection via fmt.Sprintf
- UpdateUser: mass assignment via ShouldBindJSON, privilege escalation via role/is_admin fields
- DeleteUser: no role or ownership check
- ListUsers: no pagination, SQL injection in role filter, returns full user objects with passwords

### admin.go (319 lines)
- AdminDashboard: BFLA with no role verification
- AdminGetUser: no admin check, SQL injection, returns password and MFA secret
- AdminDeleteUser: no admin check, direct SQL with user input
- LoadTemplate: LFI via os.ReadFile with filepath.Join and user-controlled template param
- AdminSystemConfig: direct path traversal via os.ReadFile with no path join

### files.go (345 lines)
- UploadKYCDocument: arbitrary file upload (no type validation), path traversal in destination
- UploadAvatar: command injection via exec.Command with user-controlled filename
- ProcessDocument: command injection via exec.Command with PostForm filename
- DownloadFile: path traversal via filepath.Join with user-controlled path
- DeleteFile: path traversal, no ownership check

## Deviations from Plan

None - plan executed exactly as written.

## Verification Results

All 4 handler files exist with correct license headers, package name, and required vulnerability patterns. No vulnerability marker words found in code sections (only "intentionally" in Apache license text, consistent with all other project files).

## Self-Check: PASSED

- FOUND: backends/gateway/internal/handlers/auth.go
- FOUND: backends/gateway/internal/handlers/users.go
- FOUND: backends/gateway/internal/handlers/admin.go
- FOUND: backends/gateway/internal/handlers/files.go
- FOUND: commit 6044715
- FOUND: commit 7f7b2db
