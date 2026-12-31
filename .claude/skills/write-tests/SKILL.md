---
name: write-tests
description: Use when writing or extending tests in Domora, for backend API endpoints (node:test) or frontend React components (Vitest and Testing Library), or E2E browser flows (Playwright).
---

# Pisanje testov

Ime testa se začne z oznako zgodbe ali funkcionalnosti: `"US-16 confirms only one request"`.
Testi ne smejo klicati prave baze, Supabase ali omrežja. Izjema so E2E testi, ki uporabljajo lokalni Supabase.

## Backend (`backend/tests/<modul>.test.ts`)

Vzorec: `backend/tests/accounts.test.ts`.

- `node:test` in `node:assert/strict`.
- Nadomestni `ApiDependencies`: samo metode `db` in `auth().auth.getUser`, ki jih pot res kliče.
- Za `lockedProperty()` nadomesti `db.$transaction: (fn) => fn(tx)`; `tx` potrebuje `$queryRaw`,
  `property.findUnique` in modele, ki jih pot uporablja.
- Strežnik: `createApp({} as RegistrationDependencies, { apiRouter: createApiRouter(deps) })`,
  `listen(0, "127.0.0.1")`, `fetch`, v `finally` zapri.
- ID-ji v poti morajo biti veljavni UUID.
- Preveri status odgovora **in** kaj je bilo zapisano (ali da ni bilo nič).

Zagon: `npm test -w backend`

## Frontend (`frontend/src/<Komponenta>.test.tsx`)

Vzorec: `frontend/src/Viewings.test.tsx`.

- Vitest + Testing Library, `userEvent` za klike.
- `vi.mock("./session", ...)` z `useSession`, `request: vi.fn()`, `ApiError`.
- Komponente z usmerjanjem ovij v `<MemoryRouter>`.
- jsdom nima `showModal`/`close`: test z `Modal` ali `ConfirmDialog` ju mora nadomestiti (glej `Viewings.test.tsx`).
- Išči po vlogi in vidnem besedilu (`findByRole`), ne po CSS razredih.
- Preveri klic `request` (pot, metoda) in kar vidi uporabnik.

Zagon: `npm test -w frontend`

## E2E (`e2e/<tok>.spec.ts`)

Vzorec: `e2e/viewing.spec.ts`. Samo za tok z več povezanimi koraki; posamezno pravilo preveri na nižji ravni.

- Predpogoje ustvari s `createUser()` in `createListing()` iz `e2e/helpers.ts`; tok, ki ga test preverja, izvedi prek vmesnika.
- Imena naredi enolična z `unique()`. Testi tečejo vzporedno in baze med zagoni ne praznimo.
- Vlogo zamenjaj z `logout()` in `login()` na isti strani; drugi konteksti nimajo videoposnetka.
- Po shranjevanju počakaj na sporočilo ali nov URL, šele nato zapusti stran.
- Končni rezultat preveri po osvežitvi ali z drugo vlogo.
- Naslova baze v `e2e/env.ts` ne nadomeščaj s spremenljivko okolja.

Zagon: `npm run supabase -- start`, nato `npm run test:e2e`
