# CVCraft

CV and resume builder: React, TypeScript, Vite, custom CSS, React Bits animations, @react-pdf/renderer.

## Run
    npm install
    npm run dev                      # http://localhost:5173
    npm run build                    # production site in dist/
    npx vite build --mode single     # one self-contained HTML file in dist-single/

## Optional: accounts and cloud backup (Supabase)
1. Create a project and run `supabase/schema.sql` in its SQL editor.
2. Add `.env.local` (never commit it):

        VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
        VITE_SUPABASE_ANON_KEY=your-public-anon-key

## Optional: AI writing help
Deploy `supabase/functions/improve-text`, set the secrets `ANTHROPIC_API_KEY` and `ALLOWED_ORIGIN`,
then set `VITE_AI_ENDPOINT` to the function URL. The API key stays on the server.

## Where things live
- `src/types` data model · `src/store` state · `src/services` PDF, storage, backup, cloud
- `src/components/templates` one file per template (preview and export share them)
- `src/components/animations` React Bits components (MIT + Commons Clause, see the licence file there)

## Known limits
- Fonts cover Latin characters only (English, French and other western European languages).
- Accounts and AI help are untested without real keys.
- "ATS-friendly" means single column with standard headings; it is not a guarantee.

## Languages

The site is in English and French. It follows the browser language at first, and the FR/EN button in the header changes it. Each CV can also keep its own language (Design → CV language). Text is written as pairs with `tr('English', 'Français')` from `src/i18n.ts`. Text you type into a CV is never translated.
