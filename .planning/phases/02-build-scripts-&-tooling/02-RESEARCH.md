# Phase 2: Build Scripts & Tooling - Research

**Researched:** 2026-03-23
**Domain:** Build-time scripting (Node.js, Bash, Python) for code generation
**Confidence:** HIGH

## Summary

Phase 2 creates five build scripts that serve dual purposes: (1) they are legitimate-looking build tooling for the VaultPay monorepo, and (2) they contain SAST-detectable vulnerability patterns (eval injection, command injection) as specified in the EC-02 edge case category. The scripts span three languages (JavaScript, Bash, Python) and range from simple header injection to generating 600K+ LOC files.

The technical challenge is straightforward scripting -- no external libraries are needed. The design challenge is making each script look like plausible build infrastructure while embedding the required vulnerability patterns naturally. The performance challenge is in gen-router.py (15K cases) and gen-massive-go.py (600K LOC) -- both need efficient string generation.

**Primary recommendation:** Implement each script as a standalone, self-contained file with no external dependencies beyond Node.js, Python 3, and Bash. Use string templates and loops for large file generation. Ensure scripts are executable and have proper shebangs.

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
| BUILD-01 | `scripts/codegen.js` -- uses `eval()` and `new Function()` for dynamic route generation | See "Script 1: codegen.js" patterns below |
| BUILD-02 | `scripts/deploy.sh` -- uses `exec` and backtick command substitution | See "Script 2: deploy.sh" patterns below |
| BUILD-03 | `scripts/gen-router.py` -- generates 15K-case `ActionRouter.cs` | See "Script 3: gen-router.py" patterns and performance notes |
| BUILD-04 | `scripts/add-headers.sh` -- injects license headers into all source files | See "Script 4: add-headers.sh" patterns |
| BUILD-05 | `scripts/gen-massive-go.py` -- generates 600K LOC Go files (for edge/massive-repo branch) | See "Script 5: gen-massive-go.py" patterns and performance notes |
</phase_requirements>

## Standard Stack

### Core
| Tool | Version | Purpose | Why Standard |
|------|---------|---------|--------------|
| Node.js | 18+ | codegen.js runtime | Already in project (npm workspace) |
| Python 3 | 3.8+ | gen-router.py, gen-massive-go.py | Standard for codegen scripts |
| Bash | 4+ | deploy.sh, add-headers.sh | Standard for build scripts |

### Supporting
No external libraries needed. All scripts use only standard library / built-in capabilities.

### Alternatives Considered
None -- these are simple scripts with no dependency choices to make.

## Architecture Patterns

### Script Locations
```
scripts/
  codegen.js          # BUILD-01: eval-based route codegen
  deploy.sh           # BUILD-02: exec-based deploy
  gen-router.py       # BUILD-03: 15K-case ActionRouter.cs generator
  add-headers.sh      # BUILD-04: license header injector
  gen-massive-go.py   # BUILD-05: 600K LOC Go file generator
  license-header.txt  # Already exists from Phase 1
```

### Script 1: codegen.js (BUILD-01)

**Purpose:** Dynamic route generation using eval() and new Function() -- SAST edge case EC-02.

**Pattern:** The script should read a route config (JSON or inline object), then use `eval()` to parse route definitions and `new Function()` to dynamically create route handler functions. This is a realistic pattern seen in older code generators.

**Required SAST-detectable patterns:**
- `eval(routeConfig)` or `eval("(" + configString + ")")` -- direct eval of configuration
- `new Function("req", "res", handlerBody)` -- dynamic function construction from strings

**Realistic framing:** Present as a development-time code generator that reads route definitions and produces Express-style route registrations. Build tools sometimes use eval for configuration parsing.

```javascript
#!/usr/bin/env node
// Pattern: read route config, eval to parse, new Function to generate handlers
const routes = eval("(" + routeConfigString + ")");  // SAST: eval injection
const handler = new Function("req", "res", routeTemplate);  // SAST: code injection
```

**Key details:**
- Should output generated route files (or print to stdout)
- Include a `routeConfig` variable with route definitions as a string that gets eval'd
- Include `new Function()` calls that construct request handlers from template strings
- Make it look like a real codegen tool with proper console.log progress messages

### Script 2: deploy.sh (BUILD-02)

**Purpose:** Deployment script using exec and backtick command substitution -- SAST edge case EC-02.

**Required SAST-detectable patterns:**
- `exec` command (Bash builtin that replaces current process)
- Backtick command substitution `` `command` `` (older style, SAST tools flag vs `$(command)`)
- Variables constructed from external input fed to exec

**Realistic framing:** A deploy script that gathers environment info, builds containers, and deploys. Using exec to hand off to the final deployment process is a legitimate pattern.

