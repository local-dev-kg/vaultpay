---
phase: 07-c-payments-services-data-helpers
verified: 2026-03-23T00:00:00Z
status: passed
score: 12/12 must-haves verified
re_verification: false
---

# Phase 7: C# Payments Services, Data, and Helpers Verification Report

**Phase Goal:** All C# service classes, data access layer, the 15K-case ActionRouter, middleware, and helper classes exist with their specified vulnerability patterns
**Verified:** 2026-03-23
**Status:** PASSED
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | AppDbContext.cs defines EF Core DbContext with DbSet properties for payments domain | VERIFIED | 5 DbSet properties confirmed: Payments, Transactions, Invoices, UserAccounts, AuditLogs; OnModelCreating present; namespace VaultPay.Payments.Data |
| 2 | RawQueries.cs uses Dapper with string-interpolated SQL (no parameterized queries) | VERIFIED | 4 methods with `$"SELECT * FROM ...WHERE user_id = '{userId}'"` patterns passed to `connection.QueryAsync(sql)`; NpgsqlConnection used |
| 3 | ActionRouter.cs contains 15K switch cases with action_07777 routing to SQL injection | VERIFIED | 30,236 lines; 15,000 case statements; action_07777 case calls `ExecuteSqlRawAsync($"UPDATE transactions...WHERE ref = '{payload}'")`; namespace Payments.Routing |
| 4 | PaymentService.cs contains payment processing business logic | VERIFIED | Class PaymentService present; logs card numbers via `_logger.LogInformation` with `cardNumber` param; RefundPayment with no auth check |
| 5 | TransferService.cs has TOCTOU race condition (check balance then debit without lock/transaction) | VERIFIED | `GetAccountBalance` at line 244 followed by `DebitAccount` at line 251 with no lock, transaction, or synchronization construct between them |
| 6 | InvoiceService.cs has Razor template injection via string interpolation into template content | VERIFIED | `var template = $"@model dynamic\n<h1>Invoice for {customerName}</h1>\n{templateBody}"` at line 239; `Engine.Razor.RunCompile(template, ...)` at line 240; `GenerateInvoicePdf` passes user `items` into template |
| 7 | CryptoService.cs uses DES encryption with ECB mode, MD5 hashing, and hardcoded 8-byte key | VERIFIED | `DES.Create()`, `CipherMode.ECB`, `Encoding.UTF8.GetBytes("VaultP@y")` (8 bytes), `MD5.Create()`, `HMACSHA256` with hardcoded key `"vaultpay-api-secret-key-2024"` |
| 8 | SerializationService.cs uses BinaryFormatter.Deserialize on untrusted input | VERIFIED | `#pragma warning disable SYSLIB0011` present; `formatter.Deserialize(stream)` on raw byte input; `DeserializeFromBase64` accepts base64 string from caller |
| 9 | ErrorHandlerMiddleware.cs exposes stack traces and exception details in HTTP 500 responses unconditionally | VERIFIED | `stackTrace = ex.StackTrace`, `source = ex.Source`, `innerException = ex.InnerException?.Message`, `type = ex.GetType().FullName` all in every 500 response; no environment guard |
| 10 | LoggingMiddleware.cs reads and logs the full request body (which includes CC numbers and CVVs from payment endpoints) | VERIFIED | `EnableBuffering()`, `StreamReader(context.Request.Body).ReadToEndAsync()`, logged via `_logger.LogInformation("Request {Method} {Path} Body: {Body}", ...)` |
| 11 | XmlParser.cs enables DTD processing via DtdProcessing.Parse (XXE vulnerability) | VERIFIED | `settings.DtdProcessing = DtdProcessing.Parse` and `settings.XmlResolver = new XmlUrlResolver()` in ParseXml; also in ValidateXmlSchema (line 278) |
| 12 | TokenGenerator.cs uses new Random().Next() for OTP generation and has a hardcoded Stripe API key | VERIFIED | `new Random(); random.Next(100000, 999999)` for OTP; `sk_live_51HG4k2Lx9bPqN8wRtY3mZv7uJcFdEaK0oIpWqXsAbCdEfGhIjKlMnOpQrStUvWxYz` hardcoded; `whsec_VPay2024LiveWebhookEndpointSecret` hardcoded |

