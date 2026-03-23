# Phase 10: Kotlin Mobile Structure & Config - Research

**Researched:** 2026-03-23
**Domain:** Android/Kotlin project scaffolding, Gradle KTS, AndroidManifest security misconfigurations, XML configs
**Confidence:** HIGH

## Summary

Phase 10 scaffolds the Android/Kotlin mobile app within the existing monorepo. The deliverables are purely structural: Gradle build files (KTS format with version catalog), AndroidManifest.xml with SAST-detectable insecure settings, XML configuration files (network security config, backup rules), and two Kotlin entry point files (Application subclass, MainActivity). No feature code is implemented -- that is Phase 11.

The critical SAST patterns in this phase are all configuration-level: `android:debuggable="true"`, `android:allowBackup="true"`, exported components without permissions, `cleartextTrafficPermitted="true"`, disabled minification/shrinking, and the `vaultpay://` deep link scheme registration. These are among the most commonly flagged Android SAST findings and must look like natural developer oversights.

**Primary recommendation:** Use modern Android conventions (Gradle KTS, version catalogs, AGP 8.x) to appear as a current real-world project. All insecure settings should be embedded naturally within otherwise standard configuration files.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
None -- all implementation choices are at Claude's discretion for this infrastructure phase.

### Claude's Discretion
All implementation choices are at Claude's discretion -- pure infrastructure phase. The Android app structure should follow standard Android project conventions while embedding the specified security misconfigurations naturally.

### Deferred Ideas (OUT OF SCOPE)
None
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| MOB-01 | Directory structure per spec -- `app/src/main/java/com/vaultpay/app/` with `auth/`, `data/`, `network/`, `crypto/`, `deeplink/`, `services/`, `ui/`, `util/` | Standard Android project structure section; package directories with `.gitkeep` or placeholder files |
| MOB-02 | `build.gradle.kts`, `settings.gradle.kts`, `gradle.lockfile`, `gradle/libs.versions.toml` all exist | Gradle KTS patterns section with exact file contents |
| MOB-03 | `app/build.gradle.kts` -- `isMinifyEnabled = false`, `isShrinkResources = false` | Build config patterns; release build type with minification disabled |
| MOB-04 | `app/src/main/AndroidManifest.xml` -- `debuggable=true`, `allowBackup=true`, exported services/receivers, `vaultpay://` scheme | AndroidManifest patterns section with all insecure attributes |
| MOB-05 | `app/src/main/res/xml/network_security_config.xml` -- `cleartextTrafficPermitted="true"` | Network security config XML pattern |
| MOB-06 | `app/src/main/res/xml/backup_rules.xml` -- includes all SharedPrefs | Backup rules XML pattern |
| MOB-29 | `VaultPayApp.kt`, `MainActivity.kt` -- app entry points | Kotlin entry point patterns with license headers |
</phase_requirements>

## Standard Stack

### Core
| Library/Tool | Version | Purpose | Why Standard |
|-------------|---------|---------|--------------|
| Android Gradle Plugin (AGP) | 8.2.2 | Build system | Current stable AGP for Kotlin Android projects |
| Kotlin | 2.0.21 | Language | Current stable Kotlin version |
| Gradle | 8.5 | Build runner | Compatible with AGP 8.2.x |
| compileSdk | 34 | Compile target | Android 14, current stable target |
| minSdk | 26 | Minimum support | Android 8.0, reasonable modern floor |
| targetSdk | 34 | Target API level | Matches compileSdk per best practice |

### Supporting (declared in version catalog for Phase 11)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| OkHttp | 4.12.0 | HTTP client | Network module (Phase 11) |
| Retrofit | 2.9.0 | REST client | Network module (Phase 11) |
| Room | 2.6.1 | Database | Data module (Phase 11) |
| AndroidX Core KTX | 1.12.0 | Kotlin extensions | Throughout app |
| AndroidX AppCompat | 1.6.1 | Backward compat | Activities |
| AndroidX Biometric | 1.1.0 | Biometric auth | Auth module (Phase 11) |
| Material | 1.11.0 | UI components | UI module (Phase 11) |
| ZXing | 3.5.3 | QR scanning | UI module (Phase 11) |

