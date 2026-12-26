import { tr } from '../i18n';
import { createClient } from '@supabase/supabase-js';
import type { CVDocument } from '../types/cv';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
/** null until the two environment variables are set (see README). */
export const supabase = url && key ? createClient(url, key) : null;

export async function pushCVs(cvs: CVDocument[]) {
  const { data } = await supabase!.auth.getUser();
  if (!data.user) throw new Error(tr('Log in first.', 'Connectez-vous d’abord.'));
  const { error } = await supabase!.from('cv_backups').upsert({ user_id: data.user.id, cvs, updated_at: new Date().toISOString() });
  if (error) throw error;
}
export async function pullCVs(): Promise<unknown[]> {
  const { data, error } = await supabase!.from('cv_backups').select('cvs').maybeSingle();
  if (error) throw error;
  return data?.cvs ?? [];
}
