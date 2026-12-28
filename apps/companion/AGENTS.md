# Writhub companion (API server) — agent instructions

Part of the Lovable-free `writhub` monorepo. Read the repo-root README first.

This app is the phone app's backend and the runtime host for the shared API.

- **Shared API lives in `packages/shared-api`.** Endpoint handlers, zod
  schemas, and the Supabase integration are edited there only. This app's
  `src/routes/api/public/*.ts` are thin `createFileRoute` wrappers — don't
  put logic in them.
- **Phone client generation:** `npm run gen:api` (here) regenerates
  `apps/mobile/lib/api.gen.ts` + contract from the shared endpoints via
  `scripts/api-contract.ts`. The plugin also runs on dev-server start.
- **Runtime:** built with `npm run build` → `dist/server/server.js`, served
  by `npm start` (`server-node.mjs`, Node). Cron endpoints authenticate with `CRON_SECRET`
  (legacy `LOVABLE_CRON_SECRET` names still accepted).
- **Database:** migrations live in repo-root `database/migrations` and are
  ours to edit. Generated types live in
  `packages/shared-api/src/integrations/supabase/types.ts` — regenerate from
  the live schema instead of hand-editing.
- **Secrets** belong in `.env` (gitignored); `.env.example` lists the keys.
