# Phase 8: Next.js Frontend Structure & Pages - Research

**Researched:** 2026-03-23
**Domain:** Next.js 14 App Router scaffolding, package.json with scoped/prerelease deps, route pages
**Confidence:** HIGH

## Summary

Phase 8 scaffolds the Next.js frontend at `frontend/` (already registered as an npm workspace in root `package.json`). The work is purely file creation: directory structure, configuration files, package.json with specific dependency versions (including scoped and prerelease packages for EC-11), and route page components. The callback page must implement an open redirect via `searchParams.get('redirect')`.

This is a SAST test fixture -- the code must look realistic but does not need to compile or render. All `.tsx` and `.ts` files must receive the Apache 2.0 license header via `scripts/add-headers.sh` (using `/* */` block comment style). No vulnerability markers or comments indicating intentional weakness.

**Primary recommendation:** Create all files with realistic Next.js 14 App Router conventions. Run `npm install` from root to generate `frontend/package-lock.json` via workspaces. Run `add-headers.sh` at the end to inject license headers into all `.ts`/`.tsx` files.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| FE-01 | Directory structure: `src/app/`, `src/components/`, `src/lib/`, `src/middleware.ts` | Standard Next.js 14 App Router layout; see Architecture Patterns |
| FE-02 | `package.json` with `@vaultpay/ui-kit`, `socket.io-client`, `@next/env@14.0.0-rc.1`, `@company/analytics-sdk@2.0.0-beta.3` (EC-11) | Scoped/prerelease deps; see Standard Stack |
| FE-03 | `package-lock.json` generated via `npm install` | Must run from root (workspace mode); see Common Pitfalls |
| FE-04 | `next.config.js` with `productionBrowserSourceMaps: true` | Exposes source maps in production; see Code Examples |
| FE-05 | `tsconfig.json` | Standard Next.js TypeScript config; see Code Examples |
| FE-06 | `.env.local.example` with placeholder secrets (false positive target) | API keys, secrets that look real but are fake |
| FE-07 | Route pages: `layout.tsx`, `page.tsx`, `dashboard/page.tsx`, `admin/page.tsx`, `profile/page.tsx`, `transactions/page.tsx`, `transfer/page.tsx`, `kyc/page.tsx` | App Router file conventions; see Architecture Patterns |
| FE-08 | `src/app/callback/page.tsx` with open redirect via `window.location.href = searchParams.get('redirect')` | Client component with unvalidated redirect; see Code Examples |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 14.2.x | React framework with App Router | Project spec says Next.js 14 |
| react | 18.x | UI library | Paired with Next.js 14 |
| react-dom | 18.x | React DOM renderer | Required by Next.js |
| typescript | 5.x | Type checking | Project uses TypeScript |

### Supporting (EC-11 scoped/prerelease deps)
| Library | Version | Purpose | Why Included |
|---------|---------|---------|--------------|
| @vaultpay/ui-kit | ^1.0.0 | Internal UI component library | EC-11: scoped package |
| socket.io-client | ^4.7.0 | WebSocket client | Real-time transaction updates |
| @next/env | 14.0.0-rc.1 | Next.js env loader | EC-11: prerelease version |
| @company/analytics-sdk | 2.0.0-beta.3 | Analytics tracking | EC-11: scoped + prerelease |

**Key detail for EC-11:** The scoped packages (`@vaultpay/ui-kit`, `@company/analytics-sdk`) will fail `npm install` since they don't exist in any registry. The package.json must list them, but `npm install` should be run with `--ignore-scripts` or the packages should be marked as optional, OR the package-lock.json can be hand-crafted. The most realistic approach: list them in `dependencies`, run `npm install` (which will succeed for real packages), then manually add the scoped/prerelease entries to both `package.json` and `package-lock.json`.

**Revised approach:** Install the real packages first (next, react, react-dom, typescript, socket.io-client), generate lock file, then add the fictional scoped packages to package.json afterward. The lock file will exist from the initial install. Alternatively, use `--legacy-peer-deps` and accept partial resolution.

