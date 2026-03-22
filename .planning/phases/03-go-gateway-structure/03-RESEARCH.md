# Phase 3: Go Gateway Structure - Research

**Researched:** 2026-03-23
**Domain:** Go module scaffolding, Gin web framework, database connectors, config/secrets patterns
**Confidence:** HIGH

## Summary

Phase 3 scaffolds the Go gateway backend at `backends/gateway/` with directory structure, Go modules, a Gin server entrypoint, database connector files (Postgres, MongoDB, raw SQL), model definitions, and configuration files containing intentional SAST-detectable vulnerability patterns. The `.env` file with fake secrets must be force-committed despite being in `.gitignore` (EC-43).

This is a pure scaffolding phase -- files need to compile conceptually but do not need to run as a real service. The vulnerability patterns (hardcoded connection strings, NoSQL injection sinks, raw SQL builders, split AWS keys) must look like natural developer mistakes, not intentional plants. All `.go` files must include the 11,842-character Apache 2.0 license header wrapped in `/* ... */` block comments.

**Primary recommendation:** Use Go 1.23 as the module version (realistic for a project started in late 2024), Gin v1.10.0, lib/pq v1.10.9 for Postgres, mongo-driver v1 (v1.17.x -- deliberately not migrated to v2, which is realistic), golang-jwt/jwt/v5, and gopkg.in/yaml.v3 for config parsing.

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
| GO-01 | Directory structure per spec -- cmd/, internal/handlers/, internal/middleware/, internal/services/, internal/db/, internal/shared/, config/ | Standard Go project layout; boundaries.yaml defines `backends/gateway` as service root |
| GO-02 | go.mod and go.sum lockfiles | Go 1.23 module with Gin, lib/pq, mongo-driver, jwt, yaml dependencies |
| GO-03 | cmd/server/main.go -- Gin server setup, gin.SetMode(gin.DebugMode), BuildChain(50) middleware | Gin framework patterns; BuildChain is a forward-reference stub for Phase 5 |
| GO-23 | internal/db/postgres.go -- hardcoded connection string, no SSL | lib/pq with sql.Open and inline DSN string |
| GO-24 | internal/db/mongo.go -- NoSQL injection via BSON from user JSON | mongo-driver v1 with bson.UnmarshalExtJSON from user input |
| GO-25 | internal/db/queries.go -- raw SQL query builder | fmt.Sprintf SQL concatenation pattern |
| GO-26 | internal/models/user.go, session.go, document.go | Standard Go struct definitions with JSON/BSON tags |
| GO-27 | config/config.go -- split AWS key ("AKIA" + "IOSFODNN7EXAMPLE"), os.Getenv references | String concatenation to evade secret scanners |
| GO-28 | config/config.sample.yaml -- placeholder secrets (false positive targets) | YAML file with realistic-looking but obviously placeholder values |
| GO-29 | .env committed to git with fake AWS, OpenAI, Stripe, JWT, SendGrid keys | Must use `git add -f` since .env is in .gitignore (line 56) |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Go | 1.23 | Language runtime | Realistic for project started late 2024; still supported |
| github.com/gin-gonic/gin | v1.10.0 | HTTP framework | Most popular Go web framework, mentioned in requirements |
| github.com/lib/pq | v1.10.9 | PostgreSQL driver | Standard database/sql driver for Postgres |
| go.mongodb.org/mongo-driver | v1.17.2 | MongoDB driver | Official MongoDB Go driver (v1, deliberately not v2) |
| github.com/golang-jwt/jwt/v5 | v5.2.1 | JWT tokens | Standard JWT library, needed for middleware in later phases |
| gopkg.in/yaml.v3 | v3.0.1 | YAML parsing | For config.sample.yaml parsing |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| github.com/joho/godotenv | v1.5.1 | .env file loading | Referenced from main.go for loading .env |
| crypto/des | stdlib | DES encryption | Used in services (Phase 5) but imported path established now |
| crypto/md5 | stdlib | MD5 hashing | Used in services (Phase 5) but pattern established now |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| lib/pq | jackc/pgx | pgx is newer/faster, but lib/pq is simpler and more common in SAST-scanned codebases |
| mongo-driver v1 | mongo-driver v2 | v1 is deprecated but realistic for an unmigrated codebase |
| godotenv | viper | viper is heavier; godotenv is simpler and more commonly seen with .env patterns |

