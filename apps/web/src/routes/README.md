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
| `posts/{-$category}.tsx` | `/posts/:category?` (optional segment) |
| `files/$.tsx` | `/files/*` (splat — read via `_splat` param, never `*`) |
| `_layout.tsx` | layout route (renders children via `<Outlet />`) |
| `__root.tsx` | app shell — wraps every page; preserve `<Outlet />` |

`routeTree.gen.ts` is auto-generated. Don't edit it by hand.

## API routes

`api/public/*.ts` in this app are **thin wrappers**: each file only calls
`createFileRoute(...)` with `handlers` imported from
`@writhub/shared-api/endpoints/<name>`. All endpoint logic, zod schemas and
the Supabase integration live in `packages/shared-api` and are shared with
`apps/companion`. Edit behavior there, never in the wrappers.

Note the web app builds as a static SPA for GitHub Pages: these server routes
are not reachable on static hosting. The API is served at runtime by
`apps/companion`; the browser calls it over HTTP (`src/lib/web-api-client.ts`).
