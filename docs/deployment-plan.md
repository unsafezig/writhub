# Deployment- ja skaalautumissuunnitelma

Päätökset (28.12.2026): frontend GitHub Pagesissa (katselin.fi), API
Fly.io:ssa, tietokanta ja auth Supabase-hostattuna. Nykytilanne: julkiset
sivut toimivat Pagesissa; kirjautuminen toimii selaimesta suoraan Supabase
Authiin. Puuttuva pala on datakerros: web-client kutsuu `/api/public/*`
suhteellisesti ja companion ei ole vielä deployattuna. Siihen asti
kirjautumisreitti (`/auth`) näyttää tarkoituksella "Accounts are opening
soon" -näkymän (`ACCOUNTS_COMING_SOON` lippu, `apps/web/src/routes/auth.tsx`);
lomake palaa kun lippu asetetaan `false`:ksi vaiheen A deployauksen jälkeen.

## Vaihe A — Companion Fly.ioon (api.katselin.fi)

Repon puolelta (tehty):

- `Dockerfile.api` (juuressa): monorepo-build — `npm ci` workspaces,
  `npm run build:companion`, runtime-image vain palvelimelle tarvittavilla
  osilla; käynnistys `node apps/companion/server-node.mjs`
- `fly.toml` (juuressa): sovellus `writhub-api`, alue `ams`,
  `shared-cpu-1x` 512 MB, `min_machines_running = 1`, portti 3000,
  automaattinen HTTPS-palvelu

Käsin tehtävät vaiheet (vaativat tilejä):

1. Asenna flyctl ja kirjaudu: `fly auth login`
2. `fly apps create writhub-api`
3. Salaisuudet Flyyn (service-role-avain on vain Supabase-dashboardissa —
   älä koskaan gitin tai selainkoodin kautta):
   `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
   `CRON_SECRET` (generoi itse, esim. `openssl rand -hex 32`)
4. DNS (Zoner): `api.katselin.fi` **CNAME** → `writhub-api.fly.dev`
5. Sertifikaatti: `fly certs add api.katselin.fi`
6. Deploy: `fly deploy` repon juuresta
7. Smoke-testi: `GET https://api.katselin.fi/api/public/version` → 200

Kustannusarvio (Fly, Eurooppa, aina päällä): 512 MB kone ~4,25 $/kk +
egress 0,02 $/GB. Fly Free -kreditti 5 $/kk kattaa beetakäytön ja pienen
tuotannon (ks. alla). Developer-sopimus on pay-as-you-go ilman
kuukausimaksua — kustannus realisoituu vasta asiakasliikenteen myötä.

## Vaihe B — Web kiinni APIin

Repon puolelta (tehty):

- `apps/web/src/lib/web-api-client.ts`: API-pohja tulee env-muuttujasta
  `VITE_API_BASE_URL` (oletus tyhjä = sama origin kehityksessä)
- Pages-workflow lukee repo-muuttujan `VITE_API_BASE_URL`

Käsin: lisää repo-muuttuja `VITE_API_BASE_URL=https://api.katselin.fi`
(Settings → Secrets and variables → Actions → Variables), ja
Supabase-dashboardissa Authentication → URL Configuration:
Site URL `https://katselin.fi`, Redirect URLs `https://katselin.fi/**`.

Testi: kirjaudu katselin.fi:ssä, `/desk` lataa kirjat API:n kautta;
publisher-hakemuslomake toimii.

## Vaihe C — Mobiili

- `.env`:ään `EXPO_PUBLIC_API_URL=https://api.katselin.fi`
- EAS-build ja end-to-end-savu: kirjaudu → kirjat → käsikirjoitusversio

## Vaihe D — Writ-vastaanotin

- Endpoint + validaatio `packages/shared-api`:hin, migraatiot
  `database/migrations`:iin; testaus `writ-core`-tuottajalla deployattua
  API:a vasten (Writ Package v1, stabiili 28.12.2026).
- Kytkentäpäätös (tietokanta): Supabase pysyy hostattuna — katso
  "Triggerit" alla. HTTP-sopimus pysyy vakaana backend-vaihdon yli, joten
  web- ja mobiiliclientit eivät muutu tietokantasiirrossa.

## Triggerit ja kustannukset

### Fly.io (companion)

| Käyttäjämäärä | Egress-arvio | Kustannus/kk |
| --- | --- | --- |
| 100 DAU (beta) | ~2–3 GB | ~4,30 $ (Free-kreditillä) |
| 1 000 DAU | ~25 GB | ~4,80 $ (Free-kreditillä) |
| 5 000 DAU | ~125 GB + isompi kone | ~10 $ (Developer pay-as-you-go) |

Yksi `shared-cpu-1x` (512 MB) jaksaa Node-asynkronialla kymmeniä
pyyntöjä/sekunnissa; API on kevyt JSON-välittäjä Supabaseen.

### Supabase (tietokanta + auth, hostattu)

Free-rajoitukset: tietokanta **500 MB**, egress **5 GB/kk**, projekti
**pysähtyy** viikon hiljaisuuden jälkeen, Auth 50 000 MAU.
Pullonkaula on tietokannan koko: jokainen käsikirjoitusversio on ~0,5–1 MB
tekstiä, joten tilaan mahtuu vain ~500–1 000 versiota.

**Pro-triggerit (25 $/kk, ei koodimuutoksia):** tietokanta >350 MB,
egress >3,5 GB/kk, tai pausing-riski ei ole hyväksyttävä julkiselle
palvelulle. Pro: 8 GB kantaa (sitten 0,125 $/GB), 250 GB egress, ei
pysähtymistä.

**Pidemmälle (vasta kun kustannukset tai hallinta vaatii):** oman
PostgreSQLin migraatio (Fly Managed Postgres tai Neon) — RPC-funktiot ovat
tavallista SQL:ää ja siirtyvät sellaisenaan; Supabase Auth voidaan pitää
välivaiheessa. Tätä ei tehdä launchin edelle.

## Domainit

- `katselin.fi` nyt (CNAME-tiedosto `apps/web/public/CNAME`). DNS:
  apex-A GitHub Pagesin IP:eihin, `www` CNAME → `unsafezig.github.io`, TTL
  300 muutosten ajaksi.
- `writhub.fi` myöhemmin (ostettaessa): oma TXT-vahvistus + CNAME-tiedoston
  vaihto + DNS-mainitut tietueet; vanha domain voidaan ohjata uuteen.