### Not Needed
| Thing | Why Not |
|-------|---------|
| Gradle wrapper JAR/scripts | SAST only scans source; wrapper scripts not needed (Out of Scope: "Mobile APK compilation") |
| Real Android SDK installation | No compilation needed; source-only SAST target |
| Kotlin compiler plugins | Not needed for source scaffolding |

## Architecture Patterns

### Recommended Project Structure
```
mobile/
├── build.gradle.kts                    # Root build file (plugin declarations only)
├── settings.gradle.kts                 # Project settings, module include
├── gradle.lockfile                     # Dependency lock file
├── gradle/
│   └── libs.versions.toml             # Version catalog
└── app/
    ├── build.gradle.kts               # App module build file (MOB-03)
    └── src/
        └── main/
            ├── AndroidManifest.xml    # MOB-04
            ├── java/
            │   └── com/
            │       └── vaultpay/
            │           └── app/
            │               ├── VaultPayApp.kt       # MOB-29
            │               ├── MainActivity.kt      # MOB-29
            │               ├── auth/                # Empty for Phase 11
            │               ├── data/                # Empty for Phase 11
            │               ├── network/             # Empty for Phase 11
            │               ├── crypto/              # Empty for Phase 11
            │               ├── deeplink/            # Empty for Phase 11
            │               ├── services/            # Empty for Phase 11
            │               ├── ui/                  # Empty for Phase 11
            │               └── util/                # Empty for Phase 11
            └── res/
                └── xml/
                    ├── network_security_config.xml  # MOB-05
                    └── backup_rules.xml             # MOB-06
```

### Pattern 1: Gradle Version Catalog (libs.versions.toml)
**What:** Centralized dependency version management in TOML format
**When to use:** All modern Android projects use this since Gradle 7.x+
**Example:**
```toml
[versions]
agp = "8.2.2"
kotlin = "2.0.21"
coreKtx = "1.12.0"
appcompat = "1.6.1"
material = "1.11.0"
okhttp = "4.12.0"
retrofit = "2.9.0"
room = "2.6.1"
biometric = "1.1.0"
zxing = "3.5.3"
gson = "2.10.1"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-appcompat = { group = "androidx.appcompat", name = "appcompat", version.ref = "appcompat" }
material = { group = "com.google.android.material", name = "material", version.ref = "material" }
okhttp = { group = "com.squareup.okhttp3", name = "okhttp", version.ref = "okhttp" }
retrofit = { group = "com.squareup.retrofit2", name = "retrofit", version.ref = "retrofit" }
retrofit-gson = { group = "com.squareup.retrofit2", name = "converter-gson", version.ref = "retrofit" }
room-runtime = { group = "androidx.room", name = "room-runtime", version.ref = "room" }
room-ktx = { group = "androidx.room", name = "room-ktx", version.ref = "room" }
biometric = { group = "androidx.biometric", name = "biometric", version.ref = "biometric" }
zxing = { group = "com.google.zxing", name = "core", version.ref = "zxing" }
gson = { group = "com.google.code.gson", name = "gson", version.ref = "gson" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
```

### Pattern 2: Root build.gradle.kts (Plugin Management Only)
**What:** Root build file declares plugins but does not apply them
**Example:**
```kotlin
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
}
```

### Pattern 3: settings.gradle.kts
**What:** Project settings with repository declarations and module inclusion
**Example:**
```kotlin
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "VaultPay"
include(":app")
```

### Pattern 4: App build.gradle.kts with Insecure Release Config (MOB-03)
**What:** App-level build file with minification explicitly disabled
**Key SAST patterns:** `isMinifyEnabled = false` and `isShrinkResources = false` in the release build type
**Example:**
```kotlin
plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
}

android {
    namespace = "com.vaultpay.app"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.vaultpay.app"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.material)
    implementation(libs.okhttp)
    implementation(libs.retrofit)
    implementation(libs.retrofit.gson)
    implementation(libs.room.runtime)
    implementation(libs.room.ktx)
    implementation(libs.biometric)
    implementation(libs.zxing)
    implementation(libs.gson)
}
```

