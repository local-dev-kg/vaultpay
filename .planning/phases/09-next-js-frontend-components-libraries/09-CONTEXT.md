# Phase 9: Next.js Frontend Components & Libraries - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Create all vulnerable React components, library modules, client-side middleware, and exposed sourcemaps for the Next.js frontend. Each file implements specific SAST vulnerability patterns (XSS, prototype pollution, insecure crypto, credential exposure, missing SRI, etc.) per the requirements map.

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase. Components and libraries should follow the same realistic fintech styling established in Phase 8 route pages while embedding the specified vulnerability patterns naturally.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 8 route pages in frontend/src/app/ — established layout patterns, Tailwind styling
- frontend/src/middleware.ts — stub exists from Phase 8, needs client-side role check implementation
- frontend/src/components/.gitkeep and frontend/src/lib/.gitkeep — directories ready

### Established Patterns
- Next.js App Router with 'use client' directives where needed
- Tailwind CSS for styling (globals.css with directives)
- Apache 2.0 license headers on all .tsx/.ts files (via add-headers.sh)
- Realistic fintech UI content with no vulnerability-indicating comments

### Integration Points
- Components imported by route pages in src/app/
- Library modules imported by components and pages
- middleware.ts at src/ root for Next.js middleware

</code_context>

<specifics>
## Specific Ideas

No specific requirements — infrastructure phase

</specifics>

<deferred>
## Deferred Ideas

None

</deferred>
