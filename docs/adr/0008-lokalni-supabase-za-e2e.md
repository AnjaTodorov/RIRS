# 0008 – Lokalni Supabase za E2E teste

- Status: sprejeto
- Datum: 2026-12-31
- Nadomešča: —
- Nadomeščeno z: —

## Kontekst in problem

E2E testi v brskalniku potrebujejo delujoče Auth, bazo in Storage. Teči morajo ob vsakem pull requestu v `main`, ne da bi spreminjali podatke, ki jih uporablja nameščena aplikacija. ADR 0007 je celoten lokalni sklad zavrnil za vsakdanji razvoj zaradi porabe virov.

## Obravnavane alternative

- Lokalni Supabase prek Supabase CLI: ločena začasna baza za vsak zagon, brez skrivnosti v CI; potrebuje Docker in čas za zagon.
- Ločen Supabase projekt v oblaku: brez Dockerja, vendar potrebuje skrivnosti v CI, sočasni zagoni pa si delijo podatke.
- Obstoječi Supabase projekt: brez postavitve, vendar testi pišejo v podatke nameščene aplikacije.

## Sprejeta odločitev in utemeljitev

E2E testi uporabljajo lokalni Supabase (`supabase/config.jsonc`), v CI in na razvojnem računalniku. Shemo ustvarijo obstoječe Prisma migracije (ADR 0004). Naslov baze je v `e2e/env.ts` zapisan kot konstanta, zato testi ne morejo uporabiti baze iz `.env`. ADR 0007 za vsakdanji razvoj ostaja v veljavi.

### Posledice

- Pozitivno: testi ne vplivajo na prave podatke in ne potrebujejo skrivnosti.
- Pozitivno: vsak zagon v CI preveri tudi migracije na prazni bazi.
- Negativno: job v CI traja dlje, lokalno pa testi potrebujejo Docker in nekaj GB slik.
- Negativno: lokalna različica Supabase se lahko razlikuje od gostovane.
