# EV Offramp: rules for every AI and developer

This is the one rulebook. `AGENTS.md` points here so ChatGPT (Codex), Claude, Grok and Muse all follow the same rules. If a tool doesn't open files by itself, paste this file into its instructions.

## What this is

A website that buys used Teslas from owners in Southern California. Sellers send a car in, get an account, receive an offer, counter it, message the buyer, and ask for an inspection appointment. Staff run it from the buying desk. The licensed buyers are Superior Auto Sales Inc and DZ Motors. Bought cars are sold retail, wholesaled or sent to auction.

- Project hub, wiki and to-dos: [EV Offramp HQ](https://app.notion.com/p/43ffcb7058638165bdd4eadc6bd7d24c)
- Design and product decisions: `docs/design.md`

## Working together

1. Read `CLAUDE.md`, `ROADMAP.md` and the top of `CHANGELOG.md` before you start.
2. Take one roadmap item. Open a branch named `<tool>/<short-task>`, such as `claude/text-reminders` or `grok/corona-page`.
3. Never push to `main`. Open a pull request and say what changed, how you tested it, and what you didn't finish.
4. In the same pull request, add a line to `CHANGELOG.md` under Unreleased and update `ROADMAP.md`. If you change what data we collect, store or send, update `PRIVACY.md` and the privacy page in `src/components/pages.tsx`.
5. Two tools on one file? The second one rebases. Never overwrite someone else's work to make a conflict go away.
6. GitHub is the truth for code and these five files. Notion is the truth for business decisions and Michael's to-dos.

## Before you open a pull request

```bash
npm run typecheck && npm test && npm run build && npm run preview
```

## Rules for the code

- **Business facts** live in `src/config/site.ts`. Don't type a phone number, city, promise or license number anywhere else.
- **Car options** live in `src/lib/tesla.ts`, form rules in `src/lib/form.ts`, pricing in `src/lib/price.ts`, status rules in `src/lib/deal.ts`. The form and the server share them.
- **Every status change** goes through `move()` in `src/server/cars.ts`, inside a transaction.
- **Every account action** starts with `needPerson()` and every desk action with `needStaff()`. A hidden button is not protection.
- **Sellers never see** dealer bids, desk notes, the plan for the car, or staff emails. `sellerView()` is the only data a seller page may use. A test guards this.
- **Emails** go through `notify()` with a unique key, so nobody gets one twice.
- **Database changes:** edit `src/db/schema.ts`, run `npm run db:generate -- --name what_changed`, and commit the new file in `drizzle/`. Keep `.enableRLS()` on every table. It blocks Supabase's public API.
- **Secrets** go in `.env.local` and Vercel. Never in code, Notion or a pull request.

## Rules for the look

- The idea is a California freeway sign: green sign, white inset line, one "exit only" yellow. The site is always night. Colors are the variables at the top of `src/app/globals.css`.
- Behind every page: `<Backdrop />`, night green with an amber horizon and the real Inland Empire freeways glowing, the same lines as the map (`src/components/roads.tsx`). Michael likes this look. Don't bring back flat gray, grain or paper textures.
- Overpass for headings and buttons, Atkinson Hyperlegible for text, Overpass Mono for VINs.
- Yellow is for the one main action on a screen, the step you're on, and small markers. The big green sign is for the hero, the offer and the closing call to action.
- Icons come from `@tabler/icons-react`, through the maps in `src/components/icons.tsx`. Works at 360px wide, by keyboard, and with motion turned off.
- Photos are real cars under CC0, CC BY or CC BY-SA licenses, listed with author, license and changes in `src/lib/photo.ts`. That list fills `/photo-credits`, which those licenses need. A test fails on a file without a credit. Never use a photo from Tesla's own site or from Google Images. Blank the plate, hide people, and cut the car out onto the night scene.
- Motion explains something or sets the place. Use `useMotion()` so it stops when someone pauses it. No fade-in on every section.

## Rules for the words

- Plain and short. Say what happens next. A button names its action.
- **Never** put "Tesla" in the brand, domain or logo, use Tesla's logo as ours, use Tesla's own photos, or suggest Tesla approves of us.
- An **estimate** is a range. An **offer** is one number with an end date. Don't mix the words.
- Never invent reviews, ratings, sales counts, prices or "as seen in" logos.
- No copy-paste city pages. A page earns its place with facts no other page has. `tests/pages.test.ts` checks this. Don't loosen it to get a page through.
- Local pages live in `src/config/places-we-serve.ts`, DMV numbers in `src/config/tesla-counts.ts`, guides in `src/config/guides.ts`, and every menu, footer and sitemap link in `src/config/nav.ts`. Add a page to nav once and it shows up everywhere.
- Inspections are **by appointment only**. Never post hours or Superior's street address. Buyers send the address in a message.
- Number claims in local copy come from the counts file. The DMV posts new ones each spring.
- FSD facts change. Check Tesla's support pages before you edit them.

## Stop and ask Michael

Ask before spending money, sending email to real people, changing an offer rule or a public promise, touching live data, or publishing legal wording. Give him the options with a link for each.

## Michael's rules for all AIs

Copied from [Agent Rules](https://app.notion.com/p/436fcb705863814db07ee76332dc52d3). Edit them there, then update this copy.

1. When something breaks, say what caused it and give the exact fix steps (or what you already fixed). Never just report the problem.
2. Whenever you mention a setting, feature or something I need to do, give exact numbered steps to do it, not just that it exists.
3. For files or folders on my computer, give the exact file name and full folder path.
4. Always give direct, named links. For Notion, link the exact page or task row, not just the database.
5. Every Notion to-do you create or fill needs numbered step-by-step instructions with direct links (How to + Link).
6. Format everything you write for me (Notion pages, docs, instructions) with headers, bullet points, clear structure and named links, so it's easy to scan. Put long Notion instructions in the page body, not in a text property.
7. When I have to choose, give the options with a link to each source.
8. Don't assume and act on your own. Suggest, then act only on my yes.
9. Put the version number in every build or file name (e.g. fliprkit-1.5.0.zip).
10. Keep it short and clear: I work in focused sprints.