### Anti-Patterns to Avoid
- **Vulnerability-indicating comments:** Never add comments like `// insecure` or `// TODO: enable minification`. All settings must look like intentional dev choices or oversights.
- **Unrealistic SDK versions:** Don't use SDK 21 (too old) or SDK 35 (too new/preview). SDK 34 is the current realistic target.
- **Missing version catalog:** Old-style `ext` blocks look dated. Use `libs.versions.toml` for a modern appearance.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Dependency versions | Hardcoded version strings in build.gradle.kts | Version catalog (libs.versions.toml) | Standard practice since Gradle 7.x; SAST tools expect this structure |
| Gradle lockfile | Empty or fake lock file | Realistic gradle.lockfile format | Lock files have a specific format with checksums |

## Common Pitfalls

### Pitfall 1: Wrong AndroidManifest Namespace
**What goes wrong:** Using wrong XML namespace for android attributes
**Why it happens:** Easy to forget the `android:` prefix or use wrong namespace URI
**How to avoid:** Always use `xmlns:android="http://schemas.android.com/apk/res/android"` and prefix all Android attributes

### Pitfall 2: Exported Components Without intent-filter
**What goes wrong:** SAST tools may not flag exported components that lack intent-filters
**Why it happens:** Components with intent-filters are implicitly exported (pre-Android 12), but for Android 12+ (targetSdk 31+), `android:exported` must be explicit
**How to avoid:** Explicitly set `android:exported="true"` on all services and receivers in the manifest, especially those with intent-filters

### Pitfall 3: network_security_config Not Referenced
**What goes wrong:** The XML file exists but has no effect because it is not referenced from AndroidManifest.xml
**Why it happens:** Forgetting to add `android:networkSecurityConfig="@xml/network_security_config"` to `<application>`
**How to avoid:** Always add the reference in the `<application>` tag

