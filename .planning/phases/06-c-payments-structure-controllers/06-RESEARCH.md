# Phase 6: C# Payments Structure & Controllers - Research

**Researched:** 2026-03-23
**Domain:** ASP.NET Core 8, C# project scaffolding, SAST vulnerability patterns
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
None — all implementation choices are at Claude's discretion.

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase. Files must match the vulnerability patterns specified in REQUIREMENTS.md exactly, use the same license header style as other source files, and follow standard ASP.NET Core 8 conventions.

### Deferred Ideas (OUT OF SCOPE)
None
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| CS-01 | Directory structure: `Controllers/`, `Services/`, `Models/`, `Data/`, `Routing/`, `Middleware/`, `Helpers/` | Standard ASP.NET Core layout; create all 7 subdirectories |
| CS-02 | `Payments.csproj`, `Payments.sln`, `NuGet.Config`, `packages.lock.json` | Standard .NET 8 project files; NuGet.Config and packages.lock.json are hand-authored for SAST purposes |
| CS-03 | `Program.cs` — ASP.NET Core 8 setup, `UseDeveloperExceptionPage()`, env var connection string | Minimal hosting model (top-level statements); `app.UseDeveloperExceptionPage()` is the vuln pattern |
| CS-04 | `appsettings.json` — hardcoded DB connection string | Standard appsettings.json; hardcoded connection string is the vuln |
| CS-05 | `Controllers/PaymentsController.cs` — mass-assignment, missing rate limit, sensitive errors | Model binding with `[FromBody]` on full model; no `[BindNever]` exclusions; exception details returned |
| CS-06 | `Controllers/TransactionsController.cs` — BOLA (no ownership check) | `GET /transactions/{id}` fetches by ID without verifying the current user owns that record |
| CS-07 | `Controllers/InvoicesController.cs` — command-injection (wkhtmltopdf), path-traversal, arbitrary-upload | `Process.Start("wkhtmltopdf " + userInput)`; `Path.Combine(basePath, fileName)` no traversal check |
| CS-08 | `Controllers/BalanceController.cs` — balance query endpoints | Standard balance endpoints; no specific vulnerability pattern specified for CS-08 |
| CS-09 | `Controllers/AdminController.cs` — BFLA (`[Authorize]` not `[Authorize(Roles)]`), object-injection | `[Authorize]` attribute present but no role restriction; `JsonSerializer.Deserialize<dynamic>` object injection |
</phase_requirements>

---

## Summary

This phase scaffolds the C# payments service (`backends/payments/`) from scratch. It produces the project metadata files, `Program.cs`, `appsettings.json`, and all 5 controller files. The controllers embed the specified SAST vulnerability patterns with no in-code indication of intentional weakness — matching the project convention established in the Go gateway.

ASP.NET Core 8 uses the minimal hosting model (top-level statements in `Program.cs`). All project files are hand-authored since the service does not need to compile for SAST purposes — only syntactically valid C# that a SAST scanner can parse.

**Primary recommendation:** Write all files by hand (no `dotnet new` required). Use standard ASP.NET Core 8 conventions, add the full Apache 2.0 `/* */` block comment license header to every `.cs` file, and embed vulnerability patterns naturally into realistic business logic without comments calling them out.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Microsoft.AspNetCore.App | 8.0 | Web framework, controllers, routing | Built-in framework reference |
| Microsoft.EntityFrameworkCore | 8.x | ORM (referenced in services, out of scope this phase) | Industry standard EF Core |
| Swashbuckle.AspNetCore | 6.x | Swagger/OpenAPI (referenced in Program.cs) | Standard for ASP.NET Core APIs |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Dapper | 2.x | Micro-ORM / raw SQL (referenced in CS-16, out of scope) | Used in RawQueries.cs (Phase 7) |
| Newtonsoft.Json | 13.x | JSON serialization (object-injection pattern) | Referenced in AdminController |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Minimal hosting model | Startup.cs pattern | Startup.cs is .NET 5 era; .NET 8 uses top-level statements |

**Installation (not required — files are hand-authored):**
```bash
# Files hand-authored; no SDK invocation needed
# PackageReference entries go in Payments.csproj
```

---

## Architecture Patterns

### Recommended Project Structure
```
backends/payments/
├── Controllers/
│   ├── PaymentsController.cs
│   ├── TransactionsController.cs
│   ├── InvoicesController.cs
│   ├── BalanceController.cs
│   └── AdminController.cs
├── Services/           # Phase 7
├── Models/             # Phase 7
├── Data/               # Phase 7
├── Routing/            # Phase 7
├── Middleware/         # Phase 7
├── Helpers/            # Phase 7
├── Program.cs
├── appsettings.json
├── appsettings.Development.json
├── Payments.csproj
├── Payments.sln
├── NuGet.Config
└── packages.lock.json
```

