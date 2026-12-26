import { create } from 'zustand';

export type Lang = 'en' | 'fr';
const KEY = 'cvcraft-lang';

function initial(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'en' || saved === 'fr') return saved;
  } catch { /* storage unavailable */ }
  return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export const useLang = create<{ lang: Lang }>(() => ({ lang: initial() }));
export const getLang = () => useLang.getState().lang;
export function setLang(lang: Lang) {
  try { localStorage.setItem(KEY, lang); } catch { /* storage unavailable */ }
  useLang.setState({ lang });
}

/** Every piece of text is written as an English and French pair, so neither can be forgotten. */
export const tr = <T,>(en: T, fr: T, lang: Lang = getLang()): T => (lang === 'fr' ? fr : en);

/** Choices are stored in English and translated only when shown. */
const WORDS: Record<string, string> = {
  Beginner: 'Débutant', Intermediate: 'Intermédiaire', Advanced: 'Avancé', Expert: 'Expert',
  'Full-time': 'Temps plein', 'Part-time': 'Temps partiel', Contract: 'Contrat', Internship: 'Stage', Freelance: 'Indépendant', Volunteer: 'Bénévolat',
  Basic: 'Notions', Conversational: 'Conversationnel', Professional: 'Professionnel', Fluent: 'Courant', Native: 'Langue maternelle',
};
export const word = (value: string, lang: Lang = getLang()) => tr(value, WORDS[value] ?? value, lang);