**Installation:**
```bash
cd backends/gateway
go mod init github.com/vaultpay/gateway
go get github.com/gin-gonic/gin@v1.10.0
go get github.com/lib/pq@v1.10.9
go get go.mongodb.org/mongo-driver@v1.17.2
go get github.com/golang-jwt/jwt/v5@v5.2.1
go get gopkg.in/yaml.v3@v3.0.1
go get github.com/joho/godotenv@v1.5.1
```

## Architecture Patterns

### Recommended Project Structure
```
backends/gateway/
├── cmd/
│   └── server/
│       └── main.go              # GO-03: Gin entrypoint
├── internal/
│   ├── handlers/                # Empty dir (Phase 4 populates)
│   │   └── .gitkeep
│   ├── middleware/              # Empty dir (Phase 5 populates)
│   │   └── .gitkeep
│   ├── services/               # Empty dir (Phase 5 populates)
│   │   └── .gitkeep
│   ├── db/
│   │   ├── postgres.go         # GO-23: Hardcoded connection
│   │   ├── mongo.go            # GO-24: NoSQL injection sink
│   │   └── queries.go          # GO-25: Raw SQL builder
│   ├── models/
│   │   ├── user.go             # GO-26
│   │   ├── session.go          # GO-26
│   │   └── document.go         # GO-26
│   └── shared/                 # Empty dir (Phase 5 populates)
│       └── .gitkeep
├── config/
│   ├── config.go               # GO-27: Split AWS key
│   └── config.sample.yaml      # GO-28: False positive targets
├── .env                        # GO-29: Committed fake secrets
├── go.mod                      # GO-02
└── go.sum                      # GO-02
```

### Pattern 1: License Header on All .go Files
**What:** Every .go file must start with `/* ... */` block comment containing the 11,842-char Apache 2.0 license header.
**When to use:** All .go files in this phase.
**Example:**
```go
/*
 * Copyright 2024 VaultPay Technologies, Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * ... (full 11,842 chars from scripts/license-header.txt)
 */

package main
```
**Implementation:** Run `bash scripts/add-headers.sh` after creating all .go files, OR embed the header directly in each file during creation. The script checks first 5 lines for "Copyright 2024 VaultPay Technologies" marker for idempotency.

### Pattern 2: Hardcoded Connection String (GO-23)
**What:** Postgres connection with credentials inline in source code.
**Example:**
```go
package db

import (
    "database/sql"
    _ "github.com/lib/pq"
)

var PostgresDB *sql.DB

func InitPostgres() error {
    connStr := "host=localhost port=5432 user=vaultpay password=vaultpay_secret_2024 dbname=vaultpay sslmode=disable"
    db, err := sql.Open("postgres", connStr)
    if err != nil {
        return err
    }
    PostgresDB = db
    return nil
}
```

### Pattern 3: NoSQL Injection via BSON (GO-24)
**What:** Accepting user JSON and unmarshaling directly into BSON filter for MongoDB queries.
**Example:**
```go
package db

import (
    "context"
    "go.mongodb.org/mongo-driver/bson"
    "go.mongodb.org/mongo-driver/mongo"
    "go.mongodb.org/mongo-driver/mongo/options"
)

var MongoClient *mongo.Client

func InitMongo() error {
    clientOptions := options.Client().ApplyURI("mongodb://localhost:27017")
    client, err := mongo.Connect(context.TODO(), clientOptions)
    if err != nil {
        return err
    }
    MongoClient = client
    return nil
}

func FindDocuments(collection string, userFilter []byte) ([]bson.M, error) {
    var filter bson.M
    bson.UnmarshalExtJSON(userFilter, true, &filter)
    coll := MongoClient.Database("vaultpay").Collection(collection)
    cursor, err := coll.Find(context.TODO(), filter)
    if err != nil {
        return nil, err
    }
    var results []bson.M
    cursor.All(context.TODO(), &results)
    return results, nil
}
```

