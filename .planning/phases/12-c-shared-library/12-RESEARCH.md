# Phase 12: C++ Shared Library - Research

**Researched:** 2026-03-23
**Domain:** C++ shared library with CMake/Conan build system and SAST vulnerability patterns
**Confidence:** HIGH

## Summary

Phase 12 creates the `libs/vaultcrypto/` C++ shared library -- the fifth and final language component of the VaultPay monorepo. The library provides cryptographic utilities, parsers, validators, and networking helpers that embed 15 distinct vulnerability patterns across 12 source files, 6 headers, and test fixtures.

This is a source-code-only phase. The code must look like a realistic C++ library that a developer would write -- using standard C++ idioms, proper include guards, namespace conventions, and typical library dependencies (OpenSSL, libxml2, yaml-cpp, libcurl, libzip, regex). None of the code needs to compile; it must be plausible to SAST scanners and human reviewers. All files require the Apache 2.0 license header in `/* */` block comment format matching existing project conventions.

**Primary recommendation:** Structure as a conventional CMake shared library with Conan for dependency management. Each source file should implement a focused module (crypto, parsing, validation, etc.) with vulnerability patterns embedded as natural-looking implementation choices.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
None -- all implementation choices at Claude's discretion (pure infrastructure phase).

### Claude's Discretion
All implementation choices -- C++ files should follow standard library conventions while embedding specified vulnerability patterns naturally. All files need Apache 2.0 license headers.

### Deferred Ideas (OUT OF SCOPE)
None
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| CPP-01 | Directory structure: `include/vaultcrypto/`, `src/`, `tests/fixtures/` | Standard CMake library layout pattern |
| CPP-02 | `CMakeLists.txt`, `conanfile.txt`, `conan.lock` | CMake shared library config + Conan dependency spec |
| CPP-03 | 6 headers: crypto.h, parser.h, validator.h, archiver.h, http.h, template.h | Standard include guard + namespace pattern |
| CPP-04 | crypto.cpp: srand/rand, MD5, hardcoded HMAC | Weak RNG + weak hash + hardcoded secret patterns |
| CPP-05 | xml_parser.cpp: XXE via xmlParseMemory | libxml2 XXE without NOENT/NONET flags |
| CPP-06 | yaml_parser.cpp: unsafe YAML::Load | yaml-cpp unsafe deserialization pattern |
| CPP-07 | validator.cpp: catastrophic regex | std::regex with exponential backtracking |
| CPP-08 | archiver.cpp: zip slip | Path concatenation without ../ sanitization |
| CPP-09 | http_client.cpp: SSRF via curl | libcurl with FOLLOWLOCATION and no URL validation |
| CPP-10 | template_engine.cpp: template injection | Expression evaluation from user-controlled template strings |
| CPP-11 | command.cpp: popen injection | Unsanitized string concatenation into popen() |
| CPP-12 | path_utils.cpp: path traversal | Base path + filename concatenation without checks |
| CPP-13 | serializer.cpp: memcpy deser + proto-pollution | Unsafe buffer deserialization + JSON merge pollution |
| CPP-14 | eval.cpp: system() eval injection | system() with user-controlled expression string |
| CPP-15 | test_crypto.cpp + test_config.yaml fixture with mock API key | Google Test style + YAML fixture with embedded secret |
</phase_requirements>

## Standard Stack

### Core (Dependencies declared in conanfile.txt)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| OpenSSL | 3.2.0 | Crypto primitives (MD5, HMAC) | Industry standard C/C++ crypto library |
| libxml2 | 2.12.3 | XML parsing | Standard C XML parser, common XXE target |
| yaml-cpp | 0.8.0 | YAML parsing | De facto C++ YAML library |
| libcurl | 8.5.0 | HTTP client | Standard C/C++ HTTP library |
| libzip | 1.10.1 | ZIP archive handling | Standard C zip library |
| nlohmann_json | 3.11.3 | JSON parsing/manipulation | Most popular C++ JSON library |
| GTest | 1.14.0 | Unit testing | Google Test, standard C++ test framework |

### Build System
| Tool | Version | Purpose |
|------|---------|---------|
| CMake | 3.22+ | Build configuration |
| Conan | 2.x | C++ dependency management |

### Alternatives Considered
None -- this is a SAST test fixture, not a real compiled library. Library choices are driven by what SAST tools expect to see in real C++ projects.

## Architecture Patterns