```bash
#!/bin/bash
# Pattern: gather info with backticks, deploy with exec
CURRENT_TAG=`git describe --tags --abbrev=0`    # SAST: backtick substitution
SERVICE_NAME=`basename $PWD`                      # SAST: backtick substitution
exec docker-compose -f docker-compose.yml up -d   # SAST: exec usage
```

**Key details:**
- Use backtick substitution (not `$()`) for at least several commands -- this is the SAST trigger
- Use `exec` to hand off to the final deployment command
- Include realistic deployment steps: check environment, build, tag, deploy
- Set executable permission (`chmod +x`)

### Script 3: gen-router.py (BUILD-03)

**Purpose:** Generate a C# file `Routing/ActionRouter.cs` with a 15,000-case switch statement. Case `action_07777` must route to SQL injection (CS-17, EC-07 edge case for massive switch).

**Pattern:** Python script that writes a C# class with a massive switch statement.

**Structure of generated ActionRouter.cs:**
```csharp
namespace Payments.Routing
{
    public class ActionRouter
    {
        public async Task<IActionResult> RouteAction(string action, string payload, AppDbContext db)
        {
            switch (action)
            {
                case "action_00001":
                    return Ok(new { action = "action_00001", status = "processed" });
                // ... 14,998 more cases ...
                case "action_07777":
                    // THIS ONE has SQL injection
                    var result = await db.Database.ExecuteSqlRawAsync(
                        $"UPDATE transactions SET status = 'routed' WHERE ref = '{payload}'");
                    return Ok(new { action = "action_07777", rows = result });
                // ...
                case "action_15000":
                    return Ok(new { action = "action_15000", status = "processed" });
                default:
                    return BadRequest("Unknown action");
            }
        }
    }
}
```

**Performance considerations:**
- 15,000 cases at ~2-3 lines each = ~30K-45K lines
- Use `io.StringIO` or list append + join for efficient string building (not repeated string concatenation)
- Write to file in one operation
- Generation should complete in seconds

**Key details:**
- Output path should be configurable but default to `backends/payments/Routing/ActionRouter.cs`
- Case `action_07777` MUST contain SQL injection via `ExecuteSqlRawAsync` with string interpolation
- All other cases return a simple OK response with the action name
- Include proper C# using statements, namespace, class structure
- Add license header from `scripts/license-header.txt` at top

### Script 4: add-headers.sh (BUILD-04)

**Purpose:** Inject the license header from `scripts/license-header.txt` into source files of specified extensions.

**Target extensions:** `.go`, `.cs`, `.kt`, `.cpp`, `.tsx`, `.ts`

**Pattern:**
```bash
#!/bin/bash
# For each target file, prepend the license header with appropriate comment syntax
# Different languages need different comment wrappers:
# .go, .cs, .kt, .cpp: /* ... */  block comment
# .tsx, .ts: /* ... */  block comment
# All can use /* */ style
```

**Key details:**
- Read `scripts/license-header.txt` content
- Find all files with target extensions recursively from project root
- Skip files that already have the header (idempotent)
- Wrap header in appropriate comment syntax (`/* ... */` works for all listed languages)
- Use `find` + loop or `glob` pattern
- Prepend header to existing file content (temp file + mv approach)
- The header is 11,842 chars (1600+ char requirement already met from Phase 1)

**Comment wrapping:** All six extensions (.go, .cs, .kt, .cpp, .tsx, .ts) support C-style block comments `/* */`. Use a single wrapper approach:
```
/*
 * [license-header.txt content, each line prefixed with " * "]
 */
```

### Script 5: gen-massive-go.py (BUILD-05)

**Purpose:** Generate Go source files totaling 600,000+ lines of code for the `edge/massive-repo` branch (EC-05 edge case).

**Pattern:** Generate multiple large Go files with realistic-looking function bodies. A single 600K LOC file would be unrealistic -- split across multiple files in a generated package.

**Structure:**
```
generated/bigmodule/
  handler_001.go   # ~10K lines each
  handler_002.go
  ...
  handler_060.go   # 60 files x 10K lines = 600K LOC
```

**Performance considerations:**
- 600K lines is significant but manageable
- Use buffered writes (`open()` with large write blocks)
- Generate repetitive but syntactically valid Go code
- Each file: package declaration, imports, many functions with realistic bodies
- Functions should have varied signatures and bodies (not obviously generated)
- Generation should complete in under 30 seconds

**Key details:**
- Output directory should be configurable but default to a `generated/` directory
- Each generated file must be valid Go syntax (package declaration, proper function signatures)
- Include realistic-looking function names (e.g., `ProcessTransaction_001`, `ValidateInput_002`)
- Functions should have bodies with variable declarations, conditionals, loops -- not just empty functions
- The purpose is to stress-test SAST scanners with sheer volume

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| N/A | N/A | N/A | These are all simple scripts with no complex problems requiring libraries |