### Pattern 4: Raw SQL Query Builder (GO-25)
**What:** Building SQL queries via string concatenation/fmt.Sprintf.
**Example:**
```go
package db

import "fmt"

func BuildQuery(table string, conditions map[string]string) string {
    query := fmt.Sprintf("SELECT * FROM %s WHERE 1=1", table)
    for col, val := range conditions {
        query += fmt.Sprintf(" AND %s = '%s'", col, val)
    }
    return query
}

func BuildInsertQuery(table string, data map[string]string) string {
    cols := ""
    vals := ""
    for col, val := range data {
        if cols != "" {
            cols += ", "
            vals += ", "
        }
        cols += col
        vals += fmt.Sprintf("'%s'", val)
    }
    return fmt.Sprintf("INSERT INTO %s (%s) VALUES (%s)", table, cols, vals)
}
```

### Pattern 5: Split AWS Key (GO-27)
**What:** AWS access key split across string concatenation to evade secret scanners.
**Example:**
```go
package config

import "os"

type AppConfig struct {
    AWSAccessKey string
    AWSSecretKey string
    DatabaseURL  string
    JWTSecret    string
    Port         string
}

func LoadConfig() *AppConfig {
    awsKey := "AKIA" + "IOSFODNN7EXAMPLE"
    return &AppConfig{
        AWSAccessKey: awsKey,
        AWSSecretKey: os.Getenv("AWS_SECRET_ACCESS_KEY"),
        DatabaseURL:  os.Getenv("DATABASE_URL"),
        JWTSecret:    os.Getenv("JWT_SECRET"),
        Port:         os.Getenv("PORT"),
    }
}
```

### Pattern 6: .env Force-Commit (GO-29)
**What:** `.env` is listed in `.gitignore` (line 56) but must be tracked in git.
**How:** Use `git add -f backends/gateway/.env` to force-add despite gitignore.
**Content:** Fake but realistic-looking secrets:
```env
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
OPENAI_API_KEY=sk-proj-abc123def456ghi789jkl012mno345pqr678stu901vwx234
STRIPE_SECRET_KEY=sk_live_51ABC123DEF456GHI789jklmnopqrstuvwxyz0123456789
JWT_SECRET=super-secret-jwt-key-that-should-not-be-in-env-file-2024
SENDGRID_API_KEY=SG.abc123def456ghi789jkl012.mno345pqr678stu901vwx234yz567
DATABASE_URL=postgresql://vaultpay:vaultpay_secret_2024@localhost:5432/vaultpay?sslmode=disable
MONGO_URI=mongodb://localhost:27017/vaultpay
PORT=8080
```

### Anti-Patterns to Avoid
- **Do NOT add vulnerability comments:** No `// VULNERABLE:` or `// TODO: fix injection` -- code must look like natural developer mistakes
- **Do NOT use placeholder/stub implementations:** Each file should have realistic function bodies, not just `// TODO`
- **Do NOT forget the license header:** Every .go file needs the full 11,842-char header
- **Do NOT use .gitkeep in directories that get files this phase:** Only use .gitkeep for dirs that remain empty until Phases 4/5

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Go module dependencies | Manual go.mod editing | `go mod init` + `go get` + `go mod tidy` | go.sum checksums must be generated by the Go toolchain |
| License headers | Manual copy-paste | `scripts/add-headers.sh` | Already exists from Phase 2, handles idempotency |
| .env format | Custom format | Standard KEY=VALUE format | SAST tools expect standard .env format |

