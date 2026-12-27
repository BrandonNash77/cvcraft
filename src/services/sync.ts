import { create } from 'zustand';
import { useStore } from '../store/useStore';
import type { CVDocument } from '../types/cv';
import { repairCV } from './backup';
import { merge, wanted, type RemoteMeta } from './merge';
import { supabase } from './supabase';

export const useSync = create<{ state: 'idle' | 'syncing' | 'synced' | 'error' }>(() => ({ state: 'idle' }));

async function once(userId: string) {
  const db = supabase!.from('cvs');
  const list = await db.select('id, updated_ms, deleted');
  if (list.error) throw list.error;
  const remote = list.data as RemoteMeta[];

  const ids = wanted(useStore.getState(), remote);
  const fetched = new Map<string, CVDocument>();
  if (ids.length) {
    const full = await supabase!.from('cvs').select('id, name, data, design, updated_ms').in('id', ids);
    if (full.error) throw full.error;
    for (const row of full.data) {
      const cv = repairCV(row);
      if (cv) fetched.set(cv.id, cv);
    }
  }

  // The account may have changed while waiting. No await between reading and writing the store.
  if (useStore.getState().owner !== userId) return;
  const before = useStore.getState();
  const result = merge(before, remote, fetched);
  const changed = result.cvs.length !== before.cvs.length || result.cvs.some((c, i) => c !== before.cvs[i])
    || JSON.stringify(result.removed) !== JSON.stringify(before.removed);
  if (changed) useStore.setState({ cvs: result.cvs, removed: result.removed });

  const rows = [
    ...result.upload.map((c) => ({ user_id: userId, id: c.id, name: c.name.slice(0, 200), data: c.data, design: c.design, updated_ms: c.updatedAt, deleted: false })),
    ...result.erase.map((e) => ({ user_id: userId, id: e.id, name: '', data: {}, design: {}, updated_ms: e.updated_ms, deleted: true })),
  ];
  // One at a time, so a single oversized CV cannot block the others or make a huge request.
  let failure: unknown;
  for (const row of rows) {
    const { error } = await supabase!.from('cvs').upsert(row, { onConflict: 'user_id,id' });
    if (error) failure = error;
  }
  if (failure) throw failure;
}

let running: Promise<boolean> | null = null;
let again = false;

/** Brings this browser and the account into line. Resolves to false if it could not. */
export function syncNow(): Promise<boolean> {
  if (running) { again = true; return running; }
  running = (async () => {
    let ok = true;
    do {
      again = false;
      const owner = useStore.getState().owner;
      if (!supabase || !owner) break;
      useSync.setState({ state: 'syncing' });
      try { await once(owner); ok = true; useSync.setState({ state: 'synced' }); }
      catch (e) { console.error(e); ok = false; useSync.setState({ state: 'error' }); }
    } while (again);
    running = null;
    return ok;
  })();
  return running;
}
