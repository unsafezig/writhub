# Database migrations

Our own migration history (formerly managed inside Lovable). Apply with the
Supabase CLI against the project configured in `.env` (`SUPABASE_URL` /
project ref):

```sh
supabase link --project-ref <ref>
supabase db push
```

Files here are consolidated from the two legacy repos: the foundation schema
(from the companion repo) and the signup-trigger restore (from the web repo).
Going forward, add new migrations in this directory with the next number and
keep the generated `src/integrations/supabase/types.ts` (in
`packages/shared-api`) in sync with the live schema (`supabase gen types`).
