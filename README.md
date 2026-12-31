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

## Design

Tailwind CSS with Shadcn UI parts (`src/components/ui`). The colours are set once at the top of `src/app/globals.css`: white, green for actions, blue for information. There is no animation, by choice. The text pages and the admin share the plain styles lower in that file.

## What happens to a request

The form saves the enquiry first, gives it a number such as HS-2026-000125, and then opens WhatsApp with the details filled in. The enquiry is in the admin even if the guest never presses Send. No payment is taken on the website.

To fill the Certificates page, upload the papers in the admin under Photos and choose "Certificates page".

## Packages and day plans

Special packages, such as the Student Campus Tour, are in the admin under Special packages. They have no fixed price: Book Today opens the request form with that package chosen.

`npm run packages` adds the 13 packages and the 5 special packages once and hides the starter ones; run it on the live server after `db:setup`. A package without a price shows no price. The "6 Days | 5 Nights" label shows once the days are set. Fill them in the admin under Trips. The Trip Highlights box opens a PDF made from the day plan written there.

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
