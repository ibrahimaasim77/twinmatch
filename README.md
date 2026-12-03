# TwinMatch

Find the Audio Twin your year-end music recap gave you. People sign in, enter what their
Audio Twin card showed, and the database compares them with everyone else. A 100% match
notifies both people and reveals each other's contact info.

## Setup
1. Create a free project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. `cp .env.local.example .env.local` and fill in the URL + anon key (Project Settings → API).
4. Authentication → URL Configuration → add `http://localhost:3000` (and later your live URL).
5. `npm run dev` → http://localhost:3000

## Where things live
- `src/lib/traits.ts` — card fields: twin's details, your own details, the shared "How you're connected" screen
- `supabase/schema.sql` — tables, matching rules (`same_shared`, `describes`), the trigger that finds matches, privacy rules
- `src/app/page.tsx` — sign-in, the form, the live matches list

## Deploy
`vercel` from this folder, then add the two env vars in the Vercel dashboard.