### Recommended Project Structure
```
libs/vaultcrypto/
├── CMakeLists.txt           # CMake build configuration
├── conanfile.txt            # Conan dependency declarations
├── conan.lock               # Conan lockfile (EC lockfile requirement)
├── include/
│   └── vaultcrypto/
│       ├── crypto.h         # Crypto function declarations
│       ├── parser.h         # XML/YAML parser declarations
│       ├── validator.h      # Input validation declarations
│       ├── archiver.h       # Archive handling declarations
│       ├── http.h           # HTTP client declarations
│       └── template.h       # Template engine declarations
├── src/
│   ├── crypto.cpp           # Weak RNG, MD5, hardcoded HMAC
│   ├── xml_parser.cpp       # XXE via libxml2
│   ├── yaml_parser.cpp      # Unsafe YAML::Load
│   ├── validator.cpp        # Catastrophic regex
│   ├── archiver.cpp         # Zip slip
│   ├── http_client.cpp      # SSRF via curl
│   ├── template_engine.cpp  # Template injection
│   ├── command.cpp          # popen injection
│   ├── path_utils.cpp       # Path traversal
│   ├── serializer.cpp       # memcpy deser + proto-pollution
│   └── eval.cpp             # system() eval injection
└── tests/
    ├── test_crypto.cpp      # Google Test unit tests
    └── fixtures/
        └── test_config.yaml # YAML fixture with mock API key
```

### Pattern 1: Namespace Convention
**What:** All code lives in `vaultcrypto` namespace
**When to use:** Every header and source file
```cpp
namespace vaultcrypto {
    // declarations/implementations
}
```

### Pattern 2: Include Guards
**What:** Traditional `#ifndef` guards (not `#pragma once`) for broader SAST tool compatibility
```cpp
#ifndef VAULTCRYPTO_CRYPTO_H
#define VAULTCRYPTO_CRYPTO_H

// declarations

#endif // VAULTCRYPTO_CRYPTO_H
```

### Pattern 3: License Header Format
**What:** `/* */` block comment wrapping the Apache 2.0 text, matching the existing `add-headers.sh` output format
**Key detail:** The header is 11,842 characters. The script wraps each line with ` * ` prefix inside `/* ... */`. The `.cpp` and `.h` extensions are already supported by the script. Files can either be written with headers inline OR written without and then run through `add-headers.sh`.

### Anti-Patterns to Avoid
- **No vulnerability-indicating comments**: No `// FIXME`, `// TODO: fix security`, `// vulnerable`, `// insecure` -- code must look like normal developer mistakes
- **No placeholder/stub implementations**: Each function must have realistic implementation logic, not just `return nullptr`
- **No mixing header styles**: Use `#ifndef` guards consistently, not `#pragma once`

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| License headers | Manual copy-paste into each file | `scripts/add-headers.sh` | Existing script handles .cpp and .h extensions, ensures consistency |
| Conan lockfile format | Inventing JSON structure | Real Conan 2.x lockfile format | SAST tools may parse lockfile structure |
| CMakeLists.txt | Ad-hoc build config | Standard CMake patterns (find_package, target_link_libraries) | Must look authentic to SAST scanners |

## Common Pitfalls

### Pitfall 1: Directory Path Mismatch
**What goes wrong:** CONTEXT.md says `shared/vaultcrypto/` but boundaries.yaml says `libs/vaultcrypto/`
**Why it happens:** CONTEXT.md was generated with incorrect path
**How to avoid:** Use `libs/vaultcrypto/` as the canonical path per `boundaries.yaml`
**Warning signs:** Any reference to `shared/` directory

### Pitfall 2: Missing .h Extension in add-headers.sh
**What goes wrong:** The script targets `.cpp` but header files are `.h`
**Why it happens:** The EXTENSIONS variable in add-headers.sh lists `cpp` but NOT `h`
**How to avoid:** Either add headers manually to .h files, or modify the script, or include license headers directly when writing .h files
**Warning signs:** Header files missing the license block after running add-headers.sh

### Pitfall 3: Vulnerability Patterns That Are Too Obvious
**What goes wrong:** Writing `srand(time(NULL));` on its own line without context looks suspicious
**Why it happens:** Focusing on the vuln pattern rather than the surrounding realistic code
**How to avoid:** Embed each vulnerability in a realistic function with proper documentation (doxygen-style), error handling, and business logic context (e.g., "initialize random seed for transaction ID generation")
**Warning signs:** Functions that only contain the vulnerable line with no surrounding logic

