import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Where sign-in and email links return to. */
export const siteUrl = () => window.location.origin + window.location.pathname;

/** null until the two environment variables are set (see README). PKCE keeps tokens out of the address, which the router uses. */
export const supabase = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null;

/** What is switched on in Supabase: Google and Facebook sign-in, and accounts that work without confirming the email. */
export async function authSettings() {
  try {
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key! } });
    const settings = await res.json();
    return { google: !!settings.external?.google, facebook: !!settings.external?.facebook, instant: !!settings.mailer_autoconfirm };
  } catch { return { google: false, facebook: false, instant: false }; }
}
