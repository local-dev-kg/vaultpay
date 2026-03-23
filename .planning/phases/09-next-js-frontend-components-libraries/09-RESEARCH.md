# Phase 9: Next.js Frontend Components & Libraries - Research

**Researched:** 2026-03-23
**Domain:** React/Next.js components with SAST-detectable vulnerability patterns
**Confidence:** HIGH

## Summary

Phase 9 creates 8 React components in `src/components/`, 4 library modules in `src/lib/`, updates the existing `src/middleware.ts` stub, and adds a `public/sourcemaps/` directory. Each file embeds a specific frontend vulnerability pattern (XSS, prototype pollution, insecure crypto, credential exposure, missing SRI, etc.) that SAST tools should flag, while looking like realistic fintech application code.

The existing Phase 8 code establishes clear patterns: Apache 2.0 license headers on all `.tsx`/`.ts` files, Tailwind CSS for styling, Next.js App Router with `'use client'` directives where browser APIs are needed, and realistic fintech content (transaction data, account info). All components must follow these conventions and contain zero vulnerability-indicating comments.

**Primary recommendation:** Implement all 14 requirements as straightforward file creation tasks, grouped into 3 logical waves: components (8 files), library modules (4 files), and infrastructure (middleware + sourcemaps). Each file is self-contained with no cross-file dependencies within the phase.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
None -- all implementation choices at Claude's discretion.

### Claude's Discretion
All implementation choices are at Claude's discretion -- pure infrastructure phase. Components and libraries should follow the same realistic fintech styling established in Phase 8 route pages while embedding the specified vulnerability patterns naturally.

### Deferred Ideas (OUT OF SCOPE)
None
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| FE-09 | `src/components/UserCard.tsx` -- `dangerouslySetInnerHTML` XSS | dangerouslySetInnerHTML pattern with user bio/profile data |
| FE-10 | `src/components/SearchBar.tsx` -- DOM XSS via `innerHTML` | Direct DOM manipulation via `innerHTML` on search results |
| FE-11 | `src/components/RichEditor.tsx` -- mXSS via DOMPurify bypass with style tags | DOMPurify sanitize call with style-based bypass vector |
| FE-12 | `src/components/ThemeProvider.tsx` -- CSS injection via `dangerouslySetInnerHTML` | Style tag injection via dangerouslySetInnerHTML in style element |
| FE-13 | `src/components/ExternalWidget.tsx` -- missing SRI on CDN script/style | Script/link tags without integrity attributes |
| FE-14 | `src/components/MessageHandler.tsx` -- postMessage no origin check | addEventListener('message') without event.origin validation |
| FE-15 | `src/components/ConfigMerge.tsx` -- prototype pollution via `deepMerge` | Recursive object merge without __proto__ / constructor checks |
| FE-16 | `src/components/TransactionList.tsx` -- transaction list component | Reusable transaction display (no specific vuln, but may use data from vuln sources) |
| FE-17 | `src/lib/auth.ts` -- localStorage token storage, console.log credentials | Token in localStorage + credential logging |
| FE-18 | `src/lib/api.ts` -- token in URL query param, internal API paths | Auth token appended to URL query string |
| FE-19 | `src/lib/crypto.ts` -- custom XOR encryption | Hand-rolled XOR cipher instead of Web Crypto API |
| FE-20 | `src/lib/utils.ts` -- Math.random() nonce | Math.random() for security-sensitive nonce generation |
| FE-21 | `src/middleware.ts` -- client-side role check only (no server enforcement) | Middleware reads cookie/header for role but only redirects client-side |
| FE-22 | `public/sourcemaps/` -- exposed source maps directory | .map files in public directory |
</phase_requirements>

## Standard Stack

### Core (Already Established in Phase 8)
| Library | Version | Purpose | Status |
|---------|---------|---------|--------|
| next | 14.2.20 | React framework | Installed |
| react | ^18.3.1 | UI library | Installed |
| react-dom | ^18.3.1 | DOM rendering | Installed |
| typescript | ^5.5.0 | Type safety | Installed |

### No New Dependencies Required
This phase creates source files only. No additional npm packages need to be installed. DOMPurify is referenced in code (RichEditor.tsx) but as an import that would exist in a real app -- the package does not need to actually be installed since this is a SAST-only codebase that never runs.