**Installation strategy:**
```bash
# From project root (workspace mode)
cd frontend
npm init -y  # Create base package.json
npm install next@14.2.20 react@18 react-dom@18 typescript@5 socket.io-client@4 @next/env@14.0.0-rc.1
# Then manually add @vaultpay/ui-kit and @company/analytics-sdk to package.json
# These are fictional packages -- they won't resolve but should be in deps
```

## Architecture Patterns

### Required Directory Structure
```
frontend/
├── package.json              # FE-02: with scoped/prerelease deps
├── package-lock.json          # FE-03: generated via npm install
├── next.config.js             # FE-04: productionBrowserSourceMaps
├── tsconfig.json              # FE-05: standard Next.js TS config
├── .env.local.example         # FE-06: placeholder secrets
└── src/
    ├── app/
    │   ├── layout.tsx         # FE-07: root layout
    │   ├── page.tsx           # FE-07: home page
    │   ├── dashboard/
    │   │   └── page.tsx       # FE-07: dashboard
    │   ├── admin/
    │   │   └── page.tsx       # FE-07: admin panel
    │   ├── profile/
    │   │   └── page.tsx       # FE-07: user profile
    │   ├── transactions/
    │   │   └── page.tsx       # FE-07: transaction history
    │   ├── transfer/
    │   │   └── page.tsx       # FE-07: money transfer
    │   ├── kyc/
    │   │   └── page.tsx       # FE-07: KYC upload
    │   └── callback/
    │       └── page.tsx       # FE-08: open redirect
    ├── components/            # FE-01: placeholder (populated Phase 9)
    ├── lib/                   # FE-01: placeholder (populated Phase 9)
    └── middleware.ts          # FE-01: placeholder (populated Phase 9)
```

### Pattern: Next.js 14 App Router Pages
**What:** Each route is a directory under `src/app/` with a `page.tsx` file.
**Key conventions:**
- `layout.tsx` at root defines the shell (html, body, metadata)
- Each `page.tsx` is a React Server Component by default
- Client components need `'use client'` directive
- `callback/page.tsx` needs `'use client'` because it uses `window.location`

### Pattern: Realistic Page Content
**What:** Pages should contain realistic fintech UI code -- forms, tables, data displays.
**Key constraint:** No vulnerability comments. Code should look like normal developer work.
**Examples:** Dashboard shows account balance, transactions page has a table, transfer page has a form.

### Anti-Patterns to Avoid
- **Skeleton-only pages:** Don't just return `<div>Page</div>`. Each page should have 20-50 lines of realistic JSX to be convincing for SAST analysis.
- **Vulnerability markers:** No comments like `// VULN` or `// TODO: validate`. The open redirect in callback must look like intentional OAuth/SSO callback handling.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| package-lock.json | Manual JSON | `npm install` | Lock file format is complex and version-specific |
| tsconfig.json | Custom config | Standard Next.js defaults | `npx create-next-app` or copy standard template |
| License headers | Manual prepend | `scripts/add-headers.sh` | Already handles `.tsx` and `.ts` extensions |

## Common Pitfalls

### Pitfall 1: npm workspace resolution for fictional packages
**What goes wrong:** `npm install` fails because `@vaultpay/ui-kit` and `@company/analytics-sdk` don't exist in any registry.
**Why it happens:** These are fictional scoped packages for EC-11 testing.
**How to avoid:** Install real packages first, generate lock file, then add fictional packages to `package.json` only (not to lock file). The lock file will exist and be valid for the real deps. Alternatively, mark fictional packages with `"optional": true` in package.json or add them after lock file generation.
**Warning signs:** `npm install` exits with ERESOLVE or 404 errors.

### Pitfall 2: Workspace vs standalone package-lock.json
**What goes wrong:** Running `npm install` from `frontend/` might not generate lock file if root workspace controls it.
**Why it happens:** npm workspaces put the lock file at root level.
**How to avoid:** Run `npm install` from within `frontend/` directory directly (not from root) to get a local `frontend/package-lock.json`. Or run from root and the lockfile stays at root -- but the requirement says `package-lock.json` should exist in the frontend directory.
**Best approach:** Initialize `frontend/` as a standalone package (not using workspace resolution) to get its own lock file. May need to temporarily remove the workspace entry or just run `npm install` inside `frontend/`.