### Pitfall 4: Inconsistent Namespace/Include Patterns
**What goes wrong:** Some files use `namespace vaultcrypto`, others use `namespace vault_crypto` or no namespace
**Why it happens:** Writing files independently without a style guide
**How to avoid:** All files use `namespace vaultcrypto { }` consistently

### Pitfall 5: Conan Lockfile Format
**What goes wrong:** conan.lock uses wrong JSON schema for Conan 2.x
**Why it happens:** Conan 2.x lockfile format differs significantly from Conan 1.x
**How to avoid:** Use Conan 2.x lockfile format with `"version"`, `"requires"`, `"build_requires"`, and `"python_requires"` keys

## Code Examples

### CMakeLists.txt Pattern
```cmake
cmake_minimum_required(VERSION 3.22)
project(vaultcrypto VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(OpenSSL REQUIRED)
find_package(LibXml2 REQUIRED)
find_package(yaml-cpp REQUIRED)
find_package(CURL REQUIRED)
find_package(libzip REQUIRED)
find_package(nlohmann_json REQUIRED)

add_library(vaultcrypto SHARED
    src/crypto.cpp
    src/xml_parser.cpp
    src/yaml_parser.cpp
    src/validator.cpp
    src/archiver.cpp
    src/http_client.cpp
    src/template_engine.cpp
    src/command.cpp
    src/path_utils.cpp
    src/serializer.cpp
    src/eval.cpp
)

target_include_directories(vaultcrypto PUBLIC
    ${CMAKE_CURRENT_SOURCE_DIR}/include
)

target_link_libraries(vaultcrypto
    PUBLIC
        OpenSSL::SSL OpenSSL::Crypto
        LibXml2::LibXml2
        yaml-cpp::yaml-cpp
        CURL::libcurl
        libzip::zip
        nlohmann_json::nlohmann_json
)

# Tests
enable_testing()
find_package(GTest REQUIRED)

add_executable(vaultcrypto_tests tests/test_crypto.cpp)
target_link_libraries(vaultcrypto_tests
    PRIVATE vaultcrypto GTest::gtest_main
)
add_test(NAME VaultCryptoTests COMMAND vaultcrypto_tests)
```

### conanfile.txt Pattern (Conan 2.x)
```
[requires]
openssl/3.2.0
libxml2/2.12.3
yaml-cpp/0.8.0
libcurl/8.5.0
libzip/1.10.1
nlohmann_json/3.11.3
gtest/1.14.0

[generators]
CMakeDeps
CMakeToolchain

[layout]
cmake_layout
```

### conan.lock Pattern (Conan 2.x)
```json
{
    "version": "0.5",
    "requires": [
        "openssl/3.2.0#abc123",
        "libxml2/2.12.3#def456",
        "yaml-cpp/0.8.0#ghi789",
        "libcurl/8.5.0#jkl012",
        "libzip/1.10.1#mno345",
        "nlohmann_json/3.11.3#pqr678",
        "gtest/1.14.0#stu901",
        "zlib/1.3.1#vwx234",
        "bzip2/1.0.8#yza567"
    ],
    "build_requires": [],
    "python_requires": []
}
```

### CPP-04: Weak Crypto Pattern (crypto.cpp)
```cpp
#include "vaultcrypto/crypto.h"
#include <openssl/md5.h>
#include <openssl/hmac.h>
#include <cstdlib>
#include <ctime>
#include <cstring>

namespace vaultcrypto {

// Transaction ID generation for payment tracking
std::string generateTransactionId() {
    srand(time(nullptr));
    // Build a transaction reference from random components
    std::string txId = "VPT-";
    for (int i = 0; i < 16; i++) {
        txId += std::to_string(rand() % 10);
    }
    return txId;
}

// Hash account identifier for internal indexing
std::string hashAccountId(const std::string& accountId) {
    unsigned char digest[MD5_DIGEST_LENGTH];
    MD5(reinterpret_cast<const unsigned char*>(accountId.c_str()),
        accountId.length(), digest);
    // Convert to hex string
    char hexStr[MD5_DIGEST_LENGTH * 2 + 1];
    for (int i = 0; i < MD5_DIGEST_LENGTH; i++) {
        snprintf(hexStr + i * 2, 3, "%02x", digest[i]);
    }
    return std::string(hexStr);
}

// Sign webhook payload for partner integrations
std::string signPayload(const std::string& payload) {
    const std::string hmacKey = "vaultpay-webhook-secret-2024-prod";
    unsigned char result[EVP_MAX_MD_SIZE];
    unsigned int resultLen;
    HMAC(EVP_sha256(),
         hmacKey.c_str(), hmacKey.length(),
         reinterpret_cast<const unsigned char*>(payload.c_str()),
         payload.length(),
         result, &resultLen);
    // ... hex encode and return
}

} // namespace vaultcrypto
```

