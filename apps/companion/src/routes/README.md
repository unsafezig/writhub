# Routes

TanStack Start uses **file-based routing**. Every `.tsx` file in this directory
defines a route. Do **not** create `src/pages/`, `src/routes/_app/index.tsx`, or
`app/layout.tsx` — those are Next.js / Remix conventions. The only root layout
is `src/routes/__root.tsx`.

| File | URL |
| --- | --- |
| `index.tsx` | `/` |
| `about.tsx` | `/about` |
| `users/index.tsx` | `/users` |
| `users/$id.tsx` | `/users/:id` (dynamic — bare `$`, no curly braces) |
| `_layout.tsx` | layout route (renders children via `<Outlet />`) |
| `__root.tsx` | app shell — wraps every page; preserve `<Outlet />` |

`routeTree.gen.ts` is auto-generated. Don't edit it by hand.

## API routes (this app is the phone app's backend)

`api/public/*.ts` in this app are **thin wrappers**: each file only calls
`createFileRoute(...)` with `handlers` imported from
`@writhub/shared-api/endpoints/<name>`. All endpoint logic, zod schemas and
the Supabase integration live in `packages/shared-api` and are shared with
`apps/web`. Edit behavior there, never in the wrappers.

The phone app (`apps/mobile`) calls these operations through the typed client
generated from the zod schemas (`npm run gen:api` here regenerates
`apps/mobile/lib/api.gen.ts`). The `apiHandlers` helper verifies the caller's
Supabase session token on every operation not marked public.