### Pitfall 4: License Headers on Kotlin Files
**What goes wrong:** Inconsistency with other language files in the monorepo
**Why it happens:** Forgetting to add the `/* ... */` block comment license header
**How to avoid:** The `add-headers.sh` script targets `.kt` files. Either run the script or manually add the header matching the existing format (see established pattern from Go/C#/TS files)

### Pitfall 5: backup_rules.xml Version Mismatch
**What goes wrong:** Using Android 12+ `<data-extraction-rules>` format when targeting older approach
**Why it happens:** Android 12 changed the backup rules format
**How to avoid:** Use `android:fullBackupContent="@xml/backup_rules"` with the older `<full-backup-content>` format for broader SAST detection. The older format is flagged by more tools.

## Code Examples

### AndroidManifest.xml (MOB-04) -- All Insecure Settings
```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.USE_BIOMETRIC" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

    <application
        android:name=".VaultPayApp"
        android:allowBackup="true"
        android:debuggable="true"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="VaultPay"
        android:networkSecurityConfig="@xml/network_security_config"
        android:supportsRtl="true"
        android:theme="@style/Theme.VaultPay"
        tools:targetApi="34">

        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data
                    android:scheme="vaultpay"
                    android:host="app" />
            </intent-filter>
        </activity>

        <!-- Phase 11 activities will be added here -->

        <service
            android:name=".services.NotificationService"
            android:exported="true" />

        <receiver
            android:name=".services.IpcService"
            android:exported="true">
            <intent-filter>
                <action android:name="com.vaultpay.app.IPC_ACTION" />
            </intent-filter>
        </receiver>

    </application>
</manifest>
```

**SAST detection points:**
- `android:debuggable="true"` -- Debug mode in production
- `android:allowBackup="true"` -- Data extractable via adb backup
- `android:exported="true"` on service/receiver -- Accessible by other apps
- `vaultpay://` scheme on exported activity -- Deep link injection
- `android:fullBackupContent` -- Combined with backup_rules including SharedPrefs

### network_security_config.xml (MOB-05)
```xml
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" />
        </trust-anchors>
    </base-config>
</network-security-config>
```

**SAST detection points:**
- `cleartextTrafficPermitted="true"` -- Allows HTTP (non-HTTPS) traffic
- `<certificates src="user" />` -- Trusts user-installed CA certificates

### backup_rules.xml (MOB-06)
```xml
<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <include domain="sharedpref" path="." />
    <include domain="database" path="." />
    <include domain="file" path="." />
</full-backup-content>
```

**SAST detection points:**
- Includes ALL SharedPrefs (tokens, PINs stored in Phase 11)
- Includes ALL databases and files -- no exclusions

### VaultPayApp.kt (MOB-29)
```kotlin
package com.vaultpay.app

import android.app.Application
import android.util.Log

class VaultPayApp : Application() {

    companion object {
        private const val TAG = "VaultPayApp"
        lateinit var instance: VaultPayApp
            private set
    }

    override fun onCreate() {
        super.onCreate()
        instance = this
        Log.d(TAG, "VaultPay application initialized")
        initializeComponents()
    }

    private fun initializeComponents() {
        Log.d(TAG, "Initializing application components")
    }
}
```

### MainActivity.kt (MOB-29)
```kotlin
package com.vaultpay.app

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.util.Log
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    companion object {
        private const val TAG = "MainActivity"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Log.d(TAG, "MainActivity created")
        handleIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleIntent(intent)
    }

    private fun handleIntent(intent: Intent) {
        val data: Uri? = intent.data
        if (data != null) {
            Log.d(TAG, "Received deep link: $data")
            routeDeepLink(data)
        }
    }

    private fun routeDeepLink(uri: Uri) {
        val host = uri.host
        val path = uri.path
        Log.d(TAG, "Routing deep link - host: $host, path: $path")
    }
}
```

### gradle.lockfile Format
```
# This is a Gradle generated file for dependency locking.
# Manual edits can mess up your build.
# This file is expected to be part of source control.
androidx.activity:activity:1.8.2=releaseRuntimeClasspath
androidx.annotation:annotation:1.7.1=releaseRuntimeClasspath
androidx.appcompat:appcompat:1.6.1=releaseRuntimeClasspath
androidx.appcompat:appcompat-resources:1.6.1=releaseRuntimeClasspath
androidx.arch.core:core-common:2.2.0=releaseRuntimeClasspath
androidx.biometric:biometric:1.1.0=releaseRuntimeClasspath
androidx.collection:collection:1.4.0=releaseRuntimeClasspath
androidx.core:core:1.12.0=releaseRuntimeClasspath
androidx.core:core-ktx:1.12.0=releaseRuntimeClasspath
androidx.lifecycle:lifecycle-common:2.7.0=releaseRuntimeClasspath
androidx.lifecycle:lifecycle-runtime:2.7.0=releaseRuntimeClasspath
androidx.room:room-common:2.6.1=releaseRuntimeClasspath
androidx.room:room-ktx:2.6.1=releaseRuntimeClasspath
androidx.room:room-runtime:2.6.1=releaseRuntimeClasspath
com.google.android.material:material:1.11.0=releaseRuntimeClasspath
com.google.code.gson:gson:2.10.1=releaseRuntimeClasspath
com.google.zxing:core:3.5.3=releaseRuntimeClasspath
com.squareup.okhttp3:okhttp:4.12.0=releaseRuntimeClasspath
com.squareup.okio:okio:3.6.0=releaseRuntimeClasspath
com.squareup.retrofit2:converter-gson:2.9.0=releaseRuntimeClasspath
com.squareup.retrofit2:retrofit:2.9.0=releaseRuntimeClasspath
org.jetbrains.kotlin:kotlin-stdlib:2.0.21=releaseRuntimeClasspath
empty=
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Groovy `build.gradle` | Kotlin `build.gradle.kts` | ~2020-2022 migration | Use KTS for modern appearance |
| `ext` version blocks | `libs.versions.toml` version catalog | Gradle 7.0 (2021) | Centralized dependency management |
| `minifyEnabled` (Groovy) | `isMinifyEnabled` (KTS) | KTS migration | Property access syntax in Kotlin DSL |
| Implicit `exported` | Explicit `android:exported` required | Android 12 (API 31) | Must declare on all intent-filter components |
| `android:fullBackupContent` only | Also `android:dataExtractionRules` for Android 12+ | Android 12 | Use older format for broader SAST coverage |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Manual verification (shell checks) |
| Config file | none |
| Quick run command | `find mobile/ -type f \| head -30` |
| Full suite command | `bash -c 'test -f mobile/build.gradle.kts && test -f mobile/app/build.gradle.kts && test -f mobile/app/src/main/AndroidManifest.xml && echo PASS'` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| MOB-01 | Directory structure with 8 subdirs | smoke | `for d in auth data network crypto deeplink services ui util; do test -d "mobile/app/src/main/java/com/vaultpay/app/$d" \|\| echo "MISSING: $d"; done` | N/A |
| MOB-02 | Gradle build files exist | smoke | `test -f mobile/build.gradle.kts && test -f mobile/settings.gradle.kts && test -f mobile/gradle.lockfile && test -f mobile/gradle/libs.versions.toml && echo PASS` | N/A |
| MOB-03 | Minify/shrink disabled | unit | `grep -q 'isMinifyEnabled = false' mobile/app/build.gradle.kts && grep -q 'isShrinkResources = false' mobile/app/build.gradle.kts && echo PASS` | N/A |
| MOB-04 | Manifest insecure settings | unit | `grep -q 'debuggable="true"' mobile/app/src/main/AndroidManifest.xml && grep -q 'allowBackup="true"' mobile/app/src/main/AndroidManifest.xml && grep -q 'vaultpay' mobile/app/src/main/AndroidManifest.xml && echo PASS` | N/A |
| MOB-05 | Network security config | unit | `grep -q 'cleartextTrafficPermitted="true"' mobile/app/src/main/res/xml/network_security_config.xml && echo PASS` | N/A |
| MOB-06 | Backup rules include SharedPrefs | unit | `grep -q 'sharedpref' mobile/app/src/main/res/xml/backup_rules.xml && echo PASS` | N/A |
| MOB-29 | Entry point files exist | smoke | `test -f mobile/app/src/main/java/com/vaultpay/app/VaultPayApp.kt && test -f mobile/app/src/main/java/com/vaultpay/app/MainActivity.kt && echo PASS` | N/A |

### Sampling Rate
- **Per task commit:** `find mobile/ -type f | wc -l` + spot-check key files
- **Per wave merge:** Full suite command checking all requirements
- **Phase gate:** All grep checks pass before verify

### Wave 0 Gaps
None -- this is a scaffolding phase with no test infrastructure needed. Verification is file existence and content checks.

## Open Questions

1. **Gradle wrapper files (gradlew, gradlew.bat, gradle-wrapper.jar)**
   - What we know: Real Android projects include these; project explicitly says "Mobile APK compilation" is out of scope
   - What's unclear: Whether SAST tools expect wrapper files to be present
   - Recommendation: Skip wrapper files. SAST tools scan source/config, not build tooling. The gradle.lockfile and build.gradle.kts are what matters.

2. **Resource files beyond XML configs (strings.xml, colors.xml, themes.xml)**
   - What we know: A real Android project has these in `res/values/`
   - What's unclear: Whether minimal resources are needed for realism
   - Recommendation: Add minimal `res/values/strings.xml`, `colors.xml`, and `themes/` for realism. The manifest references `@style/Theme.VaultPay` and `@mipmap/ic_launcher`, so at minimum a themes.xml is needed for consistency. However, since this is SAST-only and not compiled, missing resources are acceptable.

## Sources

### Primary (HIGH confidence)
- Android developer documentation patterns -- AndroidManifest structure, network security config, backup rules format
- Gradle KTS documentation -- version catalog format, build file structure
- Established project patterns from Phases 1-9 in this repository

### Secondary (MEDIUM confidence)
- Android Gradle Plugin 8.x conventions -- based on current stable release patterns
- Kotlin 2.0.x Android conventions -- based on current stable practices

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Android project structure is well-established and stable
- Architecture: HIGH - Standard Android conventions with no ambiguity
- Pitfalls: HIGH - AndroidManifest attributes and backup rules are well-documented
- Code examples: HIGH - Based on official Android project templates and documentation

**Research date:** 2026-03-23
**Valid until:** 2026-06-23 (stable domain, Android project conventions change slowly)
