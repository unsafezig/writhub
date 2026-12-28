# Writhub Web (@writhub/web)

Public website and author/publisher workspace. Part of the `writhub`
monorepo — see the repo-root README for the full picture.

- Dev: `npm run dev:web` (from repo root), or `npm run dev` here.
- Build: `npm run build` produces the static SPA in `dist/client`,
  published to GitHub Pages (custom domain katselin.fi via `public/CNAME`).
- Env: copy `.env.example` to `.env` (Supabase URL + publishable key,
  `VITE_SITE_URL=https://katselin.fi`).
- API calls go over HTTP to the companion server (`apps/companion`);
  GitHub Pages itself cannot run the `/api/public/*` server routes.
- Shared API code (endpoints, schemas, Supabase integration) lives in
  `packages/shared-api` — edit it there, not in this app's route wrappers.