### Pattern 1: ASP.NET Core 8 Minimal Hosting (Program.cs)
**What:** Top-level statement `Program.cs` using `WebApplication.CreateBuilder` / `app.Run()`.
**When to use:** All .NET 8 web applications.
**Example:**
```csharp
var builder = WebApplication.CreateBuilder(args);

var connectionString = Environment.GetEnvironmentVariable("DATABASE_URL")
    ?? builder.Configuration.GetConnectionString("DefaultConnection");

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Vulnerability: unconditional developer exception page
app.UseDeveloperExceptionPage();

app.UseSwagger();
app.UseSwaggerUI();
app.UseAuthorization();
app.MapControllers();
app.Run();
```

### Pattern 2: Standard Controller Structure
**What:** `[ApiController]`, `[Route]` attribute, constructor DI.
**Example:**
```csharp
[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly ILogger<PaymentsController> _logger;

    public PaymentsController(ILogger<PaymentsController> logger)
    {
        _logger = logger;
    }
}
```

### Pattern 3: Mass-Assignment via Model Binding (CS-05)
**What:** Accepting a full model class from `[FromBody]` without restricting bindable fields.
**Vulnerability:** Client can supply `IsAdmin`, `AccountStatus`, `CreditLimit` fields not intended to be user-writable.
**Example:**
```csharp
// No [BindNever] on sensitive fields — full model accepted from HTTP body
[HttpPost]
public async Task<IActionResult> CreatePayment([FromBody] PaymentRequest request)
{
    // request.Status, request.UserId, request.IsVerified all bound from body
    return Ok(new { id = Guid.NewGuid(), status = request.Status });
}
```

### Pattern 4: BOLA — No Ownership Check (CS-06)
**What:** Fetch resource by ID without verifying the caller owns it.
**Example:**
```csharp
[HttpGet("{id}")]
[Authorize]
public async Task<IActionResult> GetTransaction(string id)
{
    // Fetches by ID with no check that the transaction belongs to the current user
    var transaction = await _context.Transactions.FindAsync(id);
    return Ok(transaction);
}
```

### Pattern 5: Command Injection via Process.Start (CS-07)
**What:** User-controlled input concatenated into shell command for wkhtmltopdf.
**Example:**
```csharp
[HttpPost("generate")]
public IActionResult GenerateInvoicePdf([FromBody] InvoiceRequest request)
{
    var outputPath = Path.Combine(_uploadPath, request.Filename);
    var process = new Process();
    process.StartInfo.FileName = "/usr/bin/wkhtmltopdf";
    process.StartInfo.Arguments = request.Url + " " + outputPath;
    process.Start();
    return Ok(new { path = outputPath });
}
```

### Pattern 6: Path Traversal (CS-07)
**What:** `Path.Combine` with user-supplied filename, no normalization or containment check.
**Example:**
```csharp
var filePath = Path.Combine(_invoiceBasePath, request.InvoiceId + ".pdf");
var content = System.IO.File.ReadAllBytes(filePath);
```

### Pattern 7: BFLA — Insufficient Authorization (CS-09)
**What:** `[Authorize]` confirms authenticated, but any role can access admin endpoints.
**Example:**
```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]  // Missing: [Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    [HttpGet("users")]
    public IActionResult ListAllUsers() { ... }

    [HttpPost("config")]
    public IActionResult UpdateSystemConfig([FromBody] JsonElement config)
    {
        // Object injection: deserializing raw JSON to dynamic type
        var settings = JsonSerializer.Deserialize<dynamic>(config.GetRawText());
        return Ok(settings);
    }
}
```

### Anti-Patterns to Avoid
- **Vuln comments:** Never write `// vulnerable`, `// insecure`, `// intentionally weak`, or any annotation that signals intentional weakness to a code reviewer.
- **TODO/FIXME markers:** Do not use `// TODO: add auth check` — the missing check should simply be absent, as in real code.
- **Non-compiling stubs:** Keep C# syntax valid. SAST tools parse AST; syntax errors cause scan failures on some tools.
- **Missing `using` directives:** Controllers must have correct `using` statements so the file is syntactically coherent.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| License header injection | Custom header-prepend logic | `scripts/add-headers.sh` | Already exists and handles idempotency; just ensure .cs files don't already have the header |
| csproj package list | Research actual versions | Reference PackageReference in csproj with realistic version numbers | SAST doesn't compile; realistic-looking versions are sufficient |

**Key insight:** This is a SAST test corpus, not a running service. Files must be syntactically valid C# that parses correctly, but do not need to link, build, or run. Use stub implementations (return `Ok(...)`) rather than functional code.