## Architecture Patterns

### Project Structure (Phase 9 additions)
```
frontend/src/
  components/
    UserCard.tsx          # FE-09: dangerouslySetInnerHTML XSS
    SearchBar.tsx         # FE-10: innerHTML DOM XSS
    RichEditor.tsx        # FE-11: DOMPurify mXSS bypass
    ThemeProvider.tsx      # FE-12: CSS injection
    ExternalWidget.tsx    # FE-13: missing SRI
    MessageHandler.tsx    # FE-14: postMessage no origin check
    ConfigMerge.tsx       # FE-15: prototype pollution
    TransactionList.tsx   # FE-16: transaction list (imports from lib/)
  lib/
    auth.ts              # FE-17: localStorage token, console.log creds
    api.ts               # FE-18: token in URL query, internal paths
    crypto.ts            # FE-19: custom XOR encryption
    utils.ts             # FE-20: Math.random() nonce
  middleware.ts          # FE-21: client-side role check (UPDATE existing stub)
frontend/public/
  sourcemaps/
    dashboard.js.map     # FE-22: exposed source maps
    main.js.map
```

### Pattern: Established File Conventions
Every `.tsx` and `.ts` file MUST:
1. Start with the full Apache 2.0 license header (lines 1-215, matching existing files)
2. Use `'use client'` directive for components that use browser APIs (useState, useEffect, useRef, DOM manipulation)
3. Use Tailwind CSS classes for styling (matching Phase 8 patterns)
4. Contain NO comments indicating vulnerability intent (no `// vulnerable`, `// insecure`, `// TODO fix`)
5. Look like realistic production fintech code written by a developer

### Pattern: Component Structure
Components follow the existing Phase 8 pattern:
```typescript
/* [Apache 2.0 license header - 215 lines] */

'use client';

import { useState, useEffect } from 'react';

interface ComponentProps {
  // typed props
}

export default function ComponentName({ prop }: ComponentProps) {
  // state, effects, handlers
  return (
    <div className="tailwind-classes">
      {/* realistic fintech UI */}
    </div>
  );
}
```

### Pattern: Library Module Structure
Library modules export functions/classes:
```typescript
/* [Apache 2.0 license header - 215 lines] */

// Module description comment (neutral, business-focused)

export function functionName(params: Type): ReturnType {
  // implementation with embedded vulnerability
}
```

## Vulnerability Implementation Patterns

### FE-09: UserCard.tsx -- dangerouslySetInnerHTML XSS
**SAST signature:** `dangerouslySetInnerHTML` with user-controlled input
**Implementation:** Display user profile card with bio field rendered via dangerouslySetInnerHTML. The bio comes from a user object prop. Realistic context: rich text bio from user profile.
```typescript
// User card showing profile info with rich text bio
<div dangerouslySetInnerHTML={{ __html: user.bio }} />
```

### FE-10: SearchBar.tsx -- DOM XSS via innerHTML
**SAST signature:** `element.innerHTML = userInput`
**Implementation:** Search bar with autocomplete suggestions. Results are rendered by setting innerHTML on a results container div. Uses useRef for DOM access.
```typescript
const resultsRef = useRef<HTMLDivElement>(null);
// After search API call:
if (resultsRef.current) {
  resultsRef.current.innerHTML = results.map(r =>
    `<div class="p-2 hover:bg-gray-100 cursor-pointer">${r.label}</div>`
  ).join('');
}
```

### FE-11: RichEditor.tsx -- mXSS via DOMPurify bypass
**SAST signature:** DOMPurify.sanitize with insufficient config allowing style-based mXSS
**Implementation:** Rich text editor that sanitizes input with DOMPurify but allows style tags (which can be used for mXSS). The key is allowing `ALLOW_DATA_ATTR` and `ADD_TAGS: ['style']`.
```typescript
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(content, {
  ALLOW_DATA_ATTR: true,
  ADD_TAGS: ['style'],
  ADD_ATTR: ['onerror', 'onload'],
});
```

