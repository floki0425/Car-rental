# Hoppins Car Rental

React + Vite customer site, Sanity Studio for editable content, Supabase for confirmed vehicle reservations, and a Cloudflare Worker that serves the site and emails inquiries to the owner through Resend.

## Local setup

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

The Vite server previews the customer interface only. The `/api` booking endpoints run in the Cloudflare Worker (`worker.js`). To test the full flow locally, put the server secrets in a `.dev.vars` file (same names as below, one `NAME=value` per line) and run `npm.cmd run preview:worker`.

## Sanity Studio

```powershell
cd studio
npm.cmd install
$env:SANITY_STUDIO_PROJECT_ID = 'your-project-id'
$env:SANITY_STUDIO_DATASET = 'production'
npm.cmd run dev
```

Create a Sanity project and a public dataset, then set `VITE_SANITY_PROJECT_ID` and `SANITY_PROJECT_ID` in the site environment. Studio can be deployed separately with `npm.cmd run deploy`. The public site reads published cars and homepage content from Sanity. Without a project ID it uses local content for development.

To import the three existing cars, their images, and homepage content once, set `SANITY_API_TOKEN` in your terminal and run `npm.cmd run seed` from `studio/`. The script skips documents that already exist, so later edits in Studio are preserved. Review the imported content before connecting the live site.

## Booking availability

Apply `supabase/migrations/20261206010000_confirmed_reservations.sql` to the Supabase project. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for the private `/booking-admin` page. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` as **server-only** Cloudflare secrets for availability checks (`npx wrangler secret put SUPABASE_URL`, and the same for the key). Never prefix the secret key with `VITE_`.

Create the owner account in Supabase Auth. Then add its user ID to `public.booking_staff` using the Supabase SQL editor:

```sql
insert into public.booking_staff (user_id) values ('AUTH_USER_UUID');
```

The owner signs in at `/booking-admin` to confirm reservations. Confirmed dates are blocked for that car, including both pickup and return days. The database rejects overlapping confirmed reservations. Cancelling a reservation releases its dates. Website inquiries do **not** reserve dates.

## Email inquiries

Set `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` (a verified sender), and `BOOKING_NOTIFICATION_EMAIL` (the owner's Gmail address) as Cloudflare secrets with `npx wrangler secret put <NAME>`. The booking form posts to `/api/inquiry`; the Worker rechecks published car pricing and confirmed reservations, then emails the inquiry to Gmail with the customer's address as Reply-To. The form displays a WhatsApp alternative if email delivery fails.

## Deploy (Cloudflare)

The site is a Cloudflare Worker named `hoppins` (see `wrangler.jsonc`). It serves the built `dist/` folder and handles `/api/availability` and `/api/inquiry`. The Sanity project ID is set in `wrangler.jsonc`; secrets are set with `npx wrangler secret put <NAME>`.

`VITE_` variables are baked in at build time, so keep them in `.env.local` on the machine that deploys. Then run:

```powershell
npm.cmd run deploy
```

After adding a custom domain in the Cloudflare dashboard, add it to the Sanity project's CORS origins and replace `example.com` in `index.html`.

## Checks

```powershell
npm.cmd run lint
npm.cmd run build
```

Before launch, test a confirmed booking that overlaps a requested date range, a non-overlapping range, a cancelled booking, a Sanity price edit, and a real email delivery. See `CONTENT_MIGRATION.md` for the source mapping and cutover checklist.