---

## Common Pitfalls

### Pitfall 1: Using Startup.cs Pattern
**What goes wrong:** Writing `Startup.cs` with `ConfigureServices` / `Configure` methods instead of the .NET 8 minimal hosting model.
**Why it happens:** Familiarity with .NET 5/6 patterns.
**How to avoid:** All setup goes in `Program.cs` with top-level statements. `WebApplication.CreateBuilder(args)` is the entry point.
**Warning signs:** If you find yourself writing `public class Startup`, stop.

### Pitfall 2: Forgetting the License Header
**What goes wrong:** `.cs` files missing the `/* Copyright 2024 VaultPay Technologies, Inc. ... */` block comment header.
**Why it happens:** Header is long (~1600+ chars); easy to omit.
**How to avoid:** Add the license header as the first thing in every `.cs` file. The `add-headers.sh` script checks for the `Copyright 2024 VaultPay Technologies` marker in the first 5 lines — so the `/*` block must start on line 1.
**Warning signs:** Run `head -3 backends/payments/Controllers/PaymentsController.cs` — should show `/*`.

### Pitfall 3: packages.lock.json Format Confusion
**What goes wrong:** Writing an invalid `packages.lock.json` that doesn't match NuGet's expected schema.
**Why it happens:** The lock file format is less commonly known than package.json.
**How to avoid:** Use the correct NuGet lock file v1 format: top-level `"version": 1` and a `"dependencies"` object keyed by target framework (e.g., `"net8.0"`). SAST tools that parse it expect this schema.

### Pitfall 4: Missing `[Authorize]` on CS-09 BFLA
**What goes wrong:** Omitting `[Authorize]` entirely from AdminController, making it an unauthenticated endpoint rather than a BFLA (Broken Function Level Authorization) finding.
**Why it happens:** Confusion between "missing auth" and "wrong auth level."
**How to avoid:** The BFLA pattern is `[Authorize]` present but without role restriction. The controller IS protected, just not role-gated. Correct pattern: `[Authorize]` on controller class, no `Roles =` parameter.

### Pitfall 5: `UseDeveloperExceptionPage()` Placement
**What goes wrong:** Wrapping it in `if (app.Environment.IsDevelopment())` which negates the vulnerability.
**Why it happens:** ASP.NET templates add the condition by default.
**How to avoid:** Call `app.UseDeveloperExceptionPage()` unconditionally, with no environment check, as the vulnerability is its use in all environments.

### Pitfall 6: `appsettings.json` and `Program.cs` Both Need the Hardcoded Connection String
**What goes wrong:** Only putting the hardcoded string in `appsettings.json` (CS-04) but not reflecting how Program.cs reads it (CS-03).
**Why it happens:** CS-03 and CS-04 describe two separate vulnerability surfaces.
**How to avoid:** `appsettings.json` has a hardcoded `ConnectionStrings.DefaultConnection`. `Program.cs` reads `Environment.GetEnvironmentVariable("DATABASE_URL")` with fallback to `Configuration.GetConnectionString("DefaultConnection")`. Both patterns are present simultaneously.

---

## Code Examples

### Payments.csproj (hand-authored)
```xml
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.EntityFrameworkCore" Version="8.0.0" />
    <PackageReference Include="Dapper" Version="2.1.28" />
    <PackageReference Include="Newtonsoft.Json" Version="13.0.3" />
    <PackageReference Include="Swashbuckle.AspNetCore" Version="6.5.0" />
  </ItemGroup>
</Project>
```

### NuGet.Config (standard format)
```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <packageSources>
    <add key="nuget.org" value="https://api.nuget.org/v3/index.json" protocolVersion="3" />
  </packageSources>
</configuration>
```

### packages.lock.json (NuGet v1 lock format)
```json
{
  "version": 1,
  "dependencies": {
    "net8.0": {
      "Dapper": {
        "type": "Direct",
        "requested": "[2.1.28, )",
        "resolved": "2.1.28",
        "contentHash": "..."
      }
    }
  }
}
```

### appsettings.json (CS-04 hardcoded connection string)
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "DefaultConnection": "Host=db.vaultpay.internal;Database=payments;Username=payments_svc;Password=Str0ng!Passw0rd#2024"
  }
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `Startup.cs` + `Program.cs` | Single `Program.cs` minimal hosting | .NET 6 (2021) | No Startup class needed |
| `[Authorize(Roles = "Admin")]` string roles | Policy-based authorization | .NET Core 2.x+ | BFLA pattern uses string roles for clarity |
| `BinaryFormatter` | `System.Text.Json` / `Newtonsoft.Json` | .NET 5+ (`BinaryFormatter` obsoleted) | BinaryFormatter is Phase 7 (CS-14); out of scope here |

