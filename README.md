# CVCraft

CV and resume builder: React, TypeScript, Vite, custom CSS, React Bits animations, @react-pdf/renderer.

## Run
    npm install
    npm run dev                      # http://localhost:5173
    npm run build                    # production site in dist/
    npx vite build --mode single     # one self-contained HTML file in dist-single/

## Accounts, sync and emailed CVs
Building a CV needs no account. Signed-in users (Google, Facebook or email) have their CVs synced to Supabase,
and each downloaded PDF can also be emailed to the address on their account.

1. **Database**: create a Supabase project and run `supabase/schema.sql` in its SQL editor.
2. **Keys**: set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see `.env.example`) locally and in Vercel.
3. **URLs**: Supabase > Authentication > URL Configuration. Site URL: your site, e.g.
   `https://cvcraft-plum.vercel.app`. Add the same address followed by `/**` to Redirect URLs.
4. **Email**: turn on 2-Step Verification on a Gmail account and create an app password. In Vercel set
   `SMTP_USER` (the Gmail address) and `SMTP_PASS` (the app password), then redeploy.
5. **Sign-up emails**: Supabase > Authentication > Emails > SMTP Settings. Host `smtp.gmail.com`,
   port `465`, the same address and app password. Without this Supabase only emails your own team.
6. **Google sign-in**: in Google Cloud Console create an OAuth client (Web application) with the redirect
   URI `https://YOUR-PROJECT.supabase.co/auth/v1/callback`, publish the consent screen, then paste the
   client ID and secret into Supabase > Authentication > Sign In / Providers > Google.
   The button appears on the site once this is on.

7. **Facebook Login**: at developers.facebook.com create an app with Facebook Login, add the `email`
   permission, use the same Supabase callback as the valid OAuth redirect URI, give
   `https://YOUR-SITE/privacy.html` as privacy policy and data deletion URL, switch the app to Live, then
   paste the App ID and secret into Supabase > Sign In / Providers > Facebook. Change the site address in
   `privacy.html` links if you host a copy.

No extra front-end variables are needed: provider secrets live only in Supabase.

Limits: 5 emails an hour and 15 a day per user, 400 a day in total (Gmail allows about 500).
Email sign-up and reset links must be opened in the browser that asked for them.
Free Supabase projects pause after a week without activity.

## Optional: AI writing help
Deploy `supabase/functions/improve-text`, set the secrets `ANTHROPIC_API_KEY` and `ALLOWED_ORIGIN`,
then set `VITE_AI_ENDPOINT` to the function URL. The API key stays on the server.

## Where things live
- `src/types` data model · `src/store` state · `src/services` PDF, storage, backup, accounts, sync, email · `api` the email function
- `src/components/templates` one file per template (preview and export share them)
- `src/components/animations` React Bits components (MIT + Commons Clause, see the licence file there)

## Known limits
- Fonts cover Latin characters only (English, French and other western European languages).
- Accounts and email are tested against stand-ins; try them once on the live site. AI help is untested without a real key.
- "ATS-friendly" means single column with standard headings; it is not a guarantee.

## Languages

The site is in English and French. It follows the browser language at first, and the FR/EN button in the header changes it. Each CV can also keep its own language (Design → CV language). Text is written as pairs with `tr('English', 'Français')` from `src/i18n.ts`. Text you type into a CV is never translated.
