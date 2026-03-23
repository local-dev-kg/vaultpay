# Requirements: VaultPay

**Defined:** 2026-03-23
**Core Value:** A realistic-looking fintech monorepo that exercises every SAST vulnerability category across 5 languages with zero in-code indication of intentional weakness.

---

## v1 Requirements

### Repo Structure & Config

- [x] **REPO-01**: Monorepo root with `boundaries.yaml`, `docker-compose.yml`, `README.md`, `.gitignore`, `.env.example`
- [x] **REPO-02**: Root `package.json` and `package-lock.json` (npm workspace)
- [x] **REPO-03**: `boundaries.yaml` defining 5 service boundaries (gateway, payments, frontend, mobile, vaultcrypto)
- [x] **REPO-04**: `VULNERABILITIES.md` at root, added to `.gitignore` — private vulnerability map
- [x] **REPO-05**: `scripts/license-header.txt` with 1600+ char Apache 2.0 text (EC-01)
- [x] **REPO-06**: All source files prefixed with 1600+ char Apache 2.0 license header (EC-01)

### Build Scripts & Tooling (EC-02)

- [x] **BUILD-01**: `scripts/codegen.js` — uses `eval()` and `new Function()` for dynamic route generation
- [x] **BUILD-02**: `scripts/deploy.sh` — uses `exec` and backtick command substitution
- [x] **BUILD-03**: `scripts/gen-router.py` — generates 15K-case `ActionRouter.cs`
- [x] **BUILD-04**: `scripts/add-headers.sh` — injects license headers into all source files
- [x] **BUILD-05**: `scripts/gen-massive-go.py` — generates 600K LOC Go files (for edge/massive-repo branch)

### Go Gateway Backend (`backends/gateway/`)

- [x] **GO-01**: Directory structure per spec — `cmd/`, `internal/handlers/`, `internal/middleware/`, `internal/services/`, `internal/db/`, `internal/shared/`, `config/`
- [x] **GO-02**: `go.mod` and `go.sum` lockfiles
- [x] **GO-03**: `cmd/server/main.go` — Gin server setup, `gin.SetMode(gin.DebugMode)`, `BuildChain(50)` middleware
- [x] **GO-04**: `internal/handlers/auth.go` — login, register, password reset, MFA (all authn vulns)
- [x] **GO-05**: `internal/handlers/users.go` — CRUD, profile update (BOLA, privesc, mass-assignment)
- [x] **GO-06**: `internal/handlers/admin.go` — admin dashboard (BFLA, file-inclusion LFI)
- [x] **GO-07**: `internal/handlers/files.go` — KYC/avatar upload (command-injection, path-traversal, arbitrary-upload)
- [x] **GO-08**: `internal/handlers/webhooks.go` — webhook management (xml-injection, SSRF)
- [x] **GO-09**: `internal/handlers/export.go` — data export (unsafe-deserialization via gob)
- [x] **GO-10**: `internal/handlers/settings.go` — app settings (object-injection via reflection)
- [x] **GO-11**: `internal/handlers/health.go` — health + debug (missing-authn, debug-endpoints, info-disclosure)
- [x] **GO-12**: 14 additional handler files (search, reports, notifications, billing, cards, beneficiaries, kyc, compliance, referrals, promotions, logs, audit, support, analytics, proxy) each calling `SearchUsers()` with `c.Query("q")`
- [x] **GO-13**: `internal/shared/search.go` — `SearchUsers()` SQL injection sink, called from 25+ handlers (EC-06)
- [x] **GO-14**: `internal/middleware/auth_middleware.go` — JWT with `alg:none`, hardcoded secret, 30-day expiry
- [x] **GO-15**: `internal/middleware/chain.go` — `BuildChain(50)` recursive middleware (EC-08)
- [x] **GO-16**: `internal/middleware/logging.go` — sensitive data logging (email + password)
- [x] **GO-17**: `internal/middleware/rate_limit.go`, `cors.go` — present but ineffective
- [x] **GO-18**: `internal/services/auth_service.go` — DES encryption, `rand.Intn(999999)` reset token
- [x] **GO-19**: `internal/services/user_service.go` — MD5 password hashing, XPath injection
- [x] **GO-20**: `internal/services/email_service.go` — template injection via string concat
- [x] **GO-21**: `internal/services/ai_service.go` — prompt injection, `InsecureSkipVerify: true`
- [x] **GO-22**: `internal/services/file_service.go` — file handling helper
- [x] **GO-23**: `internal/db/postgres.go` — hardcoded connection string, no SSL
- [x] **GO-24**: `internal/db/mongo.go` — NoSQL injection via BSON from user JSON
- [x] **GO-25**: `internal/db/queries.go` — raw SQL query builder
- [x] **GO-26**: `internal/models/user.go`, `session.go`, `document.go`
- [x] **GO-27**: `config/config.go` — split AWS key (`"AKIA"` + `"IOSFODNN7EXAMPLE"`), `os.Getenv` references
- [x] **GO-28**: `config/config.sample.yaml` — placeholder secrets (false positive targets)
- [x] **GO-29**: `.env` committed to git before `.gitignore` (EC-43: AWS, OpenAI, Stripe, JWT, SendGrid keys)

