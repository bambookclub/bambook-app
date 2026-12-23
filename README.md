# BamBook Club

PWA reading diary and private book club. Non-commercial, ad-free, built in public.
Languages: UA, PL, EN, RU, DE, FR.

## Run
    npm install
    cp .env.example .env.local
    npm run dev

## Database
Run `supabase/migrations/0001_init.sql` in the Supabase SQL Editor (new, empty project).
Check access rules and GDPR deletion locally: `npm run test:db`.

## Status
Done: localized landing page, web app manifest, database schema with RLS.
Not yet: sign-in, diary and club screens, book search, DeepL translation, offline mode.
