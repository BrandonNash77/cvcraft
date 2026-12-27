import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { tr } from '../i18n';
import { localAdapter } from '../services/storage';
import type { CVData, CVDocument, Design } from '../types/cv';
import { defaultDesign, newDocument, uid } from '../utils/cv';
import { getTemplate } from '../components/templates/meta';

interface State {
  cvs: CVDocument[]; currentId: string | null; favorites: string[]; theme: 'light' | 'dark';
  /** Account these CVs belong to, and deletions the account has not heard about yet. */
  owner: string | null; removed: Record<string, number>;
  createCV: (templateId?: string) => string;
  openCV: (id: string) => void;
  updateData: (patch: (d: CVData) => Partial<CVData>) => void;
  updateDesign: (patch: Partial<Design>) => void;
  applyTemplate: (templateId: string) => void;
  resetDesign: () => void;
  replaceData: (data: CVData) => void;
  renameCV: (id: string, name: string) => void;
  duplicateCV: (id: string) => void;
  deleteCV: (id: string) => void;
  addCVs: (cvs: CVDocument[]) => void;
  toggleFavorite: (id: string) => void;
  toggleTheme: () => void;
}

const designFor = (templateId: string): Design => {
  const t = getTemplate(templateId);
  return defaultDesign(t.id, t.primary, t.secondary, t.font);
};

export const useStore = create<State>()(persist((set, get) => {
  const edit = (change: (cv: CVDocument) => Partial<CVDocument>) =>
    set((s) => ({ cvs: s.cvs.map((cv) => (cv.id === s.currentId ? { ...cv, ...change(cv), updatedAt: Date.now() } : cv)) }));
  return {
    cvs: [], currentId: null, favorites: [], owner: null, removed: {},
    theme: window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    createCV: (templateId = 'corporate') => {
      const cv = newDocument(tr(`My CV ${get().cvs.length + 1}`, `Mon CV ${get().cvs.length + 1}`), designFor(templateId));
      set((s) => ({ cvs: [cv, ...s.cvs], currentId: cv.id }));
      return cv.id;
    },
    openCV: (id) => set({ currentId: id }),
    updateData: (patch) => edit((cv) => ({ data: { ...cv.data, ...patch(cv.data) } })),
    updateDesign: (patch) => edit((cv) => ({ design: { ...cv.design, ...patch } })),
    // Switching template changes only the look; content, order and paper size stay.
    applyTemplate: (id) => edit((cv) => {
      const t = getTemplate(id);
      return { design: { ...cv.design, templateId: id, primary: t.primary, secondary: t.secondary, font: t.font } };
    }),
    resetDesign: () => edit((cv) => ({ design: { ...designFor(cv.design.templateId), paper: cv.design.paper, lang: cv.design.lang } })),
    replaceData: (data) => edit(() => ({ data })),
    renameCV: (id, name) => set((s) => ({ cvs: s.cvs.map((c) => (c.id === id ? { ...c, name, updatedAt: Date.now() } : c)) })),
    duplicateCV: (id) => set((s) => {
      const src = s.cvs.find((c) => c.id === id);
      return src ? { cvs: [{ ...structuredClone(src), id: uid(), name: tr(`${src.name} (copy)`, `${src.name} (copie)`), updatedAt: Date.now() }, ...s.cvs] } : s;
    }),
    deleteCV: (id) => set((s) => ({ cvs: s.cvs.filter((c) => c.id !== id), currentId: s.currentId === id ? null : s.currentId, removed: s.owner ? { ...s.removed, [id]: Date.now() } : s.removed })),
    addCVs: (cvs) => set((s) => ({ cvs: [...cvs, ...s.cvs] })),
    toggleFavorite: (id) => set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),
    toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
  };
}, { name: 'cvcraft', version: 1, storage: createJSONStorage(() => localAdapter) }));

export const useCurrentCV = () => useStore((s) => s.cvs.find((c) => c.id === s.currentId));