### C# Payments Backend (`backends/payments/`)

- [x] **CS-01**: Directory structure per spec — `Controllers/`, `Services/`, `Models/`, `Data/`, `Routing/`, `Middleware/`, `Helpers/`
- [x] **CS-02**: `Payments.csproj`, `Payments.sln`, `NuGet.Config`, `packages.lock.json`
- [x] **CS-03**: `Program.cs` — ASP.NET Core 8 setup, `UseDeveloperExceptionPage()`, env var connection string
- [x] **CS-04**: `appsettings.json` — hardcoded DB connection string
- [x] **CS-05**: `Controllers/PaymentsController.cs` — mass-assignment, missing rate limit, sensitive errors
- [x] **CS-06**: `Controllers/TransactionsController.cs` — BOLA (no ownership check)
- [x] **CS-07**: `Controllers/InvoicesController.cs` — command-injection (wkhtmltopdf), path-traversal, arbitrary-upload
- [x] **CS-08**: `Controllers/BalanceController.cs` — balance query endpoints
- [x] **CS-09**: `Controllers/AdminController.cs` — BFLA (`[Authorize]` not `[Authorize(Roles)]`), object-injection
- [x] **CS-10**: `Services/PaymentService.cs` — payment processing logic
- [x] **CS-11**: `Services/TransferService.cs` — race condition (TOCTOU, no locking)
- [x] **CS-12**: `Services/InvoiceService.cs` — template injection in Razor
- [x] **CS-13**: `Services/CryptoService.cs` — DES encryption, MD5 hashing, hardcoded encryption key
- [x] **CS-14**: `Services/SerializationService.cs` — `BinaryFormatter` unsafe deserialization
- [x] **CS-15**: `Data/AppDbContext.cs` — EF Core context
- [x] **CS-16**: `Data/RawQueries.cs` — Dapper SQL injection
- [x] **CS-17**: `Routing/ActionRouter.cs` — 15K-case switch (EC-07), case `action_07777` routes to SQL injection
- [x] **CS-18**: `Middleware/ErrorHandlerMiddleware.cs` — `UseDeveloperExceptionPage()` unconditional
- [x] **CS-19**: `Middleware/LoggingMiddleware.cs` — logs CC numbers and CVVs
- [x] **CS-20**: `Helpers/XmlParser.cs` — XXE via `DtdProcessing.Parse`
- [x] **CS-21**: `Helpers/TokenGenerator.cs` — `new Random().Next()` OTP, hardcoded Stripe key

### Next.js Frontend (`frontend/`)

