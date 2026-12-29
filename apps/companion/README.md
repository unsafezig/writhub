# Writhub Companion (@writhub/companion)

API server for the Writhub phone app (`apps/mobile`), and the runtime host
for the shared API used by the web workspace. Part of the `writhub`
monorepo — see the repo-root README.

- Dev: `npm run dev` here (the api-contract plugin watches the shared
  endpoints and regenerates the phone's typed client).
- Build: `npm run build` → `dist/server/server.js`, served on Node by
  `npm start` (`server-node.mjs`, `PORT` env respected).
- Production deploy: **Fly.io** — from the repo root, `fly deploy` uses
  `Dockerfile.api` + `fly.toml` (app `writhub-api`, region `ams`, custom
  domain `api.katselin.fi`). Secrets via `fly secrets`; see
  [docs/deployment-plan.md](../../docs/deployment-plan.md) at the repo root.
- Env: copy `.env.example` to `.env` (Supabase server keys, `CRON_SECRET`).
- `npm run gen:api` regenerates `apps/mobile/lib/api.gen.ts` from the
  endpoints in `packages/shared-api`.
- Endpoint logic lives in `packages/shared-api`; this app's
  `src/routes/api/public/*.ts` files are thin route wrappers only.
