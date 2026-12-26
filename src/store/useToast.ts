import { create } from 'zustand';
interface Toast { id: number; text: string; kind: 'success' | 'error' }
export const useToasts = create<{ toasts: Toast[] }>(() => ({ toasts: [] }));
let n = 0;
export function toast(text: string, kind: Toast['kind'] = 'success') {
  const id = ++n;
  useToasts.setState((s) => ({ toasts: [...s.toasts, { id, text, kind }] }));
  setTimeout(() => useToasts.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4000);
}