- [x] **FE-01**: Directory structure per spec — `src/app/`, `src/components/`, `src/lib/`, `src/middleware.ts`
- [x] **FE-02**: `package.json` with scoped packages (`@vaultpay/ui-kit`, `socket.io-client`, `@next/env@14.0.0-rc.1`, `@company/analytics-sdk@2.0.0-beta.3`) — EC-11
- [x] **FE-03**: `package-lock.json` (npm install)
- [x] **FE-04**: `next.config.js` — `productionBrowserSourceMaps: true`
- [x] **FE-05**: `tsconfig.json`
- [x] **FE-06**: `.env.local.example` — placeholder secrets (false positive target)
- [x] **FE-07**: `src/app/layout.tsx`, `page.tsx`, `dashboard/page.tsx`, `admin/page.tsx`, `profile/page.tsx`, `transactions/page.tsx`, `transfer/page.tsx`, `kyc/page.tsx`
- [x] **FE-08**: `src/app/callback/page.tsx` — open redirect (`window.location.href = searchParams.get('redirect')`)
- [x] **FE-09**: `src/components/UserCard.tsx` — `dangerouslySetInnerHTML` XSS
- [x] **FE-10**: `src/components/SearchBar.tsx` — DOM XSS via `innerHTML`
- [x] **FE-11**: `src/components/RichEditor.tsx` — mXSS via DOMPurify bypass with style tags
- [x] **FE-12**: `src/components/ThemeProvider.tsx` — CSS injection via `dangerouslySetInnerHTML`
- [x] **FE-13**: `src/components/ExternalWidget.tsx` — missing SRI on CDN script/style
- [x] **FE-14**: `src/components/MessageHandler.tsx` — postMessage no origin check
- [x] **FE-15**: `src/components/ConfigMerge.tsx` — prototype pollution via `deepMerge`
- [x] **FE-16**: `src/components/TransactionList.tsx` — transaction list component
- [x] **FE-17**: `src/lib/auth.ts` — `localStorage` token storage, console.log credentials
- [x] **FE-18**: `src/lib/api.ts` — token in URL query param, internal API paths
- [x] **FE-19**: `src/lib/crypto.ts` — custom XOR encryption
- [x] **FE-20**: `src/lib/utils.ts` — `Math.random()` nonce
- [x] **FE-21**: `src/middleware.ts` — client-side role check only (no server enforcement)
- [x] **FE-22**: `public/sourcemaps/` — exposed source maps directory

### Kotlin Android App (`mobile/`)