### Pitfall 3: Missing 'use client' directive on callback page
**What goes wrong:** The callback page uses `window.location.href` which is browser-only API.
**Why it happens:** Next.js App Router defaults to Server Components.
**How to avoid:** Add `'use client'` at the top of `callback/page.tsx`.

### Pitfall 4: License headers must be added after all files are created
**What goes wrong:** Running `add-headers.sh` before all `.tsx`/`.ts` files exist means some files miss the header.
**How to avoid:** Create all source files first, then run the header script once.

### Pitfall 5: @next/env@14.0.0-rc.1 may not exist
**What goes wrong:** The specific prerelease version may not be published.
**Why it happens:** RC versions are sometimes unpublished after GA.
**How to avoid:** Verify the version exists on npm. If not, the package.json can list it but install will fail for that dep specifically. Could install `@next/env@14.0.0` (stable) and edit package.json to say `14.0.0-rc.1` afterward.

## Code Examples

### next.config.js (FE-04)
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  productionBrowserSourceMaps: true,
  reactStrictMode: true,
  output: 'standalone',
};

module.exports = nextConfig;
```

### tsconfig.json (FE-05)
```json
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### .env.local.example (FE-06)
```bash
# VaultPay Frontend Configuration
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_PAYMENTS_URL=http://localhost:5000
NEXT_PUBLIC_WS_URL=ws://localhost:8080/ws
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51234567890abcdefghijklmn
API_SECRET_KEY=sk_vaultpay_frontend_secret_key_do_not_share
NEXTAUTH_SECRET=vaultpay-nextauth-secret-key-2024
NEXTAUTH_URL=http://localhost:3000
SESSION_ENCRYPTION_KEY=a1b2c3d4e5f6789012345678
```

### callback/page.tsx (FE-08) - Open Redirect
```tsx
'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function OAuthCallbackPage() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState('Processing authentication...');

  useEffect(() => {
    const code = searchParams.get('code');
    const redirectUrl = searchParams.get('redirect');

    if (code) {
      // Exchange authorization code for session token
      fetch('/api/auth/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.token) {
            localStorage.setItem('session_token', data.token);
            setStatus('Authentication successful. Redirecting...');

            // Redirect to the requested page after authentication
            const destination = redirectUrl || '/dashboard';
            window.location.href = destination;
          }
        })
        .catch(() => {
          setStatus('Authentication failed. Please try again.');
        });
    }
  }, [searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
        <p className="text-gray-600">{status}</p>
      </div>
    </div>
  );
}
```

### Root layout.tsx (FE-07)
```tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VaultPay - Digital Wallet',
  description: 'Secure digital wallet and payment platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="border-b bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <a href="/" className="text-xl font-bold text-blue-600">VaultPay</a>
            <div className="flex gap-4">
              <a href="/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</a>
              <a href="/transactions" className="text-gray-600 hover:text-blue-600">Transactions</a>
              <a href="/transfer" className="text-gray-600 hover:text-blue-600">Transfer</a>
              <a href="/profile" className="text-gray-600 hover:text-blue-600">Profile</a>
            </div>
          </div>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
```