### FE-12: ThemeProvider.tsx -- CSS injection
**SAST signature:** `dangerouslySetInnerHTML` in `<style>` tag with user input
**Implementation:** Theme provider that lets users customize colors. User-supplied theme values are interpolated into a style tag.
```typescript
<style dangerouslySetInnerHTML={{ __html: `
  :root {
    --primary-color: ${theme.primaryColor};
    --font-family: ${theme.fontFamily};
  }
` }} />
```

### FE-13: ExternalWidget.tsx -- Missing SRI
**SAST signature:** `<script src="https://cdn...">` without `integrity` attribute
**Implementation:** Widget that loads external analytics/chat scripts from CDN. Uses useEffect to dynamically add script and link tags.
```typescript
useEffect(() => {
  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';
  script.async = true;
  // No integrity attribute set
  document.head.appendChild(script);
}, []);
```

### FE-14: MessageHandler.tsx -- postMessage no origin check
**SAST signature:** `addEventListener('message', handler)` without `event.origin` validation
**Implementation:** Component that receives configuration/data from parent window (iframe integration). Processes all messages without checking origin.
```typescript
useEffect(() => {
  const handleMessage = (event: MessageEvent) => {
    // Process payment configuration from partner iframe
    const { action, payload } = event.data;
    if (action === 'updateConfig') {
      setConfig(payload);
    }
  };
  window.addEventListener('message', handleMessage);
  return () => window.removeEventListener('message', handleMessage);
}, []);
```

### FE-15: ConfigMerge.tsx -- Prototype Pollution
**SAST signature:** Recursive object merge without `__proto__`/`constructor`/`prototype` key filtering
**Implementation:** Dashboard config component with a deepMerge utility that merges user preferences with defaults. No prototype pollution guards.
```typescript
function deepMerge(target: any, source: any): any {
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object') {
      target[key] = target[key] || {};
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}
```

### FE-16: TransactionList.tsx -- Transaction List Component
**Implementation:** Reusable transaction list that fetches and displays transactions. Can import from `lib/api.ts` (which has the token-in-URL vuln). Standard display component -- the vulnerability is in the data flow through the insecure lib modules.

### FE-17: auth.ts -- localStorage Token + Console.log Credentials
**SAST signatures:** `localStorage.setItem('token', ...)`, `console.log` with credentials
**Implementation:**
```typescript
export function login(email: string, password: string): Promise<AuthResponse> {
  console.log('Authentication attempt', { email, password, timestamp: Date.now() });
  // ... fetch call ...
  localStorage.setItem('vaultpay_session', response.token);
}
```

### FE-18: api.ts -- Token in URL Query Param + Internal Paths
**SAST signatures:** Token appended to URL query string, hardcoded internal API URLs
**Implementation:**
```typescript
const API_BASE = 'http://internal-gateway.vaultpay.local:8080/api/v1';

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('vaultpay_session');
  const url = `${API_BASE}${endpoint}?token=${token}&t=${Date.now()}`;
  return fetch(url, options);
}
```

### FE-19: crypto.ts -- Custom XOR Encryption
**SAST signature:** Hand-rolled crypto using XOR, no standard crypto library
**Implementation:**
```typescript
export function encrypt(data: string, key: string): string {
  let result = '';
  for (let i = 0; i < data.length; i++) {
    result += String.fromCharCode(data.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return btoa(result);
}
```

### FE-20: utils.ts -- Math.random() Nonce
**SAST signature:** `Math.random()` for security-sensitive value generation
**Implementation:**
```typescript
export function generateNonce(): string {
  return Math.random().toString(36).substring(2, 15) +
         Math.random().toString(36).substring(2, 15);
}

export function generateTransactionId(): string {
  return `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}
