# K Pearl Agency — Architecture

## 1. Overview

K Pearl uses a frontend-first architecture backed directly by Supabase services.

```text
Browser
  ↓
React + TypeScript + Vite
  ↓
Pages / Features / Hooks
  ↓
Services
  ↓
Repositories
  ↓
Supabase JS
  ├── Auth
  ├── Postgres
  ├── Storage
  ├── Realtime (only where justified)
  └── Edge Functions (only for privileged/server-side workflows)
```

There is no Django or standalone application server.

## 2. Frontend structure

Feature-oriented organization is preferred.

- `pages/` route-level screens.
- `features/` user-facing workflows.
- `entities/` reusable domain concepts.
- `components/` shared UI and layout.
- `hooks/` reusable state/orchestration.
- `services/` business logic.
- `repositories/` Supabase access.
- `schemas/` Zod validation.
- `lib/` cross-cutting utilities.
- `types/` shared application types.

## 3. Data flow

A property search should look like:

`PropertySearchPage → useProperties() → propertyService.search() → propertyRepository.search() → Supabase`

A property enquiry:

`PropertyEnquiryForm → useCreateInquiry() → inquiryService.create() → inquiryRepository.create() → Supabase`

Components must not call Supabase directly.

## 4. Public vs staff application

The same React application may host:
- public routes under `/`
- staff routes under `/staff`

The staff area has its own authenticated shell.

Authorization is enforced by Supabase RLS.

## 5. Supabase responsibilities

Postgres:
- properties
- property media metadata
- enquiries
- profiles/staff roles
- service/content records where needed

Auth:
- staff authentication
- optional public user authentication for favorites

Storage:
- property media
- agency assets if needed

Edge Functions:
- privileged workflows
- integrations requiring secrets
- notifications where needed

Do not create an Edge Function merely to wrap a simple public Postgres query.

## 6. SEO

Public property detail pages must have stable, readable slugs.

Use route-level metadata and structured content.

If the project later requires SSR/SSG for SEO, document the architectural change before migrating away from Vite SPA. MVP should remain Vite unless an SEO requirement makes the tradeoff necessary.

The static public routes are prerendered at build time for performance
(ADR-014, §8). There is still no SSR and no server.

## 7. Error handling

Repositories normalize Supabase/database errors into application-level errors.

Services handle domain validation.

UI handles:
- loading
- empty
- error
- success
states explicitly.

## 8. Rendering and loading

ADR-014 (proposed) covers this, along with `docs/launch-audit.md` §Performance.

- **Prerendered static routes.** `npm run build` prerenders every route in
  `src/app/prerenderRoutes.ts` to `dist/<route>.html`, using
  `src/entry-server.tsx` and `scripts/prerender.mjs`. The browser hydrates
  that HTML. All other routes get the empty `spa.html` shell and render
  client-side.
- **Rules for code on a prerendered route:**
  - Nothing may touch `window`/`document` at import or during render.
  - The first render must match the server's: data regions show their loading
    state (`isPending`), with no time- or locale-dependent output unless it is
    marked `suppressHydrationWarning`.
  - `src/entry-server.test.tsx` checks every prerendered route renders in Node.
- **Route code-splitting.** Public pages use React Router's route-level `lazy`
  (`page()` in `app/router.tsx`). The matched page module is loaded *before*
  render, which keeps hydration to a single pass. Staff pages still use
  `React.lazy` with the layout's `<Suspense>`, because they are never
  prerendered.
- **Supabase client** (`lib/supabase.ts`) is created on first use through a
  dynamic import (`getSupabase()`), so its ~57 KB (gz) chunk is not on the
  critical rendering path. Repositories `await getSupabase()`. Nothing else
  may import it (ESLint).
- **Startup code stays light.** `lib/env.ts` validates by hand rather than with
  Zod, which loads with the form and search chunks instead of the entry chunk.
- **Layout stability:**
  - Async regions reserve their final shape while loading: property-grid
    skeletons, the Contact details skeleton, and the footer contact rows.
  - The route-chunk fallback is full-height, so the footer never jumps into
    view.

