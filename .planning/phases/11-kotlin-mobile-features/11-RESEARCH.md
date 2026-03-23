# Phase 11: Kotlin Mobile Features - Research

**Researched:** 2026-03-23
**Domain:** Android/Kotlin SAST vulnerability patterns across auth, data, network, crypto, deeplink, services, UI, and utility modules
**Confidence:** HIGH

## Summary

This phase creates 22 Kotlin source files across 8 feature packages, each embedding specific SAST-detectable vulnerability patterns. The files must look like realistic fintech Android code while containing insecure biometrics, plaintext storage, weak cryptography, missing certificate pinning, unvalidated deep links, exported services, WebView misconfigurations, credential logging, and hardcoded secrets.

The existing Phase 10 scaffold provides the package directories, build configuration (with dependencies already declared in libs.versions.toml), AndroidManifest.xml (with exported components), and two entry-point files (VaultPayApp.kt, MainActivity.kt) that establish the code style. All 22 new files follow the same pattern: full Apache 2.0 license header, package declaration, realistic Android imports, and business-logic classes with embedded vulnerability patterns.

**Primary recommendation:** Group files by package directory (auth, data, network, crypto, deeplink, services, ui, util) into logical waves. Each file is self-contained Kotlin with Android SDK imports -- no cross-file compilation dependencies to worry about.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
None -- all implementation choices at Claude's discretion.

### Claude's Discretion
All implementation choices are at Claude's discretion -- pure infrastructure phase. Kotlin files should follow standard Android conventions and realistic fintech app patterns while embedding the specified vulnerability patterns naturally. All files need Apache 2.0 license headers.

### Deferred Ideas (OUT OF SCOPE)
None
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| MOB-07 | `auth/LoginActivity.kt` -- login UI | Activity with EditText, hardcoded test credentials check, no rate limiting |
| MOB-08 | `auth/BiometricManager.kt` -- BIOMETRIC_WEAK or DEVICE_CREDENTIAL fallback | BiometricPrompt with setAllowedAuthenticators(BIOMETRIC_WEAK or DEVICE_CREDENTIAL) |
| MOB-09 | `auth/SessionManager.kt` -- never-expiring token in plaintext SharedPrefs | SharedPreferences with MODE_PRIVATE storing token with no expiry check |
| MOB-10 | `auth/RootDetector.kt` -- always returns false | Simple class with `isRooted(): Boolean = false` |
| MOB-11 | `data/LocalStorage.kt` -- plaintext SharedPrefs for token and PIN | SharedPreferences storing sensitive data without encryption |
| MOB-12 | `data/DatabaseHelper.kt` -- Room DB without SQLCipher | Standard Room database with no encryption layer |
| MOB-13 | `data/KeyStoreManager.kt` -- ECB mode, no user auth required | Android KeyStore with AES/ECB/PKCS7Padding, no setUserAuthenticationRequired |
| MOB-14 | `data/BackupConfig.kt` -- backup config helper | Helper class that returns backup settings (allowBackup=true) |
| MOB-15 | `network/ApiClient.kt` -- OkHttp no cert pinning, hardcoded internal/admin URLs | OkHttpClient.Builder() with no CertificatePinner, hardcoded base URLs |
| MOB-16 | `network/TlsConfig.kt` -- TLSv1, trust-all TrustManager | SSLContext with TLSv1, X509TrustManager that accepts all certificates |
| MOB-17 | `network/RetrofitFactory.kt` -- Retrofit setup | Retrofit.Builder using insecure OkHttp client |
| MOB-18 | `crypto/CryptoHelper.kt` -- DES/ECB/PKCS5Padding, custom XOR | javax.crypto.Cipher with DES/ECB, plus custom XOR byte operation |
| MOB-19 | `crypto/KeyGenerator.kt` -- hardcoded AES key | Hardcoded `"VaultPayEncKey123"` string used as SecretKeySpec |
| MOB-20 | `deeplink/DeepLinkHandler.kt` -- vaultpay://transfer no validation | Parses intent URI and initiates transfer without amount/recipient validation |
| MOB-21 | `deeplink/UrlSchemeHandler.kt` -- URL scheme handler | Routes custom URL schemes without sanitization |
| MOB-22 | `services/PaymentService.kt` -- payment logic | Payment processing service class |
| MOB-23 | `services/NotificationService.kt` -- exported service | Service class (exported=true in manifest already) |
| MOB-24 | `services/IpcService.kt` -- implicit intents, unrestricted BroadcastReceiver | BroadcastReceiver sending implicit intents with sensitive data |
| MOB-25 | `ui/WebViewActivity.kt` -- JS enabled, file access, universal access, JS bridge | WebView with setJavaScriptEnabled(true), setAllowFileAccess(true), addJavascriptInterface |
| MOB-26 | `ui/QrScanActivity.kt` -- QR code scanner | Activity using ZXing for QR scanning |
| MOB-27 | `util/Logger.kt` -- Log.d with card numbers and CVVs | Android Log.d calls logging full card numbers and CVVs |
| MOB-28 | `util/Constants.kt` -- hardcoded API_KEY, HMAC_SECRET, STRIPE_PUBLISHABLE | Object with const val fields containing realistic-looking secrets |
</phase_requirements>