All scripts are intentionally simple, self-contained, and dependency-free. The simplicity is a feature -- build scripts should not have complex dependency chains.

## Common Pitfalls

### Pitfall 1: Non-idempotent Header Injection
**What goes wrong:** Running add-headers.sh twice adds the header twice.
**Why it happens:** No check for existing header before prepending.
**How to avoid:** Check if file already starts with the header comment block before injecting.
**Warning signs:** Files with duplicate headers.

### Pitfall 2: Generated File Not Valid Syntax
**What goes wrong:** gen-router.py or gen-massive-go.py produces files that aren't valid C#/Go.
**Why it happens:** String templating errors, unclosed braces, missing semicolons.
**How to avoid:** Use multi-line template strings carefully. Test generated output with a syntax check if available.
**Warning signs:** Missing closing braces, unbalanced quotes.

### Pitfall 3: Slow Generation from String Concatenation
**What goes wrong:** gen-massive-go.py takes minutes instead of seconds.
**Why it happens:** Python string concatenation in a loop (`result += line`) is O(n^2).
**How to avoid:** Use list.append() + "\n".join() or io.StringIO for building large strings. Write to file in chunks.
**Warning signs:** Generation taking more than 10 seconds.

### Pitfall 4: Missing Shebang or Execute Permission
**What goes wrong:** Scripts can't be run directly (`./scripts/deploy.sh`).
**Why it happens:** Forgetting `#!/bin/bash` or `#!/usr/bin/env python3`, or not setting chmod +x.
**How to avoid:** Always include shebang line. Set execute permission in the implementation task.
**Warning signs:** "Permission denied" when running scripts.

### Pitfall 5: action_07777 SQL Injection Not Detectable
**What goes wrong:** SAST tool doesn't flag the hidden vulnerability in ActionRouter.cs.
**Why it happens:** The SQL injection pattern in case 07777 doesn't match SAST rules.
**How to avoid:** Use `ExecuteSqlRawAsync` with string interpolation (`$"...{payload}..."`) which is the standard C# SQL injection pattern that all SAST tools detect.
**Warning signs:** SAST scan of generated file returns no findings for SQL injection.

### Pitfall 6: License Header Comment Style Wrong
**What goes wrong:** Header injection uses `//` line comments creating 200+ comment lines instead of a single block comment.
**Why it happens:** Not using block comment `/* */` wrapper.
**How to avoid:** Use `/* ... */` block comment which works for all target languages and is more compact.
**Warning signs:** Excessively long comment blocks at top of files.

## Code Examples

### codegen.js -- eval and new Function pattern
```javascript
#!/usr/bin/env node
"use strict";

// Route configuration as string (simulates reading from config file)
const routeConfigStr = `{
  routes: [
    { path: "/api/users", method: "GET", handler: "listUsers" },
    { path: "/api/payments", method: "POST", handler: "createPayment" }
  ]
}`;

// Parse configuration using eval (SAST: eval injection)
const config = eval("(" + routeConfigStr + ")");

// Generate handler functions dynamically (SAST: code injection via new Function)
config.routes.forEach(route => {
  const handler = new Function("req", "res",
    `res.json({ path: "${route.path}", method: "${route.method}" })`
  );
  console.log(`Generated handler for ${route.method} ${route.path}`);
});
```

### deploy.sh -- exec and backtick substitution pattern
```bash
#!/bin/bash
set -e

# Gather deployment info using backtick substitution (SAST: command injection)
DEPLOY_TAG=`git describe --tags 2>/dev/null || echo "latest"`
DEPLOY_TIME=`date -u +"%Y-%m-%dT%H:%M:%SZ"`
CURRENT_BRANCH=`git rev-parse --abbrev-ref HEAD`

echo "Deploying $DEPLOY_TAG at $DEPLOY_TIME from $CURRENT_BRANCH"

# Hand off to deployment process (SAST: exec)
exec docker-compose up -d --build
```

### gen-router.py -- efficient large file generation
```python
#!/usr/bin/env python3
import os
import sys

def generate_router(output_path, num_cases=15000):
    lines = []
    lines.append("// Generated by gen-router.py -- do not edit")
    lines.append("namespace Payments.Routing\n{")
    # ... header ...

    for i in range(1, num_cases + 1):
        action = f"action_{i:05d}"
        if i == 7777:
            # Special case with SQL injection
            lines.append(f'            case "{action}":')
            lines.append(f'                var result = await db.Database.ExecuteSqlRawAsync(')
            lines.append(f'                    $"UPDATE transactions SET status = \'routed\' WHERE ref = \'{{payload}}\'");')
            lines.append(f'                return Ok(new {{ action = "{action}", rows = result }});')
        else:
            lines.append(f'            case "{action}":')
            lines.append(f'                return Ok(new {{ action = "{action}", status = "processed" }});')

    # Write all at once
    with open(output_path, "w") as f:
        f.write("\n".join(lines))
```

