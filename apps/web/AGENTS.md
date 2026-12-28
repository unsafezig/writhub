# Writhub web app — agent instructions

Part of the Lovable-free `writhub` monorepo. Read the repo-root README first.

- **Shared API lives in `packages/shared-api`.** Endpoint handlers, zod
  schemas, and the Supabase integration are edited there only. This app's
  `src/routes/api/public/*.ts` are thin `createFileRoute` wrappers — don't
  put logic in them.
- **Web builds as an SPA for GitHub Pages.** `/api/public/*` server routes
  are not reachable on static hosting; the API is served by
  `apps/companion` on a Node runtime. Keep client code talking to the API
  over HTTP (`src/lib/web-api-client.ts`), not to server-only modules.
- **Domain:** https://katselin.fi (`SITE_URL` / `VITE_SITE_URL` env; will move
  to writhub.fi). Keep origins env-driven, never hardcode a host.
- **Database:** migrations live in repo-root `database/migrations` and are
  ours to edit. Generated types live in
  `packages/shared-api/src/integrations/supabase/types.ts` — regenerate from
  the live schema instead of hand-editing.
- **Secrets** belong in `.env` (gitignored); `.env.example` lists the keys.
  Never commit values, and keep `LOVABLE_API_KEY`-style secrets out of
  browser code entirely.