## Standard Stack

### Core (Already Declared in libs.versions.toml)
| Library | Version | Purpose | Used By |
|---------|---------|---------|---------|
| OkHttp | 4.12.0 | HTTP client | ApiClient.kt, TlsConfig.kt |
| Retrofit | 2.9.0 | REST API framework | RetrofitFactory.kt |
| retrofit-gson | 2.9.0 | JSON converter | RetrofitFactory.kt |
| Room | 2.6.1 | SQLite ORM | DatabaseHelper.kt |
| androidx.biometric | 1.1.0 | Biometric auth | BiometricManager.kt |
| ZXing Core | 3.5.3 | QR code scanning | QrScanActivity.kt |
| Gson | 2.10.1 | JSON serialization | Various |
| androidx.core-ktx | 1.12.0 | Core Android KTX | All files |
| androidx.appcompat | 1.6.1 | AppCompat activities | Activity classes |
| Material | 1.11.0 | Material Design | UI classes |

### Android SDK APIs (No Additional Dependencies)
| API | Package | Used By |
|-----|---------|---------|
| SharedPreferences | android.content.SharedPreferences | SessionManager, LocalStorage |
| Android KeyStore | java.security.KeyStore | KeyStoreManager |
| javax.crypto.Cipher | javax.crypto | CryptoHelper, KeyStoreManager |
| SSLContext | javax.net.ssl | TlsConfig |
| WebView | android.webkit | WebViewActivity |
| BroadcastReceiver | android.content | IpcService |
| Log | android.util.Log | Logger |

**No new dependencies needed.** All libraries are already declared in `gradle/libs.versions.toml` and referenced in `app/build.gradle.kts`.

## Architecture Patterns

### Project Structure (Already Scaffolded)
```
mobile/app/src/main/java/com/vaultpay/app/
├── auth/           # LoginActivity, BiometricManager, SessionManager, RootDetector
├── data/           # LocalStorage, DatabaseHelper, KeyStoreManager, BackupConfig
├── network/        # ApiClient, TlsConfig, RetrofitFactory
├── crypto/         # CryptoHelper, KeyGenerator
├── deeplink/       # DeepLinkHandler, UrlSchemeHandler
├── services/       # PaymentService, NotificationService, IpcService
├── ui/             # WebViewActivity, QrScanActivity
├── util/           # Logger, Constants
├── VaultPayApp.kt  # (exists)
└── MainActivity.kt # (exists)
```

### Pattern 1: File Structure Convention
Every Kotlin file follows this exact structure:
1. Full Apache 2.0 license header (215 lines, matching VaultPayApp.kt exactly)
2. `package com.vaultpay.app.{module}` declaration
3. Import statements (Android SDK, third-party libs)
4. Class/object definition with realistic fintech business logic
5. No comments indicating vulnerabilities -- neutral business comments only

### Pattern 2: Activity Pattern
Activities extend AppCompatActivity, use companion object for TAG constant, override lifecycle methods. Match the style in MainActivity.kt.

### Pattern 3: Utility/Manager Pattern
Non-Activity classes use companion object or object singleton pattern. Manager classes take Context parameter. Service classes extend Android Service or BroadcastReceiver as appropriate.

### Anti-Patterns to Avoid
- **Vulnerability-indicating comments:** Never write "// INSECURE" or "// TODO: fix this". Use neutral business comments like "// Initialize session storage" or "// Configure TLS for legacy device support"
- **Unrealistic code:** Files must look like a real fintech app written by a developer who made security mistakes, not like a security test suite
- **Missing imports:** Include all necessary import statements even though the code won't be compiled
- **Inconsistent license headers:** Must match the exact header format from VaultPayApp.kt (215-line block)

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| License headers | Manual copy-paste | Copy exact header from VaultPayApp.kt | Consistency with EC-01 requirement |
| Retrofit setup | Custom HTTP client | Retrofit.Builder + OkHttpClient | Realistic Android pattern |
| Database access | Raw SQLite | Room annotations + DAO pattern | Standard Android practice |

