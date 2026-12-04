# ChopPlan fake-door test

One-page site that measures demand for ChopPlan before it's built. Visitors see
the GH¢5/week offer and tap **Get my plan**. We count the taps, say honestly that
it's launching soon, and invite them to leave a contact. No payment is taken.

**Decision rule:** 50+ tappers and 20+ sign-ups within one week → build it.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in, or leave empty to skip counting
npm run dev                  # http://localhost:3000/?from=status
npm test                     # Vitest: source sanitiser, session limits, contact check
```

## Setup

1. **Supabase:** run `supabase/migrations/20261204000000_chopplan_fake_door.sql`
   in the SQL editor, then put the project URL and anon key in the env vars.
2. **Turnstile:** create a widget in Cloudflare (dashboard → Turnstile), add your
   domain(s) and put the site key and secret key in the env vars.
3. **Vercel:** add the same env vars, then deploy.
4. Replace `CONTACT_EMAIL` in `src/lib/site.ts`.

## Links for ads

Add `?from=<label>` to every link, e.g. `/?from=status`, `/?from=tiktok`,
`/?from=pent`. Labels become lowercase letters, numbers and dashes.

## Reading results

Paste the queries from `supabase/queries/results.sql` into the SQL editor. The
last one prints a one-row summary and the build/no-build decision.