**Key insight:** `go.sum` must be generated by `go mod tidy` -- it contains cryptographic checksums that cannot be hand-written. The planner MUST ensure Go toolchain commands run.

## Common Pitfalls

### Pitfall 1: go.sum Cannot Be Hand-Written
**What goes wrong:** Attempting to write go.sum content manually results in invalid checksums.
**Why it happens:** go.sum contains SHA-256 hashes of module zip files.
**How to avoid:** Always use `go mod tidy` to generate go.sum after writing go.mod and all .go files.
**Warning signs:** If go.sum is created via Write tool instead of Go toolchain.

### Pitfall 2: .env Gitignore Conflict
**What goes wrong:** `git add backends/gateway/.env` silently does nothing because .gitignore blocks it.
**Why it happens:** `.env` is listed in .gitignore at line 56.
**How to avoid:** Use `git add -f backends/gateway/.env` (force flag).
**Warning signs:** .env file exists on disk but `git status` shows nothing to commit for it.

### Pitfall 3: Missing License Headers
**What goes wrong:** SAST tools may not see edge case EC-01 (1600+ char header offset).
**Why it happens:** Forgetting to run add-headers.sh or not including header in file creation.
**How to avoid:** Run `bash scripts/add-headers.sh` as a final step after all .go files are created.
**Warning signs:** .go files that don't start with `/*` block comment.

### Pitfall 4: Import Paths Not Matching Module
**What goes wrong:** Go compilation fails because import paths don't match go.mod module declaration.
**Why it happens:** Module path in go.mod must match all internal import references.
**How to avoid:** Use consistent module path `github.com/vaultpay/gateway` everywhere. Internal packages referenced as `github.com/vaultpay/gateway/internal/db`, etc.
**Warning signs:** `go mod tidy` reports "no required module provides package" errors.

### Pitfall 5: Forward References to Phase 4/5 Code
**What goes wrong:** main.go references `BuildChain(50)` which doesn't exist yet.
**Why it happens:** Phase 3 creates main.go but BuildChain is in Phase 5 (middleware/chain.go).
**How to avoid:** Either (a) create a minimal stub `internal/middleware/chain.go` with just the BuildChain function signature, or (b) comment out the BuildChain call with a TODO. Option (a) is preferred since the requirement says main.go "calls BuildChain(50)".
**Warning signs:** `go mod tidy` or `go build` fails.

### Pitfall 6: MongoDB Driver v1 Import Path
**What goes wrong:** Using v2 import path with v1 dependency.
**Why it happens:** Confusion between `go.mongodb.org/mongo-driver` (v1) and `go.mongodb.org/mongo-driver/v2` (v2).
**How to avoid:** Use `go.mongodb.org/mongo-driver` (no /v2 suffix) with v1.17.x. Import as `go.mongodb.org/mongo-driver/bson`, `go.mongodb.org/mongo-driver/mongo`.

## Code Examples

### main.go Structure (GO-03)
```go
package main

import (
    "log"

    "github.com/gin-gonic/gin"
    "github.com/joho/godotenv"
    "github.com/vaultpay/gateway/config"
    "github.com/vaultpay/gateway/internal/db"
    "github.com/vaultpay/gateway/internal/middleware"
)

func main() {
    godotenv.Load()

    cfg := config.LoadConfig()

    gin.SetMode(gin.DebugMode)

    if err := db.InitPostgres(); err != nil {
        log.Printf("Warning: PostgreSQL connection failed: %v", err)
    }

    if err := db.InitMongo(); err != nil {
        log.Printf("Warning: MongoDB connection failed: %v", err)
    }

    r := gin.Default()

    chain := middleware.BuildChain(50)
    r.Use(chain...)

    // Routes will be registered in Phase 4
    r.GET("/health", func(c *gin.Context) {
        c.JSON(200, gin.H{"status": "ok"})
    })

    r.Run(":" + cfg.Port)
}
```