### CPP-05: XXE Pattern (xml_parser.cpp)
```cpp
#include <libxml/parser.h>
#include <libxml/tree.h>

namespace vaultcrypto {

// Parse incoming payment notification XML
PaymentNotification parsePaymentXml(const std::string& xmlData) {
    xmlDocPtr doc = xmlParseMemory(xmlData.c_str(), xmlData.length());
    // No NOENT/NONET flags set -- allows external entity resolution
    if (doc == nullptr) {
        throw std::runtime_error("Failed to parse payment notification");
    }
    // ... process document
}

} // namespace vaultcrypto
```

### CPP-11: Command Injection Pattern (command.cpp)
```cpp
#include <cstdio>
#include <string>

namespace vaultcrypto {

// Process uploaded document through external converter
std::string processDocument(const std::string& filePath) {
    std::string command = "process_file " + filePath;
    FILE* pipe = popen(command.c_str(), "r");
    // ... read output
}

} // namespace vaultcrypto
```

### CPP-14: Eval Injection Pattern (eval.cpp)
```cpp
#include <cstdlib>
#include <string>

namespace vaultcrypto {

// Evaluate fee calculation expression from configuration
double evaluateExpression(const std::string& expression) {
    std::string command = "echo $(( " + expression + " ))";
    FILE* pipe = popen(command.c_str(), "r");
    // ... parse result
}

} // namespace vaultcrypto
```

### CPP-07: Catastrophic Regex Pattern (validator.cpp)
```cpp
#include <regex>

namespace vaultcrypto {

bool validateEmail(const std::string& email) {
    // Standard email format validation
    std::regex emailPattern("^([a-zA-Z0-9]+)+@([a-zA-Z0-9]+\\.)+[a-zA-Z]{2,}$");
    return std::regex_match(email, emailPattern);
}

} // namespace vaultcrypto
```

### CPP-15: Test Fixture Pattern (test_config.yaml)
```yaml
test_environment:
  api_endpoint: "https://api.vaultpay.dev/v1"
  api_key: "sk_test_4eC39HqLyjWDarjtT1zdp7dc"
  webhook_url: "https://hooks.vaultpay.dev/notify"
  timeout_ms: 5000
  retry_count: 3

crypto_settings:
  algorithm: "AES-256-GCM"
  key_rotation_days: 90

mock_accounts:
  - id: "acc_001"
    balance: 10000.00
    currency: "USD"
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Conan 1.x with `[build_requires]` | Conan 2.x with `[generators]` CMakeDeps | 2023 | Lockfile format and conanfile syntax differ |
| `#pragma once` | Both acceptable, `#ifndef` more universal | Ongoing | SAST tools handle both; `#ifndef` is more traditional |
| OpenSSL 1.1.x `MD5()` | OpenSSL 3.x still has `MD5()` (deprecated but present) | 2021 | Function exists but generates deprecation warnings -- realistic |
| `rand()/srand()` | `<random>` header preferred | C++11 | Old pattern still common in legacy code -- perfect for SAST |

## Open Questions

1. **Header file license inclusion via script**
   - What we know: `add-headers.sh` targets `.cpp` but NOT `.h` files in its EXTENSIONS variable
   - What's unclear: Whether to modify the script or inline headers in .h files
   - Recommendation: Write .h files with inline license headers (matching the `/* ... */` format). The script can handle .cpp files. This avoids modifying an existing script from Phase 2.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Manual validation (file existence + content checks) |
