# Himachal Safar

The website, the admin and the database code in one Next.js app.

## Run it on your computer

You need Node 20.9 or newer, and Docker for the local database.

```bash
npm install
cp .env.example .env          # set SITE_URL=http://localhost:3100
docker compose up -d --wait   # local database
npm run db:setup              # tables, starter trips and page text
ADMIN_USER=owner ADMIN_PASSWORD='a long password' npm run admin:create
npm run dev
```

Website: http://localhost:3100. Admin: http://localhost:3100/admin.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/app/(site)` | Public pages |
| `src/app/admin` | Admin pages and the actions that save |
| `src/lib/sections.ts` | Every list and form in the admin. Add a field here and it appears in the form |
| `src/lib/quote.ts` | The price rules, used by both the website and the server |
| `src/lib/seo.ts` | Titles, share previews and Google data |
| `scripts/content.mjs` | First page text. It only fills empty fields |

## Checks

```bash
npm run typecheck
npm test
npm run build
```

To go live, read [DEPLOYMENT.md](DEPLOYMENT.md).