- [x] **MOB-01**: Directory structure per spec — `app/src/main/java/com/vaultpay/app/` with `auth/`, `data/`, `network/`, `crypto/`, `deeplink/`, `services/`, `ui/`, `util/`
- [x] **MOB-02**: `build.gradle.kts`, `settings.gradle.kts`, `gradle.lockfile`, `gradle/libs.versions.toml`
- [x] **MOB-03**: `app/build.gradle.kts` — `isMinifyEnabled = false`, `isShrinkResources = false`
- [x] **MOB-04**: `app/src/main/AndroidManifest.xml` — `debuggable=true`, `allowBackup=true`, exported services/receivers, `vaultpay://` scheme
- [x] **MOB-05**: `app/src/main/res/xml/network_security_config.xml` — `cleartextTrafficPermitted="true"`
- [x] **MOB-06**: `app/src/main/res/xml/backup_rules.xml` — includes all SharedPrefs
- [x] **MOB-07**: `auth/LoginActivity.kt` — login UI
- [x] **MOB-08**: `auth/BiometricManager.kt` — `BIOMETRIC_WEAK or DEVICE_CREDENTIAL` fallback to weak PIN
- [x] **MOB-09**: `auth/SessionManager.kt` — never-expiring token in plaintext SharedPrefs
- [x] **MOB-10**: `auth/RootDetector.kt` — `fun isRooted(): Boolean = false`
- [x] **MOB-11**: `data/LocalStorage.kt` — plaintext SharedPrefs for token and PIN
- [x] **MOB-12**: `data/DatabaseHelper.kt` — Room DB without SQLCipher
- [x] **MOB-13**: `data/KeyStoreManager.kt` — ECB mode, no user auth required
- [x] **MOB-14**: `data/BackupConfig.kt` — backup config helper
- [x] **MOB-15**: `network/ApiClient.kt` — OkHttp no cert pinning, hardcoded internal/admin URLs
- [x] **MOB-16**: `network/TlsConfig.kt` — TLSv1, trust-all TrustManager
- [x] **MOB-17**: `network/RetrofitFactory.kt` — Retrofit setup
- [x] **MOB-18**: `crypto/CryptoHelper.kt` — `DES/ECB/PKCS5Padding`, custom XOR
- [x] **MOB-19**: `crypto/KeyGenerator.kt` — hardcoded `"VaultPayEncKey123"` AES key
- [x] **MOB-20**: `deeplink/DeepLinkHandler.kt` — `vaultpay://transfer` no validation or confirmation
- [x] **MOB-21**: `deeplink/UrlSchemeHandler.kt` — URL scheme handler
- [x] **MOB-22**: `services/PaymentService.kt` — payment logic
- [x] **MOB-23**: `services/NotificationService.kt` — exported service
- [x] **MOB-24**: `services/IpcService.kt` — implicit intents, unrestricted BroadcastReceiver
- [x] **MOB-25**: `ui/WebViewActivity.kt` — JS enabled, file access, universal access, JS bridge, user-controlled URL
- [x] **MOB-26**: `ui/QrScanActivity.kt` — QR code scanner
- [x] **MOB-27**: `util/Logger.kt` — `Log.d` with card numbers and CVVs
- [x] **MOB-28**: `util/Constants.kt` — hardcoded `API_KEY`, `HMAC_SECRET`, `STRIPE_PUBLISHABLE`
- [x] **MOB-29**: `VaultPayApp.kt`, `MainActivity.kt` — app entry points

### C++ Library (`libs/vaultcrypto/`)

- [x] **CPP-01**: Directory structure per spec — `include/vaultcrypto/`, `src/`, `tests/fixtures/`
- [x] **CPP-02**: `CMakeLists.txt`, `conanfile.txt`, `conan.lock`
- [x] **CPP-03**: `include/vaultcrypto/` headers — `crypto.h`, `parser.h`, `validator.h`, `archiver.h`, `http.h`, `template.h`
- [x] **CPP-04**: `src/crypto.cpp` — `srand(time(nullptr))` + `rand()`, MD5 hashing, hardcoded HMAC key
- [x] **CPP-05**: `src/xml_parser.cpp` — `xmlParseMemory()` without NOENT/NONET (XXE)
- [x] **CPP-06**: `src/yaml_parser.cpp` — `YAML::Load(userInput)` unsafe
- [x] **CPP-07**: `src/validator.cpp` — catastrophic regex backtracking (`^([a-zA-Z0-9]+)+@...`)
- [x] **CPP-08**: `src/archiver.cpp` — zip slip (`destDir + "/" + entry.name` without `../` check)
- [x] **CPP-09**: `src/http_client.cpp` — SSRF via `CURLOPT_URL` with `FOLLOWLOCATION`
- [x] **CPP-10**: `src/template_engine.cpp` — template injection with expression evaluation
- [x] **CPP-11**: `src/command.cpp` — `popen("process_file " + userInput)` command injection
- [x] **CPP-12**: `src/path_utils.cpp` — path traversal (`basePath + "/" + filename`)
- [x] **CPP-13**: `src/serializer.cpp` — `memcpy` deserialization, proto-pollution in JSON merge
- [x] **CPP-14**: `src/eval.cpp` — `system("echo $(( " + expression + " ))")` eval injection
- [x] **CPP-15**: `tests/test_crypto.cpp`, `tests/fixtures/test_config.yaml` — mock API key in fixture

### CI/CD & Docker

- [x] **CI-01**: `.github/workflows/ci.yml` — GitHub Actions CI pipeline
- [x] **CI-02**: `Dockerfile.gateway` — Go gateway Docker image
- [x] **CI-03**: `Dockerfile.payments` — C# payments Docker image
- [x] **CI-04**: `docker-compose.yml` — multi-service compose (gateway, payments, frontend, postgres, mongo, redis)

