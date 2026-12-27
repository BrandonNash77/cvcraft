import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Where sign-in and email links return to. */
export const siteUrl = () => window.location.origin + window.location.pathname;

/** null until the two environment variables are set (see README). PKCE keeps tokens out of the address, which the router uses. */
export const supabase = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null;

/** Google sign-in is offered only once it has been switched on in Supabase. */
export async function googleEnabled() {
  try {
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key! } });
    return !!(await res.json()).external?.google;
  } catch { return false; }
}
