# UNI-TECH 021

`Next.js` + `Prisma` + `Supabase` web aplikacija za:
- unos stambenih zajednica
- prijavu i obradu naloga
- završetak naloga sa slikama izvedenih radova
- automatsku istoriju po adresi

## Šta sada koristi

- `Vercel` za hosting aplikacije
- `Supabase Postgres` za zajedničke podatke
- `Supabase Storage` za slike i ugovore

Ova varijanta je namenjena da isti sistem koristi više ljudi preko jednog linka.

## Lokalno pokretanje

U `.env` unesi:

```bash
DATABASE_URL="postgresql://..."
AUTH_SECRET="neki-dug-random-string"
SUPABASE_URL="https://PROJECT_REF.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="..."
```

Zatim:

```bash
npm install
npm run db:migrate:deploy
npm run storage:init
npm run db:seed
npm run dev
```

Posle toga otvori `http://localhost:3000`.

## Podrazumevani pristup

- Email: `admin@unitech021.rs`
- Lozinka: `Admin123!`

## Bitne komande

```bash
npm run dev
npm run lint
npm run build
npm run db:migrate:deploy
npm run db:seed
npm run storage:init
```

## Produkcija

Za produkciju i jedan javni link koristi [DEPLOY.md](./DEPLOY.md).