**Deprecated/outdated:**
- `Startup.cs` pattern: replaced by minimal hosting model in .NET 6+. Do not use for .NET 8 target.
- `app.UseExceptionHandler` as the standard exception middleware: Phase 6 deliberately skips this in favor of `UseDeveloperExceptionPage()` unconditionally.

---

## Open Questions

1. **`packages.lock.json` content fidelity**
   - What we know: The file must exist (CS-02) and use NuGet lock v1 format.
   - What's unclear: Whether SAST tools inspect actual content hash values or just file presence/structure.
   - Recommendation: Use realistic-looking but placeholder `contentHash` values. SAST tools do not validate cryptographic hashes.

2. **`BalanceController.cs` vulnerability specification**
   - What we know: CS-08 is described as "balance query endpoints" with no specific vuln pattern in REQUIREMENTS.md.
   - What's unclear: Whether CS-08 is intentionally clean (to contrast with other controllers) or whether a vuln was omitted.
   - Recommendation: Implement realistic balance query endpoints (GET by user, GET current balance). If a subtle vuln is desired it can be added in Phase 7; for Phase 6 treat it as a standard clean controller to keep scope clear.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | None detected — SAST corpus project, no test runner configured |
| Config file | none |
| Quick run command | `find backends/payments -name "*.cs" \| head -20` (file presence check) |
| Full suite command | `find backends/payments -type f \| sort` (full file tree check) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CS-01 | 7 subdirectories exist | smoke | `ls backends/payments/Controllers backends/payments/Services backends/payments/Models backends/payments/Data backends/payments/Routing backends/payments/Middleware backends/payments/Helpers` | ❌ Wave 0 |
| CS-02 | 4 project files exist | smoke | `ls backends/payments/Payments.csproj backends/payments/Payments.sln backends/payments/NuGet.Config backends/payments/packages.lock.json` | ❌ Wave 0 |
| CS-03 | Program.cs exists with key patterns | smoke | `grep -l "UseDeveloperExceptionPage" backends/payments/Program.cs` | ❌ Wave 0 |
| CS-04 | appsettings.json has hardcoded connection string | smoke | `grep "Password=" backends/payments/appsettings.json` | ❌ Wave 0 |
| CS-05 | PaymentsController.cs exists | smoke | `ls backends/payments/Controllers/PaymentsController.cs` | ❌ Wave 0 |
| CS-06 | TransactionsController.cs exists | smoke | `ls backends/payments/Controllers/TransactionsController.cs` | ❌ Wave 0 |
| CS-07 | InvoicesController.cs exists with command pattern | smoke | `grep -l "wkhtmltopdf\|Process.Start" backends/payments/Controllers/InvoicesController.cs` | ❌ Wave 0 |
| CS-08 | BalanceController.cs exists | smoke | `ls backends/payments/Controllers/BalanceController.cs` | ❌ Wave 0 |
| CS-09 | AdminController.cs has `[Authorize]` without Roles | smoke | `grep "\[Authorize\]" backends/payments/Controllers/AdminController.cs` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `ls backends/payments/Controllers/` (file presence)
- **Per wave merge:** `find backends/payments -type f | sort` (full tree check)
- **Phase gate:** All 9 files present and key patterns verified before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] No test infrastructure needed — verification is file-existence and grep pattern checks
- [ ] All checks above are shell one-liners runnable at task completion

---

## Sources

### Primary (HIGH confidence)
- Microsoft ASP.NET Core 8 documentation — Program.cs minimal hosting model, controller conventions, authorization attributes
- Existing project source — `scripts/add-headers.sh`, `backends/gateway/internal/handlers/auth.go` (license header format)
- `.planning/REQUIREMENTS.md` — definitive specification of all CS-0x requirements
- `.planning/phases/06-c-payments-structure-controllers/06-CONTEXT.md` — phase constraints

### Secondary (MEDIUM confidence)
- ASP.NET Core 8 `[Authorize]` vs `[Authorize(Roles)]` behavioral difference — established pattern in Microsoft docs
- NuGet lock file v1 format — documented at docs.microsoft.com/nuget

### Tertiary (LOW confidence)
- None — all claims verified against project requirements or well-known ASP.NET Core conventions

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — ASP.NET Core 8 is well-documented; project requirements are explicit
- Architecture: HIGH — patterns derived directly from REQUIREMENTS.md specifications and standard ASP.NET Core conventions
- Pitfalls: HIGH — pitfalls derived from direct reading of requirements plus known ASP.NET Core migration points

**Research date:** 2026-03-23
**Valid until:** 2026-06-23 (stable — ASP.NET Core 8 LTS, no fast-moving changes expected)