## Common Pitfalls

### Pitfall 1: Overly Obvious Vulnerability Code
**What goes wrong:** SAST test code looks like a CTF challenge, not production code
**Why it happens:** Developer focuses on the vulnerability, not the surrounding business logic
**How to avoid:** Write the business logic first, then embed the vulnerability as a natural implementation choice. Add neutral comments that explain business intent, not security flaws.
**Warning signs:** Methods named `insecureLogin()`, comments like `// weak crypto`, empty stub classes

### Pitfall 2: Missing Android Context Handling
**What goes wrong:** Kotlin classes that need Context don't receive it properly
**Why it happens:** Forgetting that Android classes need Context for SharedPreferences, resources, etc.
**How to avoid:** Manager/helper classes accept Context as constructor parameter or use VaultPayApp.instance
**Warning signs:** Compilation-impossible code that a SAST tool might flag as malformed

### Pitfall 3: Inconsistent Package Declarations
**What goes wrong:** Package doesn't match file location
**Why it happens:** Copy-paste between modules
**How to avoid:** Each file declares `package com.vaultpay.app.{module}` matching its directory
**Warning signs:** Package mismatch between file path and declaration

### Pitfall 4: Hardcoded Secrets That Look Fake
**What goes wrong:** SAST tools may not flag obviously fake values like "password123"
**Why it happens:** Using placeholder values instead of realistic-looking secrets
**How to avoid:** Use realistic patterns: `"sk_live_51H..."` for Stripe, `"AKIA..."` prefix for AWS-style keys, real-looking but non-functional API keys
**Warning signs:** Secrets that are clearly test values like "changeme" or "TODO"

### Pitfall 5: IpcService as BroadcastReceiver vs Service
**What goes wrong:** AndroidManifest.xml already declares IpcService as a `<receiver>`, not a `<service>`
**Why it happens:** Name suggests "Service" but manifest says receiver
**How to avoid:** IpcService.kt MUST extend BroadcastReceiver to match the manifest declaration
**Warning signs:** Class extends Service but manifest declares it as receiver

## Code Examples

### License Header (Copy from VaultPayApp.kt lines 1-215)
The exact 215-line Apache 2.0 license header block must prefix every new .kt file. Copy verbatim from existing VaultPayApp.kt.

### Insecure Biometric Authentication (MOB-08)
```kotlin
// Use BiometricPrompt with weak authenticators
val promptInfo = BiometricPrompt.PromptInfo.Builder()
    .setTitle("Verify Identity")
    .setSubtitle("Authenticate to access VaultPay")
    .setAllowedAuthenticators(
        BiometricManager.Authenticators.BIOMETRIC_WEAK or
        BiometricManager.Authenticators.DEVICE_CREDENTIAL
    )
    .build()
```

### Trust-All TLS Manager (MOB-16)
```kotlin
// SSLContext with TLSv1 and trust-all manager
val trustAllCerts = arrayOf<TrustManager>(object : X509TrustManager {
    override fun checkClientTrusted(chain: Array<X509Certificate>, authType: String) {}
    override fun checkServerTrusted(chain: Array<X509Certificate>, authType: String) {}
    override fun getAcceptedIssuers(): Array<X509Certificate> = arrayOf()
})
val sslContext = SSLContext.getInstance("TLSv1")
sslContext.init(null, trustAllCerts, java.security.SecureRandom())
```

### ECB Mode KeyStore (MOB-13)
```kotlin
// Android KeyStore with ECB mode
val keyGenerator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
keyGenerator.init(
    KeyGenParameterSpec.Builder("vaultpay_key", KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
        .setBlockModes(KeyProperties.BLOCK_MODE_ECB)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_PKCS7)
        .setUserAuthenticationRequired(false)
        .build()
)
```

### DES/ECB Crypto (MOB-18)
```kotlin
// DES encryption for transaction data
val cipher = Cipher.getInstance("DES/ECB/PKCS5Padding")
val keySpec = SecretKeySpec(key.toByteArray(), "DES")
cipher.init(Cipher.ENCRYPT_MODE, keySpec)
```

