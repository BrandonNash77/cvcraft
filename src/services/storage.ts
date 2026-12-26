import type { StateStorage } from 'zustand/middleware';
import { create } from 'zustand';

export const useSaveStatus = create<{ status: 'saved' | 'saving' | 'error' }>(() => ({ status: 'saved' }));

let timer: number | undefined;
let pending: [string, string] | null = null;
const flush = () => {
  if (!pending) return;
  try { localStorage.setItem(...pending); pending = null; useSaveStatus.setState({ status: 'saved' }); }
  catch { useSaveStatus.setState({ status: 'error' }); }
};
window.addEventListener('pagehide', flush);
window.addEventListener('beforeunload', flush);

/** Debounced LocalStorage adapter. Swap this to persist somewhere else. */
export const localAdapter: StateStorage = {
  getItem: (name) => { try { return localStorage.getItem(name); } catch { return null; } },
  setItem: (name, value) => {
    pending = [name, value];
    useSaveStatus.setState({ status: 'saving' });
    clearTimeout(timer);
    timer = window.setTimeout(flush, 500);
  },
  removeItem: (name) => { try { localStorage.removeItem(name); } catch { /* storage unavailable */ } },
};
