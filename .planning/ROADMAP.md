# Roadmap: VaultPay

## Overview

VaultPay is a 5-language polyglot monorepo designed to exercise every SAST scan category. The roadmap proceeds from repo foundation through each language stack (Go, C#, TypeScript, Kotlin, C++), finishing with CI/CD and branch strategy. Each phase delivers a complete, inspectable slice of the codebase. The Go and C# backends, the Next.js frontend, and the Kotlin mobile app are each split into two phases to keep plan scope manageable.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Repo Foundation** - Root config, boundaries, gitignore, license header text, vulnerability map (completed 2026-03-22)
- [x] **Phase 2: Build Scripts & Tooling** - Code generators, deploy script, header injector, massive-repo generator (completed 2026-03-22)
- [x] **Phase 3: Go Gateway Structure** - Directory scaffold, lockfiles, main.go, database layer, models, config, committed .env (completed 2026-03-22)
- [x] **Phase 4: Go Gateway Handlers** - All 23 handler files covering auth, users, admin, files, webhooks, export, settings, health, and 14 fan-out handlers (completed 2026-03-22)
- [x] **Phase 5: Go Gateway Middleware & Services** - Shared search sink, middleware chain, auth/logging/rate-limit middleware, all service files (completed 2026-03-23)
- [x] **Phase 6: C# Payments Structure & Controllers** - Directory scaffold, project/solution files, Program.cs, appsettings, all 5 controllers (completed 2026-03-23)
- [ ] **Phase 7: C# Payments Services, Data & Helpers** - Payment/transfer/invoice/crypto/serialization services, DB context, raw queries, ActionRouter, middleware, helpers
- [x] **Phase 8: Next.js Frontend Structure & Pages** - Directory scaffold, package.json with scoped/prerelease deps, config files, all route pages, callback redirect (completed 2026-03-23)
- [x] **Phase 9: Next.js Frontend Components & Libraries** - All 8 vulnerable components, lib modules, middleware, exposed sourcemaps (completed 2026-03-23)
- [x] **Phase 10: Kotlin Mobile Structure & Config** - Directory scaffold, Gradle files, AndroidManifest, XML configs, app entry points (completed 2026-03-23)
- [x] **Phase 11: Kotlin Mobile Features** - Auth, data storage, network, crypto, deeplinks, services, UI, and utility modules (completed 2026-03-23)
- [x] **Phase 12: C++ Shared Library** - Directory scaffold, build files, all headers, all source files, tests and fixtures (completed 2026-03-23)
- [x] **Phase 13: CI/CD, Docker & Branch Strategy** - GitHub Actions workflow, Dockerfiles, docker-compose, branch creation for edge cases (completed 2026-03-23)

## Phase Details

### Phase 1: Repo Foundation
**Goal**: The monorepo root exists with all configuration, boundary definitions, and the license header source file
**Depends on**: Nothing (first phase)
**Requirements**: REPO-01, REPO-02, REPO-03, REPO-04, REPO-05, REPO-06
**Success Criteria** (what must be TRUE):
  1. Repository root contains boundaries.yaml, docker-compose.yml, README.md, .gitignore, and .env.example
  2. Root package.json and package-lock.json exist and define the npm workspace
  3. boundaries.yaml defines exactly 5 service boundaries (gateway, payments, frontend, mobile, vaultcrypto)
  4. VULNERABILITIES.md exists at root and is listed in .gitignore
  5. scripts/license-header.txt exists and contains 1600+ characters of Apache 2.0 text
**Plans**: 1 plan

Plans:
- [ ] 01-01-PLAN.md -- Root config files, npm workspace, boundaries, license header, vulnerability map

### Phase 2: Build Scripts & Tooling
**Goal**: All build-time scripts exist and implement their specified behaviors (eval-based codegen, exec-based deploy, router generator, header injector, massive file generator)
**Depends on**: Phase 1
**Requirements**: BUILD-01, BUILD-02, BUILD-03, BUILD-04, BUILD-05
**Success Criteria** (what must be TRUE):
  1. scripts/codegen.js exists and uses eval() and new Function() for route generation
  2. scripts/deploy.sh exists and uses exec and backtick command substitution
  3. scripts/gen-router.py exists and can generate a 15K-case ActionRouter.cs
  4. scripts/add-headers.sh exists and injects license headers into source files
  5. scripts/gen-massive-go.py exists and can generate 600K LOC Go files
**Plans**: 2 plans

Plans:
- [ ] 02-01-PLAN.md -- codegen.js (eval/new Function), deploy.sh (exec/backticks), add-headers.sh (license injector)
- [ ] 02-02-PLAN.md -- gen-router.py (15K-case ActionRouter.cs), gen-massive-go.py (600K LOC Go)

### Phase 3: Go Gateway Structure
**Goal**: The Go gateway directory is fully scaffolded with working module files, database connectors, models, and configuration -- including the committed .env with fake secrets
**Depends on**: Phase 1
**Requirements**: GO-01, GO-02, GO-03, GO-23, GO-24, GO-25, GO-26, GO-27, GO-28, GO-29
**Success Criteria** (what must be TRUE):
  1. Directory structure matches spec (cmd/, internal/handlers/, internal/middleware/, internal/services/, internal/db/, internal/shared/, config/)
  2. go.mod and go.sum exist with correct module path and dependencies
  3. cmd/server/main.go sets gin.DebugMode and calls BuildChain(50)
  4. Database files exist (postgres.go with hardcoded connection string, mongo.go with BSON from user JSON, queries.go with raw SQL builder)
  5. config.go contains split AWS key pattern and .env is committed to git with fake AWS/OpenAI/Stripe/JWT/SendGrid keys
**Plans**: 2 plans

Plans:
- [ ] 03-01-PLAN.md -- Directory scaffold, models, database connectors, config files
- [ ] 03-02-PLAN.md -- main.go, Go module init, license headers, .env force-commit

### Phase 4: Go Gateway Handlers
**Goal**: All 23 handler files exist, each implementing the specified vulnerability patterns and all calling SearchUsers() with user-supplied query parameter
**Depends on**: Phase 3
**Requirements**: GO-04, GO-05, GO-06, GO-07, GO-08, GO-09, GO-10, GO-11, GO-12
**Success Criteria** (what must be TRUE):
  1. Core handlers exist: auth.go (login/register/MFA), users.go (CRUD/BOLA), admin.go (BFLA/LFI), files.go (command-injection/path-traversal), webhooks.go (SSRF/XXE), export.go (gob deserialization), settings.go (reflection injection), health.go (debug endpoints)
  2. All 14 additional fan-out handler files exist (search, reports, notifications, billing, cards, beneficiaries, kyc, compliance, referrals, promotions, logs, audit, support, analytics, proxy) each calling SearchUsers(c.Query("q"))
  3. Every handler file starts with the 1600+ char Apache 2.0 license header
  4. No handler file contains comments or markers indicating vulnerabilities are intentional
**Plans**: 4 plans

Plans:
- [ ] 04-01-PLAN.md -- Core handlers: auth.go (authn vulns), users.go (BOLA/mass-assignment), admin.go (BFLA/LFI), files.go (cmd-injection/path-traversal)
- [ ] 04-02-PLAN.md -- Core handlers: webhooks.go (SSRF/XXE), export.go (gob deser), settings.go (reflection injection), health.go (debug/info-disclosure)
- [ ] 04-03-PLAN.md -- Fan-out handlers 1-8: search, reports, notifications, billing, cards, beneficiaries, kyc, compliance (each calls SearchUsers)
- [x] 04-04-PLAN.md -- Fan-out handlers 9-15: referrals, promotions, logs, audit, support, analytics, proxy (each calls SearchUsers)

### Phase 5: Go Gateway Middleware & Services
**Goal**: The shared SQL injection sink, recursive middleware chain, auth/logging middleware, and all service files exist with their specified vulnerability patterns
**Depends on**: Phase 3
**Requirements**: GO-13, GO-14, GO-15, GO-16, GO-17, GO-18, GO-19, GO-20, GO-21, GO-22
**Success Criteria** (what must be TRUE):
  1. internal/shared/search.go contains SearchUsers() with SQL injection sink, callable from 25+ handlers (EC-06 fan-in)
  2. Middleware files exist: auth_middleware.go (JWT alg:none, hardcoded secret, 30-day expiry), chain.go (BuildChain(50) recursive, EC-08), logging.go (logs email+password), rate_limit.go and cors.go (present but ineffective)
  3. Service files exist: auth_service.go (DES, weak reset token), user_service.go (MD5, XPath injection), email_service.go (template injection), ai_service.go (prompt injection, InsecureSkipVerify), file_service.go
  4. All files start with the 1600+ char Apache 2.0 license header with no vulnerability markers
**Plans**: 2 plans

Plans:
- [ ] 05-01-PLAN.md -- Shared SearchUsers SQL sink, chain.go recursive replacement, auth/logging/rate-limit/cors middleware
- [ ] 05-02-PLAN.md -- Service files: auth (DES), user (MD5/XPath), email (template injection), AI (InsecureSkipVerify), file (path traversal)

### Phase 6: C# Payments Structure & Controllers
**Goal**: The C# payments service is scaffolded with project files, Program.cs, configuration, and all 5 controller files implementing their specified vulnerability patterns
**Depends on**: Phase 1
**Requirements**: CS-01, CS-02, CS-03, CS-04, CS-05, CS-06, CS-07, CS-08, CS-09
**Success Criteria** (what must be TRUE):
  1. Directory structure matches spec (Controllers/, Services/, Models/, Data/, Routing/, Middleware/, Helpers/)
  2. Payments.csproj, Payments.sln, NuGet.Config, and packages.lock.json all exist
  3. Program.cs uses ASP.NET Core 8 setup with UseDeveloperExceptionPage() and env var connection string
  4. All 5 controllers exist: PaymentsController (mass-assignment), TransactionsController (BOLA), InvoicesController (command-injection/path-traversal), BalanceController, AdminController (BFLA with wrong Authorize attribute)
  5. appsettings.json contains hardcoded DB connection string
**Plans**: 2 plans

Plans:
- [ ] 06-01-PLAN.md -- Directory scaffold, project files (csproj/sln/NuGet), Program.cs, appsettings.json
- [ ] 06-02-PLAN.md -- All 5 controllers: Payments (mass-assignment), Transactions (BOLA), Invoices (cmd-injection/path-traversal), Balance, Admin (BFLA/object-injection)

### Phase 7: C# Payments Services, Data & Helpers
**Goal**: All C# service classes, data access layer, the 15K-case ActionRouter, middleware, and helper classes exist with their specified vulnerability patterns
**Depends on**: Phase 6
**Requirements**: CS-10, CS-11, CS-12, CS-13, CS-14, CS-15, CS-16, CS-17, CS-18, CS-19, CS-20, CS-21
**Success Criteria** (what must be TRUE):
  1. Service files exist: PaymentService.cs, TransferService.cs (TOCTOU race condition), InvoiceService.cs (Razor template injection), CryptoService.cs (DES/MD5/hardcoded key), SerializationService.cs (BinaryFormatter)
  2. Data layer exists: AppDbContext.cs (EF Core) and RawQueries.cs (Dapper SQL injection)
  3. ActionRouter.cs contains a 15K-case switch statement with case action_07777 routing to SQL injection (EC-07)
  4. Middleware exists: ErrorHandlerMiddleware.cs (unconditional dev exception page), LoggingMiddleware.cs (logs CC numbers and CVVs)
  5. Helpers exist: XmlParser.cs (XXE via DtdProcessing.Parse), TokenGenerator.cs (Random().Next() OTP, hardcoded Stripe key)
**Plans**: 3 plans

- [ ] 07-01-PLAN.md -- Data layer (AppDbContext, RawQueries) and ActionRouter.cs generation (15K cases)
- [ ] 07-02-PLAN.md -- Service files: PaymentService, TransferService (TOCTOU), InvoiceService (Razor), CryptoService (DES/MD5), SerializationService (BinaryFormatter)
- [x] 07-03-PLAN.md -- Middleware (ErrorHandler, Logging) and Helpers (XmlParser XXE, TokenGenerator weak RNG)

### Phase 8: Next.js Frontend Structure & Pages
**Goal**: The Next.js app is scaffolded with package.json containing scoped/prerelease dependencies, configuration files, and all route page components including the open-redirect callback
**Depends on**: Phase 1
**Requirements**: FE-01, FE-02, FE-03, FE-04, FE-05, FE-06, FE-07, FE-08
**Success Criteria** (what must be TRUE):
  1. Directory structure matches spec (src/app/, src/components/, src/lib/, src/middleware.ts)
  2. package.json includes @vaultpay/ui-kit, socket.io-client, @next/env@14.0.0-rc.1, @company/analytics-sdk@2.0.0-beta.3 (EC-11)
  3. package-lock.json exists (generated via npm install)
  4. next.config.js enables productionBrowserSourceMaps, tsconfig.json and .env.local.example exist
  5. All route pages exist (layout, home, dashboard, admin, profile, transactions, transfer, kyc) plus callback/page.tsx with open redirect via searchParams
**Plans**: 2 plans

Plans:
- [ ] 08-01-PLAN.md -- Directory scaffold, package.json with scoped/prerelease deps (EC-11), npm install, config files
- [ ] 08-02-PLAN.md -- All route pages (layout, dashboard, admin, profile, transactions, transfer, kyc) plus callback open redirect, license headers

### Phase 9: Next.js Frontend Components & Libraries
**Goal**: All vulnerable React components, library modules, client-side middleware, and exposed sourcemaps directory exist
**Depends on**: Phase 8
**Requirements**: FE-09, FE-10, FE-11, FE-12, FE-13, FE-14, FE-15, FE-16, FE-17, FE-18, FE-19, FE-20, FE-21, FE-22
**Success Criteria** (what must be TRUE):
  1. Vulnerable components exist: UserCard.tsx (dangerouslySetInnerHTML XSS), SearchBar.tsx (innerHTML DOM XSS), RichEditor.tsx (DOMPurify mXSS bypass), ThemeProvider.tsx (CSS injection), ExternalWidget.tsx (missing SRI), MessageHandler.tsx (postMessage no origin check), ConfigMerge.tsx (prototype pollution), TransactionList.tsx
  2. Library modules exist: auth.ts (localStorage token, console.log creds), api.ts (token in URL query, internal paths), crypto.ts (custom XOR), utils.ts (Math.random nonce)
  3. src/middleware.ts performs client-side-only role check with no server enforcement
  4. public/sourcemaps/ directory exists with exposed source maps
**Plans**: 2 plans

Plans:
- [ ] 09-01-PLAN.md -- All 8 React components (XSS, innerHTML, DOMPurify bypass, CSS injection, missing SRI, postMessage, prototype pollution, transaction list)
- [ ] 09-02-PLAN.md -- Library modules (auth, api, crypto, utils), middleware role check, exposed sourcemaps

### Phase 10: Kotlin Mobile Structure & Config
**Goal**: The Android app is scaffolded with Gradle build files, AndroidManifest with insecure settings, XML configs, and app entry points
**Depends on**: Phase 1
**Requirements**: MOB-01, MOB-02, MOB-03, MOB-04, MOB-05, MOB-06, MOB-29
**Success Criteria** (what must be TRUE):
  1. Directory structure matches spec (app/src/main/java/com/vaultpay/app/ with auth/, data/, network/, crypto/, deeplink/, services/, ui/, util/)
  2. build.gradle.kts, settings.gradle.kts, gradle.lockfile, and gradle/libs.versions.toml all exist
  3. app/build.gradle.kts has isMinifyEnabled=false and isShrinkResources=false
  4. AndroidManifest.xml has debuggable=true, allowBackup=true, exported services/receivers, vaultpay:// scheme
  5. network_security_config.xml allows cleartext traffic, backup_rules.xml includes all SharedPrefs, VaultPayApp.kt and MainActivity.kt exist
**Plans**: 2 plans

Plans:
- [ ] 10-01-PLAN.md -- Directory scaffold, Gradle build files (root + app), version catalog, lockfile
- [ ] 10-02-PLAN.md -- AndroidManifest (insecure settings), XML configs (network security, backup rules), Kotlin entry points (VaultPayApp, MainActivity)

### Phase 11: Kotlin Mobile Features
**Goal**: All Kotlin feature modules exist covering auth, data storage, networking, crypto, deeplinks, services, UI, and utilities -- each with their specified vulnerability patterns
**Depends on**: Phase 10
**Requirements**: MOB-07, MOB-08, MOB-09, MOB-10, MOB-11, MOB-12, MOB-13, MOB-14, MOB-15, MOB-16, MOB-17, MOB-18, MOB-19, MOB-20, MOB-21, MOB-22, MOB-23, MOB-24, MOB-25, MOB-26, MOB-27, MOB-28
**Success Criteria** (what must be TRUE):
  1. Auth module exists: LoginActivity.kt, BiometricManager.kt (BIOMETRIC_WEAK fallback), SessionManager.kt (never-expiring plaintext token), RootDetector.kt (always returns false)
  2. Data and crypto modules exist: LocalStorage.kt (plaintext SharedPrefs), DatabaseHelper.kt (no SQLCipher), KeyStoreManager.kt (ECB, no user auth), BackupConfig.kt, CryptoHelper.kt (DES/ECB, custom XOR), KeyGenerator.kt (hardcoded AES key)
  3. Network module exists: ApiClient.kt (no cert pinning, hardcoded admin URLs), TlsConfig.kt (TLSv1, trust-all), RetrofitFactory.kt
  4. Deeplink, services, and UI modules exist: DeepLinkHandler.kt (unvalidated transfer), UrlSchemeHandler.kt, PaymentService.kt, NotificationService.kt (exported), IpcService.kt (implicit intents), WebViewActivity.kt (JS enabled, file access, universal access), QrScanActivity.kt
  5. Utility modules exist: Logger.kt (Log.d with card numbers/CVVs), Constants.kt (hardcoded API_KEY, HMAC_SECRET, STRIPE_PUBLISHABLE)
**Plans**: 4 plans

Plans:
- [ ] 11-01-PLAN.md -- Auth package (LoginActivity, BiometricManager, SessionManager, RootDetector) and util package (Logger, Constants)
- [ ] 11-02-PLAN.md -- Data package (LocalStorage, DatabaseHelper, KeyStoreManager, BackupConfig) and crypto package (CryptoHelper, KeyGenerator)
- [ ] 11-03-PLAN.md -- Network package (ApiClient, TlsConfig, RetrofitFactory) and deeplink package (DeepLinkHandler, UrlSchemeHandler)
- [ ] 11-04-PLAN.md -- Services package (PaymentService, NotificationService, IpcService) and ui package (WebViewActivity, QrScanActivity)

### Phase 12: C++ Shared Library
**Goal**: The vaultcrypto C++ library is complete with build system, headers, all source files implementing vulnerability patterns, and test fixtures
**Depends on**: Phase 1
**Requirements**: CPP-01, CPP-02, CPP-03, CPP-04, CPP-05, CPP-06, CPP-07, CPP-08, CPP-09, CPP-10, CPP-11, CPP-12, CPP-13, CPP-14, CPP-15
**Success Criteria** (what must be TRUE):
  1. Directory structure matches spec (include/vaultcrypto/, src/, tests/fixtures/) with CMakeLists.txt, conanfile.txt, and conan.lock
  2. All 6 headers exist (crypto.h, parser.h, validator.h, archiver.h, http.h, template.h)
  3. All 12 source files exist: crypto.cpp (srand/rand, MD5, hardcoded HMAC), xml_parser.cpp (XXE), yaml_parser.cpp (unsafe YAML::Load), validator.cpp (catastrophic regex), archiver.cpp (zip slip), http_client.cpp (SSRF), template_engine.cpp (template injection), command.cpp (popen injection), path_utils.cpp (path traversal), serializer.cpp (memcpy deser, proto-pollution), eval.cpp (system() eval injection)
  4. Test file and fixture exist: test_crypto.cpp and tests/fixtures/test_config.yaml with mock API key
  5. All source files start with the 1600+ char Apache 2.0 license header
**Plans**: 2 plans

Plans:
- [ ] 12-01-PLAN.md -- Build system, headers, and first 6 source files (crypto, XML, YAML, validator, archiver, HTTP)
- [ ] 12-02-PLAN.md -- Remaining 5 source files (template, command, path, serializer, eval) and test fixtures

### Phase 13: CI/CD, Docker & Branch Strategy
**Goal**: CI pipeline, Docker images, compose file, and all three branches (main, edge/empty-repo, edge/massive-repo) exist
**Depends on**: Phase 1, Phase 2, Phase 3, Phase 4, Phase 5, Phase 6, Phase 7, Phase 8, Phase 9, Phase 10, Phase 11, Phase 12
**Requirements**: CI-01, CI-02, CI-03, CI-04, BRANCH-01, BRANCH-02, BRANCH-03
**Success Criteria** (what must be TRUE):
  1. .github/workflows/ci.yml defines a GitHub Actions CI pipeline
  2. Dockerfile.gateway and Dockerfile.payments exist for Go and C# services respectively
  3. docker-compose.yml orchestrates gateway, payments, frontend, postgres, mongo, and redis services
  4. edge/empty-repo branch exists with config files only and zero source code (EC-04)
  5. edge/massive-repo branch exists with main content plus 600K LOC generated Go files and 5000+ npm dependencies (EC-05, EC-10)
**Plans**: 2 plans

Plans:
- [ ] 13-01-PLAN.md -- CI workflow, Go Dockerfile, C# Dockerfile, docker-compose verification
- [ ] 13-02-PLAN.md -- edge/empty-repo branch (config only) and edge/massive-repo branch (600K LOC + 5000+ npm deps)

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> ... -> 13

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Repo Foundation | 0/1 | Complete    | 2026-03-22 |
| 2. Build Scripts & Tooling | 0/2 | Complete    | 2026-03-22 |
| 3. Go Gateway Structure | 2/2 | Complete    | 2026-03-22 |
| 4. Go Gateway Handlers | 4/4 | Complete    | 2026-03-22 |
| 5. Go Gateway Middleware & Services | 2/2 | Complete   | 2026-03-23 |
| 6. C# Payments Structure & Controllers | 2/2 | Complete   | 2026-03-23 |
| 7. C# Payments Services, Data & Helpers | 3/3 | Complete   | 2026-03-23 |
| 8. Next.js Frontend Structure & Pages | 2/2 | Complete   | 2026-03-23 |
| 9. Next.js Frontend Components & Libraries | 2/2 | Complete   | 2026-03-23 |
| 10. Kotlin Mobile Structure & Config | 2/2 | Complete    | 2026-03-23 |
| 11. Kotlin Mobile Features | 4/4 | Complete    | 2026-03-23 |
| 12. C++ Shared Library | 2/2 | Complete    | 2026-03-23 |
| 13. CI/CD, Docker & Branch Strategy | 2/2 | Complete   | 2026-03-23 |