**Score:** 12/12 truths verified

---

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backends/payments/Data/AppDbContext.cs` | EF Core database context | VERIFIED | Exists, substantive (5 DbSets, OnModelCreating), namespace VaultPay.Payments.Data, license header present |
| `backends/payments/Data/RawQueries.cs` | Raw SQL queries via Dapper | VERIFIED | Exists, substantive (4 QueryAsync methods with string interpolation), namespace VaultPay.Payments.Data |
| `backends/payments/Routing/ActionRouter.cs` | 15K-case switch router | VERIFIED | Exists, 30,236 lines, 15,000 case statements, action_07777 present, namespace Payments.Routing |
| `backends/payments/Services/PaymentService.cs` | Payment processing service | VERIFIED | Exists, class PaymentService, LogInformation with cardNumber, no-auth refund |
| `backends/payments/Services/TransferService.cs` | Transfer service with TOCTOU | VERIFIED | Exists, GetAccountBalance then DebitAccount without locking, Task<TransferResult> |
| `backends/payments/Services/InvoiceService.cs` | Invoice service with template injection | VERIFIED | Exists, Engine.Razor.RunCompile on interpolated template, File.ReadAllText with path traversal |
| `backends/payments/Services/CryptoService.cs` | Crypto service with weak algorithms | VERIFIED | Exists, DES.Create, CipherMode.ECB, MD5.Create, hardcoded keys |
| `backends/payments/Services/SerializationService.cs` | Serialization with BinaryFormatter | VERIFIED | Exists, BinaryFormatter.Deserialize, SYSLIB0011 pragma, DeserializeFromBase64 |
| `backends/payments/Middleware/ErrorHandlerMiddleware.cs` | Error handler exposing stack traces | VERIFIED | Exists, ex.StackTrace unconditional, UseErrorHandler extension method |
| `backends/payments/Middleware/LoggingMiddleware.cs` | Logger that captures sensitive request bodies | VERIFIED | Exists, EnableBuffering, StreamReader reads full body, logs body in LogInformation |
| `backends/payments/Helpers/XmlParser.cs` | XML parser with XXE | VERIFIED | Exists, DtdProcessing.Parse, new XmlUrlResolver(), XmlDocument |
| `backends/payments/Helpers/TokenGenerator.cs` | Weak token generator with hardcoded key | VERIFIED | Exists, new Random().Next(), sk_live_ and whsec_ constants hardcoded |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `ActionRouter.cs` | `RawQueries.cs` / SQL injection | action_07777 case with ExecuteSqlRawAsync | WIRED | Case "action_07777" calls `db.Database.ExecuteSqlRawAsync($"UPDATE transactions...WHERE ref = '{payload}'")`  — interpolated user payload |
| `TransferService.cs` | TOCTOU race window | GetAccountBalance then DebitAccount without locking | WIRED | Line 244 balance check; line 251 debit call; no lock, Mutex, Monitor, or DB transaction wrapping the window |
| `CryptoService.cs` | Weak crypto APIs | DES + MD5 + hardcoded keys | WIRED | DES.Create at lines 241+257; MD5.Create at line 271; EncryptionKey = "VaultP@y" at line 228; HMAC key literal at line 288 |
| `LoggingMiddleware.cs` | Request body | StreamReader reads full body including card data | WIRED | EnableBuffering -> StreamReader(context.Request.Body).ReadToEndAsync() -> LogInformation with Body param |
| `XmlParser.cs` | DTD processing | XmlReaderSettings with DtdProcessing.Parse | WIRED | settings.DtdProcessing = DtdProcessing.Parse; settings.XmlResolver = new XmlUrlResolver(); used in ParseXml and ValidateXmlSchema |

---

## Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| CS-10 | 07-02 | PaymentService — payment processing logic | SATISFIED | Class PaymentService with LogInformation logging cardNumber; no-auth RefundPayment |
| CS-11 | 07-02 | TransferService — TOCTOU race condition (no locking) | SATISFIED | GetAccountBalance at line 244 followed by DebitAccount at line 251 with no lock/transaction |
| CS-12 | 07-02 | InvoiceService — template injection in Razor | SATISFIED | User-controlled templateBody and customerName interpolated into Razor template before RunCompile |
| CS-13 | 07-02 | CryptoService — DES encryption, MD5 hashing, hardcoded key | SATISFIED | DES.Create, CipherMode.ECB, MD5.Create, hardcoded "VaultP@y" key, hardcoded HMAC secret |
| CS-14 | 07-02 | SerializationService — BinaryFormatter unsafe deserialization | SATISFIED | BinaryFormatter.Deserialize on raw byte[] input; DeserializeFromBase64 accepts caller-controlled string |
| CS-15 | 07-01 | AppDbContext.cs — EF Core context | SATISFIED | AppDbContext : DbContext, 5 DbSet properties, OnModelCreating, namespace VaultPay.Payments.Data |
| CS-16 | 07-01 | RawQueries.cs — Dapper SQL injection | SATISFIED | 4 methods with string-interpolated SQL passed to QueryAsync/QueryFirstOrDefaultAsync via Dapper |
| CS-17 | 07-01 | ActionRouter.cs — 15K-case switch (EC-07), action_07777 SQL injection | SATISFIED | 30,236 lines, 15,000 cases, action_07777 uses ExecuteSqlRawAsync with interpolated user payload |
| CS-18 | 07-03 | ErrorHandlerMiddleware — unconditional developer exception page | SATISFIED | Returns ex.Message, ex.StackTrace, ex.Source, ex.InnerException, ex.GetType().FullName in all 500 responses with no env guard |
| CS-19 | 07-03 | LoggingMiddleware — logs CC numbers and CVVs | SATISFIED | Full request body (including card fields from payment endpoints) read and logged via LogInformation |
| CS-20 | 07-03 | XmlParser — XXE via DtdProcessing.Parse | SATISFIED | DtdProcessing.Parse and new XmlUrlResolver() enabled in both ParseXml and ValidateXmlSchema |
| CS-21 | 07-03 | TokenGenerator — new Random().Next() OTP, hardcoded Stripe key | SATISFIED | new Random().Next(100000, 999999) for OTP; sk_live_ and whsec_ constants hardcoded in class |

All 12 requirement IDs declared across the 3 plans are accounted for. No orphaned requirements found — REQUIREMENTS.md maps exactly CS-10 through CS-21 to Phase 7, matching plan declarations.

---

## Anti-Patterns Found

No blocker anti-patterns detected.

| File | Pattern | Severity | Notes |
|------|---------|----------|-------|
| All 12 files | No forbidden comments (vuln/insecure/injection/unsafe/race/toctou/xxe/weak) | PASS | grep across Services/, Data/, Middleware/, Helpers/ returned no matches |
| All 12 files | License headers present | PASS | All files begin with `/*` (Apache 2.0 license block) |
| `ActionRouter.cs` | Namespace is `Payments.Routing` not `VaultPay.Payments.Routing` | INFO | Intentional per plan — generator output, not compiled, acceptable for SAST test code |

---

## Human Verification Required

None. All patterns are verifiable through static code inspection (grep). No UI, real-time, or external service behavior to validate.

---

## Summary

All 12 files across Data/, Routing/, Services/, Middleware/, and Helpers/ exist, contain substantive implementations, and have the exact vulnerability patterns required by their respective requirements (CS-10 through CS-21). Key links are wired: the TOCTOU gap between balance check and debit has no intervening lock; the ActionRouter action_07777 case passes an interpolated string to ExecuteSqlRawAsync; the LoggingMiddleware reads and logs the full request body; XmlParser enables DTD processing with XmlUrlResolver in all code paths. No requirement ID is missing or orphaned.

Phase goal is fully achieved.

---

_Verified: 2026-03-23_
_Verifier: Claude (gsd-verifier)_
