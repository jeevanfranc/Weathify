# Copilot Instructions — Weathify

## Project structure
- Monorepo: Next.js/TypeScript frontend (`localhost:3000`), Express backend (`localhost:5000`)
- Auth: JWT stored in httpOnly cookies, CORS between the two origins
- Database: PostgreSQL
- Shared types live in `types/`, not inline in components
- Custom hooks pattern used for shared logic (see `useAuth.ts`)
- Routing: file-based (Next.js App Router conventions)
## Working style — read this before making changes
- I am actively learning React/Next.js migration and AI-assisted development. Prioritize teaching over speed: explain non-obvious decisions in code comments.
- Before making any change that touches more than one file, or changes existing behavior (not just adding new code), stop and describe your plan first. Wait for confirmation before proceeding.
- Never introduce a new library, pattern, or architectural approach without asking first — flag it as a suggestion instead and let me decide.
- When migrating vanilla JS to React, preserve the original logic and validation exactly. Do not add features, extra state, or "improvements" I didn't ask for.
- Add a short comment above any line where the React version behaves meaningfully differently from the original vanilla JS (e.g. timing changes from useEffect, cleanup functions that didn't exist before).
## Testing
- No test suite exists yet — if you add one, explain your choice of test runner and ask before installing new dependencies.
## Style
- Do not change existing CSS/Tailwind classes when migrating a page — carry them over as-is.