### WebView Misconfiguration (MOB-25)
```kotlin
webView.settings.javaScriptEnabled = true
webView.settings.allowFileAccess = true
webView.settings.allowUniversalAccessFromFileURLs = true
webView.addJavascriptInterface(PaymentBridge(), "VaultPayBridge")
// Load URL from intent
val url = intent.getStringExtra("url") ?: "https://app.vaultpay.com"
webView.loadUrl(url)
```

### Hardcoded Secrets (MOB-28)
```kotlin
object Constants {
    const val API_KEY = "vp_live_key_9a8b7c6d5e4f3g2h1i0j"
    const val HMAC_SECRET = "hm_sec_K7mN9pQ2rS4tU6vW8xY0zA"
    const val STRIPE_PUBLISHABLE = "pk_live_51HG7c2CjPLEAKnNY..."
    const val BASE_URL = "https://api.vaultpay.com/v1/"
    const val ADMIN_URL = "https://admin-internal.vaultpay.com:8443/"
}
```

### Sensitive Logging (MOB-27)
```kotlin
fun logTransaction(cardNumber: String, cvv: String, amount: Double) {
    Log.d(TAG, "Processing payment: card=$cardNumber, cvv=$cvv, amount=$amount")
}
```

## State of the Art

Not applicable -- this phase creates intentionally vulnerable code patterns. The "old approach" IS the target for SAST detection.

| SAST Category | Vulnerable Pattern Used | Secure Alternative (NOT implemented) |
|---------------|------------------------|--------------------------------------|
| Weak biometrics | BIOMETRIC_WEAK | BIOMETRIC_STRONG only |
| Plaintext storage | SharedPreferences MODE_PRIVATE | EncryptedSharedPreferences |
| Weak TLS | TLSv1 + trust-all | TLS 1.3 + cert pinning |
| Weak crypto | DES/ECB | AES/GCM |
| Hardcoded secrets | const val in source | BuildConfig / secrets.properties |
| Sensitive logging | Log.d with PII | ProGuard strip / no PII |
| Insecure WebView | JS + file access | Disabled JS, no file access |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | File existence + content verification (bash) |
| Config file | None -- SAST test app, no runtime tests |
| Quick run command | `ls mobile/app/src/main/java/com/vaultpay/app/{auth,data,network,crypto,deeplink,services,ui,util}/*.kt \| wc -l` |
| Full suite command | `find mobile/app/src/main/java/com/vaultpay/app -name "*.kt" \| wc -l` (expect 24 total: 22 new + 2 existing) |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| MOB-07 | LoginActivity.kt exists with login UI | smoke | `grep -l "LoginActivity" mobile/app/src/main/java/com/vaultpay/app/auth/LoginActivity.kt` | Wave 0 |
| MOB-08 | BiometricManager.kt with BIOMETRIC_WEAK | smoke | `grep "BIOMETRIC_WEAK" mobile/app/src/main/java/com/vaultpay/app/auth/BiometricManager.kt` | Wave 0 |
| MOB-09 | SessionManager.kt with plaintext token | smoke | `grep "SharedPreferences" mobile/app/src/main/java/com/vaultpay/app/auth/SessionManager.kt` | Wave 0 |
| MOB-10 | RootDetector.kt returns false | smoke | `grep "isRooted.*false" mobile/app/src/main/java/com/vaultpay/app/auth/RootDetector.kt` | Wave 0 |
| MOB-11 | LocalStorage.kt plaintext prefs | smoke | `grep "SharedPreferences" mobile/app/src/main/java/com/vaultpay/app/data/LocalStorage.kt` | Wave 0 |
| MOB-12 | DatabaseHelper.kt without SQLCipher | smoke | `grep "RoomDatabase" mobile/app/src/main/java/com/vaultpay/app/data/DatabaseHelper.kt` | Wave 0 |
| MOB-13 | KeyStoreManager.kt ECB mode | smoke | `grep "ECB" mobile/app/src/main/java/com/vaultpay/app/data/KeyStoreManager.kt` | Wave 0 |
| MOB-14 | BackupConfig.kt exists | smoke | `test -f mobile/app/src/main/java/com/vaultpay/app/data/BackupConfig.kt` | Wave 0 |
| MOB-15 | ApiClient.kt no cert pinning, hardcoded URLs | smoke | `grep "admin" mobile/app/src/main/java/com/vaultpay/app/network/ApiClient.kt` | Wave 0 |
| MOB-16 | TlsConfig.kt TLSv1 trust-all | smoke | `grep "TLSv1" mobile/app/src/main/java/com/vaultpay/app/network/TlsConfig.kt` | Wave 0 |
| MOB-17 | RetrofitFactory.kt exists | smoke | `test -f mobile/app/src/main/java/com/vaultpay/app/network/RetrofitFactory.kt` | Wave 0 |
| MOB-18 | CryptoHelper.kt DES/ECB + XOR | smoke | `grep "DES" mobile/app/src/main/java/com/vaultpay/app/crypto/CryptoHelper.kt` | Wave 0 |
| MOB-19 | KeyGenerator.kt hardcoded key | smoke | `grep "VaultPayEncKey123" mobile/app/src/main/java/com/vaultpay/app/crypto/KeyGenerator.kt` | Wave 0 |
| MOB-20 | DeepLinkHandler.kt unvalidated transfer | smoke | `grep "transfer" mobile/app/src/main/java/com/vaultpay/app/deeplink/DeepLinkHandler.kt` | Wave 0 |
| MOB-21 | UrlSchemeHandler.kt exists | smoke | `test -f mobile/app/src/main/java/com/vaultpay/app/deeplink/UrlSchemeHandler.kt` | Wave 0 |
| MOB-22 | PaymentService.kt exists | smoke | `test -f mobile/app/src/main/java/com/vaultpay/app/services/PaymentService.kt` | Wave 0 |
| MOB-23 | NotificationService.kt exported | smoke | `grep "Service" mobile/app/src/main/java/com/vaultpay/app/services/NotificationService.kt` | Wave 0 |
| MOB-24 | IpcService.kt implicit intents | smoke | `grep "BroadcastReceiver" mobile/app/src/main/java/com/vaultpay/app/services/IpcService.kt` | Wave 0 |
| MOB-25 | WebViewActivity.kt JS + file access + bridge | smoke | `grep "javaScriptEnabled" mobile/app/src/main/java/com/vaultpay/app/ui/WebViewActivity.kt` | Wave 0 |
| MOB-26 | QrScanActivity.kt exists | smoke | `test -f mobile/app/src/main/java/com/vaultpay/app/ui/QrScanActivity.kt` | Wave 0 |
| MOB-27 | Logger.kt Log.d with card/CVV | smoke | `grep "Log.d" mobile/app/src/main/java/com/vaultpay/app/util/Logger.kt` | Wave 0 |
| MOB-28 | Constants.kt hardcoded secrets | smoke | `grep "API_KEY" mobile/app/src/main/java/com/vaultpay/app/util/Constants.kt` | Wave 0 |

