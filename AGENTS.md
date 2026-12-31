# Domora – navodila za agenta

Spletna aplikacija za oglaševanje nepremičnin in usklajevanje ogledov.
npm workspaces: `backend` (Express 5, TypeScript, Prisma, Supabase), `frontend` (React 19, Vite) in
`mcp-server` (MCP strežnik nad API-jem backenda).

## Ukazi (v korenu repozitorija, Node 22)

| Namen | Ukaz |
|---|---|
| Namestitev | `npm ci && npm run db:generate -w backend` |
| Zagon obeh | `npm run dev` (web http://127.0.0.1:5173, API :3000) |
| Lint | `npm run lint` |
| Testi (vse) | `npm test` |
| Testi backend / frontend | `npm test -w backend` / `npm test -w frontend` |
| E2E testi (potrebujejo Docker) | `npm run supabase -- start`, nato `npm run test:e2e` |
| Gradnja in preverjanje tipov | `npm run build` |

Zagon potrebuje `.env` v korenu (vzorec `.env.example`). Datoteke `.env` ne beri; če manjka, povej uporabniku.

`npm run db:deploy`, `db:test`, `test:integration`, `test:browser` in `admin:promote` delajo na **pravi
Supabase bazi**. Zaženi jih samo, ko uporabnik to izrecno potrdi.

## Pred oddajo spremembe (obvezno)

Požene `npm run lint`, `npm test` in `npm run build`. Vsi morajo uspeti. Če kaj pade, to povej z izpisom;
testov ne briši in pravil linterja ne izklapljaj, da bi šlo skozi.

## Struktura

- `backend/src/app.ts` – Express, registracija, centralna obravnava napak
- `backend/src/accounts.ts` – prijava (Bearer token), `viewer()`, profil, sestava `/api` routerja
- `backend/src/listings.ts` – oglasi, fotografije, pregled; `id()`, `lockedProperty()`, `owner()`, `publicSelect`
- `backend/src/viewings.ts` – termini, zahteve za ogled, zaključek oglasa
- `backend/prisma/` – shema in SQL migracije
- `backend/tests/` – `*.test.ts` (brez baze), `mvp.*.ts` (prava baza)
- `e2e/`, `playwright.config.ts` – E2E testi v brskalniku proti lokalnemu Supabase (`supabase/config.jsonc`, ADR 0008)
- `mcp-server/src/` – `server.ts` (orodja in vir), `api.ts` (prijava in klici API); glej `mcp-server/README.md`.
  Ob spremembi API poti, ki jih kliče, posodobi tudi njega.
- `frontend/src/` – `App.tsx` (poti), `Listings.tsx`, `Viewings.tsx`, `Dashboard.tsx`, `session.tsx`
  (seja in `request()`), `ui.tsx` (skupne komponente); testi so poleg kode (`*.test.tsx`)

## Dokumentacija in kdaj jo prebrati

- `docs/05-uporabniske-zgodbe.md` – pred spremembo obnašanja (poslovna pravila, sprejemni kriteriji)
- `docs/02-funkcionalnosti-in-obseg.md` – pred novo funkcionalnostjo (obseg F01–F14)
- `docs/03-podatkovni-model.md` – pred delom s podatki
- `docs/04-arhitektura-in-tehnoloski-sklad.md`, `docs/adr/` – pred arhitekturno odločitvijo ali novo odvisnostjo
- `docs/06-wireframes.md` – pred novo stranjo
- `docs/specs/` – specifikacije novih funkcionalnosti (`spec.md` → `plan.md` → `tasks.md`)

Nova funkcionalnost: najprej `spec.md`, nato `plan.md` (počakaj na pregled), `tasks.md`, šele nato koda.

## Konvencije

- Koda, imena in komentarji v angleščini; besedila za uporabnika in dokumentacija v slovenščini.
- Komponente `PascalCase`, funkcije in spremenljivke `camelCase`, vrednosti statusov `UPPER_CASE`.
- Vhodne podatke preveri z Zod (`.strict()`).
- Napake vrzi kot `RegistrationError as HttpError(status, "Sporočilo.")`; obravnava jih `app.ts`.
- Pravice preverja backend (`viewer()`, `owner()`); skrivanje gumbov ne zadošča.
- Spremembe stanja oglasa in zahtev gredo skozi `lockedProperty()` (transakcija z zaklepom).
- `exactAddress` sme prejeti samo upravičen uporabnik.
- Frontend kliče API prek `request()` iz `session.tsx`; najprej uporabi komponente iz `ui.tsx`.
- Novih odvisnosti ne dodajaj brez potrditve.
- Git: ločena veja in PR v `main`; sporočila `feat:`, `fix:`, `docs:`, `test:`.

## Ne spreminjaj brez izrecne potrditve uporabnika

- `backend/prisma/migrations/` (obstoječih migracij nikoli ne urejaj) in `backend/prisma/schema.prisma`
- `.github/workflows/`
- `.env*`, `.vercel/`, `.claude/settings.json`, `.mcp.json`
- `package.json`, `package-lock.json`, `eslint.config.mjs`, `tsconfig.json`, `vite.config.ts`

## Varnostne omejitve (`.claude/settings.json`)

- **Prepovedano:** branje in urejanje `.env`, `.env.local`, `*.pem`, `*.key`; `rm -rf`, `git push --force`,
  `git reset --hard`.
- **Potrditev uporabnika:** urejanje migracij, sheme in `.github/`.
- Omejitve niso peskovnik: ne obhajaj jih z drugim ukazom ali skripto.

## Orodja

- **Hook:** po vsakem urejanju `.ts`/`.tsx` se zažene `eslint --fix` (`.claude/hooks/lint.mjs`); napake popravi takoj.
- **Skills** (`.claude/skills/`): `add-api-endpoint` za novo končno točko, `write-tests` za teste.
- **MCP domora** (`.mcp.json`): uporaba aplikacije prek API-ja; potrebuje `npm run dev` in `mcp-server/.env`.
  Orodja za pisanje (`request_viewing`, `cancel_viewing_request`) kliči šele po potrditvi uporabnika.
- **MCP** (`.mcp.json`): Playwright za preverjanje vmesnika v brskalniku, proti lokalnemu `npm run dev`.
  Uporablja Firefox; enkratna namestitev: `npx -y @playwright/mcp@latest install-browser firefox`.
