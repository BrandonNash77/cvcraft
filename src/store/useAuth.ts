import { create } from 'zustand';
import { syncNow, useSync } from '../services/sync';
import { supabase } from '../services/supabase';
import { useStore } from './useStore';

interface User { id: string; email: string; name: string; avatar: string }
export const useAuth = create<{ user: User | null; ready: boolean }>(() => ({ user: null, ready: !supabase }));

/** Only secure image addresses are shown. */
const picture = (meta?: Record<string, unknown>) => {
  const url = String(meta?.avatar_url ?? meta?.picture ?? '');
  return url.startsWith('https://') ? url : '';
};

let started = false;
/** Follows the sign-in state and keeps the CVs synced while signed in. */
export function startAuth(onRecovery: () => void) {
  if (!supabase || started) return;
  started = true;
  supabase.auth.onAuthStateChange((event, session) => {
    const u = session?.user;
    useAuth.setState({ ready: true, user: u ? { id: u.id, email: u.email ?? '', name: String(u.user_metadata?.full_name ?? u.user_metadata?.name ?? ''), avatar: picture(u.user_metadata) } : null });
    if (event === 'PASSWORD_RECOVERY') onRecovery();
    if (!u) return;
    const { owner } = useStore.getState();
    // Someone else's CVs are never carried into this account; CVs made before signing in are.
    if (owner && owner !== u.id) useStore.setState({ cvs: [], removed: {}, currentId: null, favorites: [] });
    if (owner !== u.id) useStore.setState({ owner: u.id });
    // Supabase calls are not allowed inside this callback, so sync just after it.
    setTimeout(() => void syncNow(), 0);
  });

  let timer: number | undefined;
  useStore.subscribe((s, prev) => {
    if (!s.owner || !useAuth.getState().user || (s.cvs === prev.cvs && s.removed === prev.removed)) return;
    clearTimeout(timer);
    timer = window.setTimeout(() => void syncNow(), 2000);
  });
  // Another tab signed in, signed out or edited: take its copy so this one cannot write stale data back.
  window.addEventListener('storage', (e) => { if (e.key === 'cvcraft') void useStore.persist.rehydrate(); });
  const resume = () => { if (useAuth.getState().user && document.visibilityState === 'visible') void syncNow(); };
  window.addEventListener('online', resume);
  document.addEventListener('visibilitychange', resume);
}

/** Saves to the account, signs out, then clears this browser so the next person sees nothing. */
export async function signOut(confirmLoss: () => boolean) {
  const saved = await syncNow();
  if (!saved && !confirmLoss()) return false;
  await supabase!.auth.signOut({ scope: 'local' });
  useStore.setState({ cvs: [], removed: {}, currentId: null, favorites: [], owner: null });
  useSync.setState({ state: 'idle' });
  return true;
}

/** Erases the account and everything saved in it, then clears this browser. */
export async function deleteAccount() {
  const { error } = await supabase!.rpc('delete_my_account');
  if (error) return false;
  useStore.setState({ cvs: [], removed: {}, currentId: null, favorites: [], owner: null });
  await supabase!.auth.signOut({ scope: 'local' });
  useSync.setState({ state: 'idle' });
  return true;
}