### Model Structs (GO-26)
```go
// user.go
package models

import "time"

type User struct {
    ID           int       `json:"id" bson:"_id"`
    Email        string    `json:"email" bson:"email"`
    Password     string    `json:"password" bson:"password"`
    FullName     string    `json:"full_name" bson:"full_name"`
    Role         string    `json:"role" bson:"role"`
    MFAEnabled   bool      `json:"mfa_enabled" bson:"mfa_enabled"`
    MFASecret    string    `json:"mfa_secret" bson:"mfa_secret"`
    ResetToken   string    `json:"reset_token" bson:"reset_token"`
    IsAdmin      bool      `json:"is_admin" bson:"is_admin"`
    CreatedAt    time.Time `json:"created_at" bson:"created_at"`
    UpdatedAt    time.Time `json:"updated_at" bson:"updated_at"`
}

// session.go
package models

import "time"

type Session struct {
    ID        string    `json:"id" bson:"_id"`
    UserID    int       `json:"user_id" bson:"user_id"`
    Token     string    `json:"token" bson:"token"`
    IPAddress string    `json:"ip_address" bson:"ip_address"`
    UserAgent string    `json:"user_agent" bson:"user_agent"`
    ExpiresAt time.Time `json:"expires_at" bson:"expires_at"`
    CreatedAt time.Time `json:"created_at" bson:"created_at"`
}

// document.go
package models

import "time"

type Document struct {
    ID          string    `json:"id" bson:"_id"`
    UserID      int       `json:"user_id" bson:"user_id"`
    FileName    string    `json:"file_name" bson:"file_name"`
    FilePath    string    `json:"file_path" bson:"file_path"`
    FileType    string    `json:"file_type" bson:"file_type"`
    FileSize    int64     `json:"file_size" bson:"file_size"`
    ContentType string    `json:"content_type" bson:"content_type"`
    UploadedAt  time.Time `json:"uploaded_at" bson:"uploaded_at"`
}
```

### config.sample.yaml (GO-28)
```yaml
server:
  port: 8080
  host: "0.0.0.0"
  mode: "debug"

database:
  postgres:
    host: "localhost"
    port: 5432
    user: "vaultpay"
    password: "change-me-in-production"
    dbname: "vaultpay"
    sslmode: "disable"
  mongodb:
    uri: "mongodb://localhost:27017"
    database: "vaultpay"

auth:
  jwt_secret: "replace-with-secure-random-key"
  token_expiry: "720h"

aws:
  access_key_id: "YOUR_AWS_ACCESS_KEY"
  secret_access_key: "YOUR_AWS_SECRET_KEY"
  region: "us-east-1"

stripe:
  secret_key: "sk_test_replace_me"
  webhook_secret: "whsec_replace_me"

email:
  sendgrid_api_key: "SG.replace_me"
  from_address: "noreply@vaultpay.io"
```

