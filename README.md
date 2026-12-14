# Storm Intel

Fortnite news and leaks site: patch notes, countdowns, every cosmetic (including unreleased), and the daily Item Shop.

Built with Next.js 16 (App Router, Cache Components), Tailwind CSS 4, Supabase, and [Fortnite-API](https://fortnite-api.com).

## Pages

| Route | What it shows |
| --- | --- |
| `/` | Countdowns, latest updates, items new in the latest build, shop preview, in-game news |
| `/updates` | Future updates with countdowns, patch notes / news / leaks by category, release timeline |
| `/updates/[slug]` | A single article (Markdown) |
| `/cosmetics` | All Battle Royale cosmetics. Search, filter by type, rarity and status (released / unreleased / new this update), sort by date, rarity, name or shop history. Click an item for the popup with styles, showcase video and 3D model |
| `/shop` | Today's Item Shop grouped by section, with a reset countdown |
| `/admin` | Sign-in area for site developers to write articles, manage countdowns and attach 3D models |

## Running locally

```bash
npm install
cp .env.example .env.local   # optional, see below
npm run dev
```

Without Supabase env vars the site still runs, using sample articles and countdowns (marked "sample").

## Setting up Supabase (articles, countdowns, admin)

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run `supabase/schema.sql`.
3. In **Project Settings > API**, copy the project URL and the `anon` public key into `.env.local` (and into your Vercel project's environment variables):
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
4. In **Authentication > Users**, add a user with email + password for each site developer.
5. Make them admins in the SQL Editor:
   ```sql
   insert into admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
6. Sign in at `/admin/login`.

Row-level security lets anyone read published articles and active countdowns; only users in `admins` can write.

## Data and caching

- Cosmetics, shop and news come from Fortnite-API and are cached server-side (`"use cache"`): cosmetics and news for hours, the shop for 10 minutes. Failed calls are cached for only a minute so the site recovers quickly.
- "Unreleased" means the item has never appeared in the shop and has no season introduction. That catches leaked items, but also a few old promo items that were never sold.
- Articles, countdowns and models are cached and refreshed immediately when an admin saves.
- `FORTNITE_API_KEY` is optional (higher rate limits from dash.fortnite-api.com).

## 3D models

Fortnite-API doesn't serve 3D models. To add one: export the cosmetic as `.glb` (for example with FModel), upload it to a public Supabase Storage bucket, then attach the URL in `/admin/models`. The popup's "3D model" tab uses `<model-viewer>` and turns on automatically for that item.

## Deploying

Import the repo in [Vercel](https://vercel.com/new), add the env vars above, deploy.

Storm Intel is a fan site and is not affiliated with Epic Games.