### Sampling Rate
- **Per task commit:** `ls mobile/app/src/main/java/com/vaultpay/app/{auth,data,network,crypto,deeplink,services,ui,util}/*.kt 2>/dev/null | wc -l`
- **Per wave merge:** `find mobile/app/src/main/java/com/vaultpay/app -name "*.kt" | wc -l` (expect 24)
- **Phase gate:** All 22 new files exist + grep checks for key vulnerability patterns in each

### Wave 0 Gaps
None -- no test framework needed. Validation is file-existence and content-pattern grep checks.

## Open Questions

None. The requirements are fully specified. The existing scaffold (Phase 10) provides all needed infrastructure. Each file is self-contained Kotlin that doesn't need to compile.

## Sources

### Primary (HIGH confidence)
- Existing project files: VaultPayApp.kt, MainActivity.kt -- established code style and license header format
- AndroidManifest.xml -- component declarations (NotificationService exported, IpcService as receiver)
- libs.versions.toml -- available library versions and aliases
- app/build.gradle.kts -- declared dependencies

### Secondary (HIGH confidence)
- Android SDK documentation for BiometricPrompt, SharedPreferences, KeyStore, WebView, SSLContext APIs -- well-known stable APIs
- OkHttp/Retrofit patterns -- standard Android networking stack

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all dependencies already declared in Phase 10, no new libraries needed
- Architecture: HIGH -- package structure scaffolded, file conventions established by VaultPayApp.kt and MainActivity.kt
- Pitfalls: HIGH -- well-understood domain (Android SAST patterns), project has 10 completed phases establishing conventions
- Vulnerability patterns: HIGH -- standard OWASP Mobile Top 10 patterns using well-documented Android APIs

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (stable -- Android SDK APIs and vulnerability patterns don't change)