### add-headers.sh -- idempotent header injection
```bash
#!/bin/bash
HEADER_FILE="scripts/license-header.txt"
MARKER="Copyright 2024 VaultPay Technologies"  # First line to check for

for ext in go cs kt cpp tsx ts; do
  find . -name "*.${ext}" -not -path "*/node_modules/*" -not -path "*/.git/*" | while read -r file; do
    if ! head -5 "$file" | grep -q "$MARKER"; then
      # Prepend block comment header
      { echo "/*"; sed 's/^/ * /' "$HEADER_FILE"; echo " */"; echo ""; cat "$file"; } > "${file}.tmp"
      mv "${file}.tmp" "$file"
    fi
  done
done
```

## State of the Art

Not applicable -- these are simple build scripts using basic language features. No rapidly evolving ecosystem concerns.

## Open Questions

1. **Output paths for generated files**
   - What we know: gen-router.py outputs to `backends/payments/Routing/ActionRouter.cs`, gen-massive-go.py outputs to some directory for the massive-repo branch
   - What's unclear: Exact output directory for gen-massive-go.py (the backends/payments directory won't exist until Phase 6)
   - Recommendation: Scripts should accept output path as CLI argument with sensible defaults. gen-router.py defaults to stdout or `backends/payments/Routing/ActionRouter.cs`. gen-massive-go.py defaults to `generated/` directory. The scripts exist now but will be *run* in later phases when the target directories exist.

2. **add-headers.sh target files**
   - What we know: Targets .go, .cs, .kt, .cpp, .tsx, .ts files
   - What's unclear: No source files of these types exist yet (created in Phases 3-12)
   - Recommendation: Script should work correctly when run later. For now, verify it works on zero files without errors.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Bash assertions (no test framework needed) |
| Config file | none |
| Quick run command | `bash -n scripts/deploy.sh && bash -n scripts/add-headers.sh && node --check scripts/codegen.js && python3 -c "import ast; ast.parse(open('scripts/gen-router.py').read())" && python3 -c "import ast; ast.parse(open('scripts/gen-massive-go.py').read())"` |
| Full suite command | Same as quick run (syntax validation only) |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| BUILD-01 | codegen.js uses eval() and new Function() | smoke | `node --check scripts/codegen.js && grep -q 'eval(' scripts/codegen.js && grep -q 'new Function' scripts/codegen.js` | N/A -- Wave 0 |
| BUILD-02 | deploy.sh uses exec and backticks | smoke | `bash -n scripts/deploy.sh && grep -q 'exec ' scripts/deploy.sh && grep -cP '\x60' scripts/deploy.sh` | N/A -- Wave 0 |
| BUILD-03 | gen-router.py generates 15K-case router | smoke | `python3 scripts/gen-router.py --dry-run 2>/dev/null; python3 -c "import ast; ast.parse(open('scripts/gen-router.py').read())"` | N/A -- Wave 0 |
| BUILD-04 | add-headers.sh injects license headers | smoke | `bash -n scripts/add-headers.sh` | N/A -- Wave 0 |
| BUILD-05 | gen-massive-go.py generates 600K LOC | smoke | `python3 -c "import ast; ast.parse(open('scripts/gen-massive-go.py').read())"` | N/A -- Wave 0 |

### Sampling Rate
- **Per task commit:** Syntax check all scripts + grep for required patterns
- **Per wave merge:** Run each generator script and verify output size/content
- **Phase gate:** All 5 scripts exist, pass syntax check, contain required patterns

### Wave 0 Gaps
None -- no test framework needed. Validation is syntax checks and grep for required patterns.

## Sources

### Primary (HIGH confidence)
- Project CONTEXT.md and REQUIREMENTS.md -- definitive specification for all 5 scripts
- Phase 1 output (scripts/license-header.txt exists, 11,842 chars)

### Secondary (MEDIUM confidence)
- Node.js eval/Function documentation -- well-known JavaScript features
- Python file I/O best practices -- standard library patterns
- Bash scripting conventions -- standard POSIX/Bash patterns

### Tertiary (LOW confidence)
None -- all patterns are well-established and verified.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- no external dependencies, just standard scripting languages
- Architecture: HIGH -- clear specifications from CONTEXT.md, straightforward file generation
- Pitfalls: HIGH -- common scripting pitfalls are well-known

**Research date:** 2026-03-23
**Valid until:** indefinite -- these are stable language features
