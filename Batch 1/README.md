# EV Offramp

The website and buying desk for purchasing used Teslas in Southern California. Version 0.4.0.

Hub, wiki and to-dos: [EV Offramp HQ](https://app.notion.com/p/43ffcb7058638165bdd4eadc6bd7d24c)

## Run it on your computer

You need [Node.js 22 or newer](https://nodejs.org).

```bash
npm install
cp .env.example .env.local     # then put your email in STAFF_EMAILS
npm run db:sample              # optional: made-up guide prices
npm run dev
```

Open http://localhost:3000. There's nothing else to set up: a local database starts by itself in `.data/`, and sign-in codes and emails print in the terminal. Sign in with a STAFF_EMAILS address to open the buying desk at /desk.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you edit |
| `npm test` | Checks VINs, pricing, offers, appointments, messages, calculators, photo credits and who can see what |
| `npm run typecheck` | Finds code mistakes |
| `npm run build` | Builds the site the way Vercel does |
| `npm run preview` | Makes a one-file clickable demo in `dist/` |
| `npm run db:generate -- --name x` | Writes a database change after you edit the schema |
| `npm run db:migrate` | Applies database changes to the live database |

## Put it on GitHub

The zip already has the project's history in it, so upload the folder with GitHub Desktop, not by dragging files into the website (it skips hidden files).

1. Unzip `ev-offramp-0.4.0.zip`. You get a folder named `ev-offramp`.
2. Install [GitHub Desktop](https://desktop.github.com) and sign in.
3. Press **File > Add Local Repository**, choose the `ev-offramp` folder, and press **Add Repository**.
4. Press **Publish repository**. Name it `ev-offramp`, keep **Keep this code private** checked, and press **Publish Repository**.

## Put it on Vercel

1. In Vercel, import this GitHub repo at https://vercel.com/new. Keep the Next.js defaults.
2. Create a Postgres database. In [Supabase](https://supabase.com/dashboard), open the project, press **Connect**, and copy the **Transaction pooler** address into `DATABASE_URL`.
3. In Vercel, open **Storage**, create a **Blob** store, choose **Private**, and connect it to the project. That adds `BLOB_READ_WRITE_TOKEN`.
4. Add the other values from `.env.example` under **Settings > Environment Variables**.
5. On your computer, put the live `DATABASE_URL` in `.env.local` and run `npm run db:migrate`. Then take it back out.
6. Redeploy, then send yourself a car from start to finish.

If a value is missing, the live site stops with an error in the Vercel log that names it.

## How it fits together

| Part | Tool |
| --- | --- |
| Site and server | Next.js 16 (App Router), TypeScript, Tailwind CSS 4 |
| Database | Postgres through Drizzle (PGlite on your computer) |
| Sign-in | Better Auth, 6-digit email codes, no passwords |
| Photos and papers | Vercel Blob, private |
| Email | Resend |
| Daily job | Vercel Cron, 16:00 UTC (8 AM in winter, 9 AM in summer) |

```
src/config    Business facts, page content and FAQs
src/lib       Rules shared by the form and the server: VIN, options, pricing, status, times
src/db        Database tables
src/server    Sign-in, cars and offers, email, files. Server only
src/app       Pages, actions and API routes
public/img    Photos. Credits are in src/lib/photo.ts
src/components  Screens
preview       Runs the real screens with a pretend server
tests         Automated checks
```

A car moves like this: **New > Offer out > Countered > Accepted > Inspection > Bought**. It can also expire or close, and a new offer reopens it.

## Automations

- VIN fills in the model and year, and adds the factory version from the free NHTSA decoder
- Instant range when the price guide has the car. Branded titles, leases and cars that don't drive go to a person
- Emails: car received, photo reminder, offer, offer ending soon, counter accepted, appointment set, message from the buyer, day-before reminder, sold, passed
- Staff emails: new car, seller's answer, appointment request, message, cancellation, contact page message
- Offers expire on time. The daily job sends reminders, retries failed emails and retires old offers

## Photos and licenses

The photos in `public/img` are by other people and keep their own licenses. Authors, links and changes are in `src/lib/photo.ts` and at `/photo-credits`. `freeway.webp` is CC BY-SA 4.0, so our edited copy of that one picture is under the same license.