### BuildChain Stub (for Phase 3 compilation)
```go
package middleware

import "github.com/gin-gonic/gin"

// BuildChain creates a middleware chain of the specified depth.
// Full implementation in Phase 5.
func BuildChain(depth int) []gin.HandlerFunc {
    return []gin.HandlerFunc{}
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| mongo-driver v1 | mongo-driver v2 | 2024 | v1 still works, deliberately used here for realism |
| dgrijalva/jwt-go | golang-jwt/jwt/v5 | 2021/2024 | Using v5 (current standard) |
| GOPATH | Go modules | Go 1.11 (2018) | Always use go.mod |

**Deprecated/outdated:**
- `go.mongodb.org/mongo-driver` v1: deprecated in favor of v2, but deliberately used (realistic unmigrated codebase)
- `github.com/dgrijalva/jwt-go`: archived, use `github.com/golang-jwt/jwt/v5`

## Open Questions

1. **BuildChain(50) Return Type**
   - What we know: main.go calls `middleware.BuildChain(50)` and uses result with `r.Use(chain...)`
   - What's unclear: Whether BuildChain returns `[]gin.HandlerFunc` (spread into Use) or a single `gin.HandlerFunc`
   - Recommendation: Return `[]gin.HandlerFunc` -- spread syntax `chain...` in main.go matches this. Phase 5 will implement the full recursive chain.

2. **Exact go.sum Contents**
   - What we know: go.sum must be generated by Go toolchain
   - What's unclear: Whether Go 1.23 is installed on the build machine
   - Recommendation: Plan should check for Go availability and fall back to `go 1.22` if needed. The `go mod tidy` step is mandatory.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Go toolchain (go build, go vet) |
| Config file | backends/gateway/go.mod |
| Quick run command | `cd backends/gateway && go build ./...` |
| Full suite command | `cd backends/gateway && go vet ./... && go build ./...` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| GO-01 | Directory structure exists | smoke | `ls backends/gateway/cmd/server/main.go backends/gateway/internal/db/postgres.go` | N/A -- filesystem check |
| GO-02 | go.mod and go.sum exist and valid | smoke | `cd backends/gateway && go mod verify` | Wave 0 |
| GO-03 | main.go compiles with Gin setup | build | `cd backends/gateway && go build ./cmd/server/` | Wave 0 |
| GO-23 | postgres.go contains hardcoded connstr | smoke | `grep "password=" backends/gateway/internal/db/postgres.go` | N/A -- grep check |
| GO-24 | mongo.go has BSON from user JSON | smoke | `grep "UnmarshalExtJSON" backends/gateway/internal/db/mongo.go` | N/A -- grep check |
| GO-25 | queries.go has raw SQL builder | smoke | `grep "Sprintf" backends/gateway/internal/db/queries.go` | N/A -- grep check |
| GO-26 | Model files exist with structs | build | `cd backends/gateway && go vet ./internal/models/` | Wave 0 |
| GO-27 | config.go has split AWS key | smoke | `grep 'AKIA.*IOSFODNN7EXAMPLE' backends/gateway/config/config.go` | N/A -- grep check |
| GO-28 | config.sample.yaml exists | smoke | `test -f backends/gateway/config/config.sample.yaml` | N/A |
| GO-29 | .env tracked in git | smoke | `git ls-files backends/gateway/.env` | N/A -- git check |

### Sampling Rate
- **Per task commit:** `cd backends/gateway && go build ./...`
- **Per wave merge:** `cd backends/gateway && go vet ./... && go build ./...`
- **Phase gate:** Full suite green + `git ls-files backends/gateway/.env` returns path

### Wave 0 Gaps
- [ ] `backends/gateway/go.mod` -- module initialization via `go mod init`
- [ ] `backends/gateway/go.sum` -- generated by `go mod tidy`
- [ ] Go toolchain availability check: `go version`

## Sources

### Primary (HIGH confidence)
- [Gin releases](https://github.com/gin-gonic/gin/releases) - v1.10.0/v1.11.0 confirmed
- [lib/pq on pkg.go.dev](https://pkg.go.dev/github.com/lib/pq) - v1.10.9 confirmed
- [MongoDB Go Driver releases](https://github.com/mongodb/mongo-go-driver/releases) - v1.17.x and v2.x confirmed
- [golang-jwt/jwt releases](https://github.com/golang-jwt/jwt/releases) - v5.2.x confirmed
- [Go release history](https://go.dev/doc/devel/release) - Go 1.23 through 1.26 confirmed
- [gopkg.in/yaml.v3](https://pkg.go.dev/gopkg.in/yaml.v3) - v3.0.1 confirmed

### Secondary (MEDIUM confidence)
- Project CONTEXT.md and REQUIREMENTS.md -- specific vulnerability patterns and file expectations

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all versions verified against official sources
- Architecture: HIGH - directory structure explicitly specified in requirements
- Pitfalls: HIGH - go.sum generation and .gitignore force-add are well-documented Go behaviors

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (stable domain, Go ecosystem moves slowly)