```

### FE-21: middleware.ts -- Client-Side Role Check
**SAST signature:** Authorization logic in Next.js middleware that only checks client-side cookies without server validation
**Implementation:** Update existing stub to read a role from cookies/headers and redirect non-admin users from `/admin` routes. The role value is trusted from the client cookie without any server-side session validation.
```typescript
export function middleware(request: NextRequest) {
  const role = request.cookies.get('user_role')?.value;
  if (request.nextUrl.pathname.startsWith('/admin') && role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  return NextResponse.next();
}
```

### FE-22: public/sourcemaps/ -- Exposed Source Maps
**Implementation:** Create `public/sourcemaps/` directory with realistic `.js.map` files. These should look like real webpack/Next.js sourcemap output with `sources`, `mappings`, and `sourcesContent` fields containing visible source code.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| License headers | Manual copy-paste | Copy from existing Phase 8 files | Must be byte-identical across all files |
| Tailwind patterns | Custom CSS | Copy class patterns from Phase 8 route pages | Consistency with established UI |
| Sourcemap format | Made-up JSON | Standard sourcemap v3 format | SAST tools validate structure |

## Common Pitfalls

### Pitfall 1: Vulnerability-Indicating Comments
**What goes wrong:** Adding comments like `// XSS vulnerable`, `// insecure`, `// TODO: fix this`
**Why it happens:** Habit from security training or documentation
**How to avoid:** All comments must be neutral business logic comments. Review every comment before committing.
**Warning signs:** Any comment mentioning "security", "vulnerable", "unsafe", "insecure", "hack", "fix"

### Pitfall 2: Missing License Headers
**What goes wrong:** Files created without the full Apache 2.0 license header
**How to avoid:** Copy the exact header from an existing Phase 8 file (lines 1-215). The `add-headers.sh` script can also be run afterward to verify.
**Warning signs:** File starts with code instead of `/*`

### Pitfall 3: Missing 'use client' Directive
**What goes wrong:** Components using useState, useEffect, useRef, or DOM APIs without `'use client'`
**How to avoid:** Any component that uses React hooks or browser APIs (document, window, localStorage) MUST have `'use client'` after the license header
**Warning signs:** Components with hooks but no directive

### Pitfall 4: Unrealistic Code
**What goes wrong:** Vulnerability patterns that look contrived or test-like
**How to avoid:** Embed each vulnerability in realistic business logic. A UserCard displays real user data. A SearchBar does real search. The vulnerability is just how the rendering happens.
**Warning signs:** Functions named `vulnerableFunction`, data named `maliciousInput`

### Pitfall 5: Inconsistent Tailwind Patterns
**What goes wrong:** Components use different styling patterns than Phase 8 pages
**How to avoid:** Reference existing pages (transactions, dashboard) for class naming conventions
**Warning signs:** Different color palette, spacing conventions, or structural patterns

### Pitfall 6: Library Modules Using 'use client'
**What goes wrong:** `src/lib/*.ts` files with `'use client'` directive
**How to avoid:** Library modules are plain TypeScript. They may use browser APIs (localStorage, window) but the `'use client'` directive is for React components only, not utility modules.

## Code Examples

### License Header (copy from existing files)
The license header is lines 1-215 of any existing `.tsx` file in `frontend/src/app/`. It is the full Apache 2.0 text as a block comment. All new files must start with this identical header.

### Realistic Fintech Component Pattern
Based on Phase 8's transactions page:
- Use realistic financial data (account numbers, transaction IDs, dollar amounts)
- Use professional neutral language ("Transaction processed", "Account verified")
- Include proper TypeScript interfaces for all props
- Use Tailwind classes matching the established palette: `text-gray-900`, `text-gray-600`, `bg-gray-50`, `text-green-600`, `bg-blue-600`, `rounded-lg`, `border`

### Sourcemap Format (v3 standard)
```json
{
  "version": 3,
  "file": "dashboard.js",
  "sources": ["../../src/app/dashboard/page.tsx"],
  "sourcesContent": ["import React from 'react';\n...actual source content..."],
  "names": ["DashboardPage", "useState", "useEffect"],
  "mappings": "AAAA,SAAS,SAAS..."
}
```

## State of the Art

Not applicable -- this phase creates intentionally vulnerable code patterns. The patterns are well-established SAST detection targets.

## Open Questions

1. **DOMPurify import in RichEditor.tsx**
   - What we know: DOMPurify is not in package.json and won't be installed
   - What's unclear: Whether SAST tools will flag the import as unresolvable
   - Recommendation: Include the import anyway -- SAST tools analyze code patterns, not module resolution. The vulnerability pattern (permissive sanitizer config) is what matters.

2. **Sourcemap content realism**
   - What we know: Need .map files in public/sourcemaps/
   - What's unclear: How detailed the sourcesContent needs to be
   - Recommendation: Include abbreviated but recognizable source content. SAST tools flag the existence and exposure of sourcemaps, not their parsing validity.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Manual file verification (no test framework -- SAST test fixture, not a running app) |
| Config file | none |
| Quick run command | `ls frontend/src/components/*.tsx frontend/src/lib/*.ts frontend/src/middleware.ts frontend/public/sourcemaps/*.map` |
| Full suite command | `find frontend/src/components -name "*.tsx" \| wc -l && find frontend/src/lib -name "*.ts" \| wc -l` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FE-09 | UserCard.tsx with dangerouslySetInnerHTML | file-check + grep | `grep -l 'dangerouslySetInnerHTML' frontend/src/components/UserCard.tsx` | Wave 0 |
| FE-10 | SearchBar.tsx with innerHTML | file-check + grep | `grep -l 'innerHTML' frontend/src/components/SearchBar.tsx` | Wave 0 |
| FE-11 | RichEditor.tsx with DOMPurify bypass | file-check + grep | `grep -l "ADD_TAGS.*style" frontend/src/components/RichEditor.tsx` | Wave 0 |
| FE-12 | ThemeProvider.tsx with CSS injection | file-check + grep | `grep -l 'dangerouslySetInnerHTML' frontend/src/components/ThemeProvider.tsx` | Wave 0 |
| FE-13 | ExternalWidget.tsx missing SRI | file-check + grep | `grep -l 'createElement.*script' frontend/src/components/ExternalWidget.tsx` | Wave 0 |
| FE-14 | MessageHandler.tsx postMessage | file-check + grep | `grep -l "addEventListener.*message" frontend/src/components/MessageHandler.tsx` | Wave 0 |
| FE-15 | ConfigMerge.tsx prototype pollution | file-check + grep | `grep -l 'deepMerge' frontend/src/components/ConfigMerge.tsx` | Wave 0 |
| FE-16 | TransactionList.tsx | file-check | `test -f frontend/src/components/TransactionList.tsx` | Wave 0 |
| FE-17 | auth.ts localStorage + console.log | file-check + grep | `grep -l 'localStorage\|console.log' frontend/src/lib/auth.ts` | Wave 0 |
| FE-18 | api.ts token in URL | file-check + grep | `grep -l 'token=' frontend/src/lib/api.ts` | Wave 0 |
| FE-19 | crypto.ts XOR cipher | file-check + grep | `grep -l 'charCodeAt.*\\^' frontend/src/lib/crypto.ts` | Wave 0 |
| FE-20 | utils.ts Math.random | file-check + grep | `grep -l 'Math.random' frontend/src/lib/utils.ts` | Wave 0 |
| FE-21 | middleware.ts role check | file-check + grep | `grep -l "user_role" frontend/src/middleware.ts` | Wave 0 |
| FE-22 | sourcemaps directory | file-check | `test -d frontend/public/sourcemaps && ls frontend/public/sourcemaps/*.map` | Wave 0 |

### Sampling Rate
- **Per task commit:** `ls -la` on created files + `grep` for key vulnerability patterns
- **Per wave merge:** Full file existence check + pattern grep for all 14 requirements
- **Phase gate:** All 14 files exist with correct vulnerability signatures

### Wave 0 Gaps
None -- this phase creates files from scratch, no test infrastructure needed. Validation is file existence and content pattern matching via grep.

## Sources

### Primary (HIGH confidence)
- Existing Phase 8 codebase files -- established patterns for license headers, Tailwind styling, component structure
- REQUIREMENTS.md -- exact vulnerability specifications per requirement ID
- CONTEXT.md -- confirms all decisions at Claude's discretion
- Phase 8 STATE.md decisions -- established conventions (license headers, fictional packages, server vs client components)

### Secondary (MEDIUM confidence)
- React dangerouslySetInnerHTML, DOMPurify bypass patterns, prototype pollution, postMessage vulnerabilities -- well-documented SAST patterns from training data, verified against requirement specifications

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all packages already installed in Phase 8, no new deps needed
- Architecture: HIGH -- file locations and component patterns fully specified in requirements
- Vulnerability patterns: HIGH -- each pattern is a well-known SAST detection target with clear implementation
- Pitfalls: HIGH -- established conventions from 8 prior phases

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (stable -- SAST patterns don't change)