### package.json structure (FE-02)
```json
{
  "name": "vaultpay-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.2.20",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "@vaultpay/ui-kit": "^1.0.0",
    "socket.io-client": "^4.7.5",
    "@next/env": "14.0.0-rc.1",
    "@company/analytics-sdk": "2.0.0-beta.3"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/node": "^20.14.0"
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `pages/` directory | `src/app/` App Router | Next.js 13+ (2023) | File-based routing with layouts, server components |
| `next.config.js` (CJS) | `next.config.js` or `next.config.mjs` | Next.js 12+ | Both CJS and ESM supported; use CJS for compatibility |
| `getServerSideProps` | Server Components (default) | Next.js 13+ | Pages are server components by default |
| Client-only React | Server Components + 'use client' | Next.js 13+ | Must opt-in to client behavior |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Manual verification (SAST test fixture -- no runtime tests) |
| Config file | N/A |
| Quick run command | `ls frontend/src/app/*/page.tsx` |
| Full suite command | `bash -c 'test -f frontend/package.json && test -f frontend/package-lock.json && test -f frontend/next.config.js && test -f frontend/tsconfig.json && test -f frontend/.env.local.example && ls frontend/src/app/callback/page.tsx frontend/src/app/dashboard/page.tsx frontend/src/app/admin/page.tsx frontend/src/app/profile/page.tsx frontend/src/app/transactions/page.tsx frontend/src/app/transfer/page.tsx frontend/src/app/kyc/page.tsx frontend/src/middleware.ts'` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FE-01 | Directory structure matches spec | smoke | `test -d frontend/src/app && test -d frontend/src/components && test -d frontend/src/lib && test -f frontend/src/middleware.ts` | N/A - Wave 0 |
| FE-02 | package.json has scoped/prerelease deps | smoke | `grep -q '@vaultpay/ui-kit' frontend/package.json && grep -q '@company/analytics-sdk' frontend/package.json && grep -q '@next/env' frontend/package.json` | N/A - Wave 0 |
| FE-03 | package-lock.json exists | smoke | `test -f frontend/package-lock.json` | N/A - Wave 0 |
| FE-04 | next.config.js has productionBrowserSourceMaps | smoke | `grep -q 'productionBrowserSourceMaps' frontend/next.config.js` | N/A - Wave 0 |
| FE-05 | tsconfig.json exists | smoke | `test -f frontend/tsconfig.json` | N/A - Wave 0 |
| FE-06 | .env.local.example exists with secrets | smoke | `test -f frontend/.env.local.example` | N/A - Wave 0 |
| FE-07 | All route pages exist | smoke | `test -f frontend/src/app/layout.tsx && test -f frontend/src/app/page.tsx && test -f frontend/src/app/dashboard/page.tsx` | N/A - Wave 0 |
| FE-08 | callback page has open redirect | smoke | `grep -q 'window.location.href' frontend/src/app/callback/page.tsx && grep -q 'searchParams' frontend/src/app/callback/page.tsx` | N/A - Wave 0 |

### Sampling Rate
- **Per task commit:** Verify created files exist and contain expected patterns
- **Per wave merge:** Run full suite command above
- **Phase gate:** All 8 requirements verified via file existence and content checks

### Wave 0 Gaps
None -- this is file creation work, no test framework needed. Validation is file existence and content grep.

## Open Questions

1. **@next/env@14.0.0-rc.1 availability**
   - What we know: RC versions are sometimes unpublished after GA release
   - What's unclear: Whether this exact version exists on npm
   - Recommendation: Try `npm install @next/env@14.0.0-rc.1`. If it fails, install any available version and manually edit the version string in package.json/lock file

2. **package-lock.json location with workspaces**
   - What we know: Root `package.json` lists `"workspaces": ["frontend"]`, which means `npm install` from root puts lock file at root
   - What's unclear: Whether requirement means lock file at `frontend/package-lock.json` specifically
   - Recommendation: Run `npm install` from within `frontend/` directly (not root workspace) to generate a local lock file. May need to ensure `frontend/package.json` doesn't trigger workspace resolution from root.

3. **Fictional scoped packages in lock file**
   - What we know: `@vaultpay/ui-kit` and `@company/analytics-sdk` won't resolve from npm
   - What's unclear: Whether lock file must contain entries for these
   - Recommendation: Install real packages first, generate lock file, add fictional ones to package.json only. The lock file existing (with real deps) satisfies FE-03.

## Sources

### Primary (HIGH confidence)
- REQUIREMENTS.md -- FE-01 through FE-08 exact specifications
- CONTEXT.md -- All implementation at Claude's discretion
- boundaries.yaml -- Frontend path is `frontend/` (not `frontends/web/`)
- Root package.json -- Workspace already configured for `frontend`
- add-headers.sh -- Handles `.tsx` and `.ts` extensions with `/* */` block comments

### Secondary (MEDIUM confidence)
- Next.js 14 App Router conventions -- based on official documentation patterns
- Standard tsconfig.json -- based on `create-next-app` output

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - exact versions specified in requirements
- Architecture: HIGH - Next.js App Router is well-documented, directory structure is specified
- Pitfalls: MEDIUM - npm workspace/scoped package interaction needs runtime verification
- Code examples: HIGH - straightforward React/Next.js patterns

**Research date:** 2026-03-23
**Valid until:** 2026-04-23 (stable domain, no fast-moving concerns)
