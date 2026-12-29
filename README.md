# Writhub

Writhub is the marketplace where authors and publishers meet: authors publish
their books, publishers discover and request access, and approved publishers
read manuscripts inside Writhub.

This repository is a **Lovable-free monorepo** (npm workspaces):

| Path | What |
| --- | --- |
| `apps/web` | Public website + author/publisher workspace (TanStack Start, SPA build) |
| `apps/companion` | API server for the phone app (TanStack Start SSR, Node runtime) |
| `apps/mobile` | Expo (iOS/Android) app — standalone package, not in workspaces |
| `packages/shared-api` | The one shared API: endpoint handlers, zod schemas, Supabase integration |
| `database/migrations` | Our own SQL migrations (apply with the Supabase CLI) |

The apps' `src/routes/api/public/*.ts` files are thin `createFileRoute`
wrappers over `@writhub/shared-api/endpoints/*`. **Edit API behavior only in
`packages/shared-api`** — never copy-paste between apps.

## Domain & hosting

- Domain: **katselin.fi** (will move to `writhub.fi` when acquired). Configure
  via `SITE_URL` / `VITE_SITE_URL`; `apps/web/public/CNAME` pins the Pages
  custom domain to katselin.fi.
- **Web → GitHub Pages.** The web app builds as a static SPA
  (`.github/workflows/pages.yml` publishes `apps/web/dist/client`).
  GitHub Pages cannot run SSR or `/api/public/*` server routes — those need a
  runtime host: the companion API deploys to **Fly.io** as `api.katselin.fi`
  (`Dockerfile.api` + `fly.toml` at the repo root; `fly deploy` from here).
  The web workspace targets it via `VITE_API_BASE_URL`, the phone app via
  `EXPO_PUBLIC_API_URL`. Full deployment steps, costs and scaling triggers
  (Fly + Supabase) are in [docs/deployment-plan.md](docs/deployment-plan.md).

## Development

```sh
npm install            # from the repo root (workspaces: web, companion, shared-api)
npm run dev:web        # web dev server
npm run build:web      # SPA build -> apps/web/dist/client
npm run build:companion
npm run typecheck
npm test
```

Copy each app's `.env.example` to `.env` and fill in the Supabase values.
Secrets never go in the repo.

## Generated API client

The phone's typed client is generated from the shared endpoints:
in `apps/companion`, `npm run gen:api` writes `apps/mobile/lib/api.gen.ts`
(updates `apps/mobile/lib/api-contract.json`). The web workspace's client is
then refreshed with `npm run gen:web-api -w @writhub/web`.