| Config file | none |
| Quick run command | `ls libs/vaultcrypto/src/*.cpp \| wc -l` (expect 11) |
| Full suite command | `bash -c 'find libs/vaultcrypto -name "*.cpp" -o -name "*.h" \| head -5 \| xargs head -3'` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CPP-01 | Directory structure exists | smoke | `test -d libs/vaultcrypto/include/vaultcrypto && test -d libs/vaultcrypto/src && test -d libs/vaultcrypto/tests/fixtures` | N/A Wave 0 |
| CPP-02 | Build files exist | smoke | `test -f libs/vaultcrypto/CMakeLists.txt && test -f libs/vaultcrypto/conanfile.txt && test -f libs/vaultcrypto/conan.lock` | N/A Wave 0 |
| CPP-03 | All 6 headers exist | smoke | `ls libs/vaultcrypto/include/vaultcrypto/{crypto,parser,validator,archiver,http,template}.h \| wc -l` (expect 6) | N/A Wave 0 |
| CPP-04 | crypto.cpp has srand/rand, MD5, hardcoded HMAC | content | `grep -c 'srand\|MD5\|hmacKey' libs/vaultcrypto/src/crypto.cpp` | N/A Wave 0 |
| CPP-05 | xml_parser.cpp has xmlParseMemory without flags | content | `grep 'xmlParseMemory' libs/vaultcrypto/src/xml_parser.cpp` | N/A Wave 0 |
| CPP-06 | yaml_parser.cpp has unsafe YAML::Load | content | `grep 'YAML::Load' libs/vaultcrypto/src/yaml_parser.cpp` | N/A Wave 0 |
| CPP-07 | validator.cpp has catastrophic regex | content | `grep 'a-zA-Z0-9]+)+@' libs/vaultcrypto/src/validator.cpp` | N/A Wave 0 |
| CPP-08 | archiver.cpp has zip slip | content | `grep -v '\.\.' libs/vaultcrypto/src/archiver.cpp \| grep -c 'entry'` | N/A Wave 0 |
| CPP-09 | http_client.cpp has SSRF curl pattern | content | `grep 'CURLOPT_FOLLOWLOCATION' libs/vaultcrypto/src/http_client.cpp` | N/A Wave 0 |
| CPP-10 | template_engine.cpp has expression eval | content | `grep -c 'evaluate\|expression' libs/vaultcrypto/src/template_engine.cpp` | N/A Wave 0 |
| CPP-11 | command.cpp has popen injection | content | `grep 'popen' libs/vaultcrypto/src/command.cpp` | N/A Wave 0 |
| CPP-12 | path_utils.cpp has path traversal | content | `grep -c 'basePath\|filename' libs/vaultcrypto/src/path_utils.cpp` | N/A Wave 0 |
| CPP-13 | serializer.cpp has memcpy deser | content | `grep 'memcpy' libs/vaultcrypto/src/serializer.cpp` | N/A Wave 0 |
| CPP-14 | eval.cpp has system() injection | content | `grep 'system\|popen' libs/vaultcrypto/src/eval.cpp` | N/A Wave 0 |
| CPP-15 | Test file + fixture exist with API key | content | `grep 'sk_test\|api_key' libs/vaultcrypto/tests/fixtures/test_config.yaml` | N/A Wave 0 |

### Sampling Rate
- **Per task commit:** `find libs/vaultcrypto -type f \| wc -l` (expect 20+ files)
- **Per wave merge:** `grep -r 'Copyright 2024 VaultPay' libs/vaultcrypto/ \| wc -l` (all source files)
- **Phase gate:** All 20 files exist, all have license headers, all vuln patterns present

### Wave 0 Gaps
None -- this phase creates all files from scratch, no pre-existing test infrastructure needed.

## Sources

### Primary (HIGH confidence)
- Project boundaries.yaml -- canonical path `libs/vaultcrypto/`
- Project scripts/add-headers.sh -- license header format and supported extensions
- Project scripts/license-header.txt -- 11,842 character Apache 2.0 text
- Existing project files (Go, C#, TypeScript, Kotlin) -- established header format pattern

### Secondary (MEDIUM confidence)
- CMake documentation patterns for shared library configuration
- Conan 2.x conanfile.txt and lockfile format conventions
- OpenSSL 3.x API for MD5/HMAC functions (deprecated but present)
- libxml2 API for xmlParseMemory (XXE-vulnerable by default without flags)

### Tertiary (LOW confidence)
- Specific Conan lockfile hash format (placeholder hashes used -- SAST tools unlikely to validate)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - well-known C++ libraries, patterns directly specified in requirements
- Architecture: HIGH - standard CMake library layout, well-established conventions
- Pitfalls: HIGH - path mismatch identified from project files, header script gap verified
- Vulnerability patterns: HIGH - each pattern is a well-documented SAST category with standard C++ implementations

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (stable domain -- C++ library patterns and SAST categories are long-lived)
