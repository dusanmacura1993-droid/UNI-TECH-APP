# Deploy vodič: Supabase + Vercel

Ovo je najjednostavniji besplatan put da `3-4` korisnika koriste isti sistem preko jednog linka.

## 1. Napravi Supabase projekat

U Supabase dashboard-u:

1. `New project`
2. sačekaj da se projekat podigne
3. zapamti sledeće vrednosti:

- `Project URL`
- `service_role key`
- `database password` koji si uneo pri kreiranju projekta
- `project ref`

## 2. Uzmi DATABASE_URL

U Supabase projektu idi na:

- `Connect`
- izaberi `Supavisor Session mode`
- uzmi konekcioni string koji se završava na `:5432/postgres`

Zatim u tom stringu zameni DB user sa `prisma`.

Format treba da bude:

```bash
postgresql://prisma.PROJECT_REF:YOUR_PRISMA_PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres
```

Ako `prisma` korisnik još ne postoji, napravi ga kroz SQL Editor ovim upitom:

```sql
create user prisma with password 'YOUR_PRISMA_PASSWORD';
grant usage on schema public to prisma;
grant create on schema public to prisma;
grant all on all tables in schema public to prisma;
grant all on all routines in schema public to prisma;
grant all on all sequences in schema public to prisma;
alter default privileges for role postgres in schema public grant all on tables to prisma;
alter default privileges for role postgres in schema public grant all on routines to prisma;
alter default privileges for role postgres in schema public grant all on sequences to prisma;
```

Ovaj korak je u skladu sa Supabase Prisma vodičem:
https://supabase.com/docs/guides/database/prisma

## 3. Postavi lokalni .env

U root projekta postavi:

```bash
DATABASE_URL="postgresql://prisma.PROJECT_REF:YOUR_PRISMA_PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres"
AUTH_SECRET="ovde-stavi-dugacak-random-string"
SUPABASE_URL="https://PROJECT_REF.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="OVDE_IDE_SERVICE_ROLE_KEY"
```

`AUTH_SECRET` možeš generisati kao dugačak nasumičan string, npr. 32+ karaktera.

## 4. Inicijalizuj bazu i storage

Pokreni lokalno u projektu:

```bash
npm install
npm run db:migrate:deploy
npm run storage:init
npm run db:seed
```

Ovo radi sledeće:

- pravi tabele u `Supabase Postgres`
- pravi bucket-e:
  - `community-files`
  - `work-order-files`
- pravi početni admin nalog

## 5. Proveri lokalno

Pokreni:

```bash
npm run dev
```

Otvori:

`http://localhost:3000`

Login:

- `admin@unitech021.rs`
- `Admin123!`

Ako ovde radi, spremno je za javni deploy.

## 6. Deploy na Vercel

U Vercel-u:

1. `Add New Project`
2. poveži GitHub repo
3. importuj projekat
4. u `Environment Variables` dodaj:

- `DATABASE_URL`
- `AUTH_SECRET`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Zvanična Vercel dokumentacija za env:
https://vercel.com/docs/environment-variables

## 7. Vercel Build Command

U Vercel Project Settings postavi Build Command na:

```bash
npm run vercel-build
```

To će pri deploy-u:

1. primeniti Prisma migracije
2. generisati Prisma client
3. build-ovati `Next.js`

## 8. Produkcioni link

Kada Vercel završi deploy, dobićeš link oblika:

`https://ime-projekta.vercel.app`

To je link koji šalješ svima. Svi korisnici rade nad istom bazom.

## 9. Bitno ograničenje free plana

Za mali tim ovo je dovoljno, ali obrati pažnju:

- Supabase Free ima ograničenje baze od `500 MB`
- Supabase Free storage kvota je `1 GB`
- storage egress na free planu je ograničen

Zvanični izvori:
- https://supabase.com/docs/guides/platform/database-size
- https://supabase.com/docs/guides/storage/management/pricing
- https://supabase.com/docs/guides/storage/serving/bandwidth
- https://supabase.com/docs/guides/storage/uploads/file-limits

## 10. Šta meni možeš poslati ako zapne

Ako negde zapne, pošalji mi:

- screenshot iz `Supabase Connect` prozora
- screenshot iz `Vercel Environment Variables`
- tačnu grešku iz build loga

Na osnovu toga mogu da ti kažem tačno šta još treba da promeniš.