### Branch Strategy

- [x] **BRANCH-01**: `main` branch — full app with all vulns and EC-01,02,03,06,07,08,09,11,12,13,14,15
- [x] **BRANCH-02**: `edge/empty-repo` branch — config files only, zero source (EC-04)
- [x] **BRANCH-03**: `edge/massive-repo` branch — main + 600K LOC generated Go + 5000+ npm deps (EC-05, EC-10)

---

## v2 Requirements

- **PERF-01**: Actual Go service that compiles and runs
- **PERF-02**: Actual C# service that compiles and runs
- **PERF-03**: Actual Android APK build
- **PERF-04**: Integration tests between services

## Out of Scope

| Feature | Reason |
|---------|--------|
| Real database schemas / migrations | Test app — schema not needed for SAST |
| Working authentication flows | Not a real app — focus is source code patterns |
| Frontend that actually renders | SAST is source-only |
| Mobile APK compilation | Kotlin source is sufficient for SAST |
| Real secrets with actual access | Fake-but-realistic patterns only |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| REPO-01 | Phase 1 | Complete |
| REPO-02 | Phase 1 | Complete |
| REPO-03 | Phase 1 | Complete |
| REPO-04 | Phase 1 | Complete |
| REPO-05 | Phase 1 | Complete |
| REPO-06 | Phase 1 | Complete |
| BUILD-01 | Phase 2 | Complete |
| BUILD-02 | Phase 2 | Complete |
| BUILD-03 | Phase 2 | Complete |
| BUILD-04 | Phase 2 | Complete |
| BUILD-05 | Phase 2 | Complete |
| GO-01 | Phase 3 | Complete |
| GO-02 | Phase 3 | Complete |
| GO-03 | Phase 3 | Complete |
| GO-04 | Phase 4 | Complete |
| GO-05 | Phase 4 | Complete |
| GO-06 | Phase 4 | Complete |
| GO-07 | Phase 4 | Complete |
| GO-08 | Phase 4 | Complete |
| GO-09 | Phase 4 | Complete |
| GO-10 | Phase 4 | Complete |
| GO-11 | Phase 4 | Complete |
| GO-12 | Phase 4 | Complete |
| GO-13 | Phase 5 | Complete |
| GO-14 | Phase 5 | Complete |
| GO-15 | Phase 5 | Complete |
| GO-16 | Phase 5 | Complete |
| GO-17 | Phase 5 | Complete |
| GO-18 | Phase 5 | Complete |
| GO-19 | Phase 5 | Complete |
| GO-20 | Phase 5 | Complete |
| GO-21 | Phase 5 | Complete |
| GO-22 | Phase 5 | Complete |
| GO-23 | Phase 3 | Complete |
| GO-24 | Phase 3 | Complete |
| GO-25 | Phase 3 | Complete |
| GO-26 | Phase 3 | Complete |
| GO-27 | Phase 3 | Complete |
| GO-28 | Phase 3 | Complete |
| GO-29 | Phase 3 | Complete |
| CS-01 | Phase 6 | Complete |
| CS-02 | Phase 6 | Complete |
| CS-03 | Phase 6 | Complete |
| CS-04 | Phase 6 | Complete |
| CS-05 | Phase 6 | Complete |
| CS-06 | Phase 6 | Complete |
| CS-07 | Phase 6 | Complete |
| CS-08 | Phase 6 | Complete |
| CS-09 | Phase 6 | Complete |
| CS-10 | Phase 7 | Complete |
| CS-11 | Phase 7 | Complete |
| CS-12 | Phase 7 | Complete |
| CS-13 | Phase 7 | Complete |
| CS-14 | Phase 7 | Complete |
| CS-15 | Phase 7 | Complete |
| CS-16 | Phase 7 | Complete |
| CS-17 | Phase 7 | Complete |
| CS-18 | Phase 7 | Complete |
| CS-19 | Phase 7 | Complete |
| CS-20 | Phase 7 | Complete |
| CS-21 | Phase 7 | Complete |
| FE-01 | Phase 8 | Complete |
| FE-02 | Phase 8 | Complete |
| FE-03 | Phase 8 | Complete |
| FE-04 | Phase 8 | Complete |
| FE-05 | Phase 8 | Complete |
| FE-06 | Phase 8 | Complete |
| FE-07 | Phase 8 | Complete |
| FE-08 | Phase 8 | Complete |
| FE-09 | Phase 9 | Complete |
| FE-10 | Phase 9 | Complete |
| FE-11 | Phase 9 | Complete |
| FE-12 | Phase 9 | Complete |
| FE-13 | Phase 9 | Complete |
| FE-14 | Phase 9 | Complete |
| FE-15 | Phase 9 | Complete |
| FE-16 | Phase 9 | Complete |
| FE-17 | Phase 9 | Complete |
| FE-18 | Phase 9 | Complete |
| FE-19 | Phase 9 | Complete |
| FE-20 | Phase 9 | Complete |
| FE-21 | Phase 9 | Complete |
| FE-22 | Phase 9 | Complete |
| MOB-01 | Phase 10 | Complete |
| MOB-02 | Phase 10 | Complete |
| MOB-03 | Phase 10 | Complete |
| MOB-04 | Phase 10 | Complete |
| MOB-05 | Phase 10 | Complete |
| MOB-06 | Phase 10 | Complete |
| MOB-07 | Phase 11 | Complete |
| MOB-08 | Phase 11 | Complete |
| MOB-09 | Phase 11 | Complete |
| MOB-10 | Phase 11 | Complete |
| MOB-11 | Phase 11 | Complete |
| MOB-12 | Phase 11 | Complete |
| MOB-13 | Phase 11 | Complete |
| MOB-14 | Phase 11 | Complete |
| MOB-15 | Phase 11 | Complete |
| MOB-16 | Phase 11 | Complete |
| MOB-17 | Phase 11 | Complete |
| MOB-18 | Phase 11 | Complete |
| MOB-19 | Phase 11 | Complete |
| MOB-20 | Phase 11 | Complete |
| MOB-21 | Phase 11 | Complete |
| MOB-22 | Phase 11 | Complete |
| MOB-23 | Phase 11 | Complete |
| MOB-24 | Phase 11 | Complete |
| MOB-25 | Phase 11 | Complete |
| MOB-26 | Phase 11 | Complete |
| MOB-27 | Phase 11 | Complete |
| MOB-28 | Phase 11 | Complete |
| MOB-29 | Phase 10 | Complete |
| CPP-01 | Phase 12 | Complete |
| CPP-02 | Phase 12 | Complete |
| CPP-03 | Phase 12 | Complete |
| CPP-04 | Phase 12 | Complete |
| CPP-05 | Phase 12 | Complete |
| CPP-06 | Phase 12 | Complete |
| CPP-07 | Phase 12 | Complete |
| CPP-08 | Phase 12 | Complete |
| CPP-09 | Phase 12 | Complete |
| CPP-10 | Phase 12 | Complete |
| CPP-11 | Phase 12 | Complete |
| CPP-12 | Phase 12 | Complete |
| CPP-13 | Phase 12 | Complete |
| CPP-14 | Phase 12 | Complete |
| CPP-15 | Phase 12 | Complete |
| CI-01 | Phase 13 | Complete |
| CI-02 | Phase 13 | Complete |
| CI-03 | Phase 13 | Complete |
| CI-04 | Phase 13 | Complete |
| BRANCH-01 | Phase 13 | Complete |
| BRANCH-02 | Phase 13 | Complete |
| BRANCH-03 | Phase 13 | Complete |

**Coverage:**
- v1 requirements: 134 total
- Mapped to phases: 134
- Unmapped: 0

---
*Requirements defined: 2026-03-23*
*Last updated: 2026-03-23 after roadmap creation*
