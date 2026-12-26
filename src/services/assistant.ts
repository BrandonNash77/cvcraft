import { tr, type Lang } from '../i18n';

/** Offline writing help. It only edits wording that is already there; it never adds facts. */
type Rule = [RegExp, string | ((match: string, ...groups: string[]) => string)];
const FIXES: Record<Lang, Rule[]> = {
  en: [
    [/\bi\b(?!\.)/g, 'I'], [/\bteh\b/gi, 'the'], [/\brecieve/gi, 'receive'], [/\bseperate/gi, 'separate'],
    [/\bacheive/gi, 'achieve'], [/\bmanagment\b/gi, 'management'], [/\bexperiance\b/gi, 'experience'],
    [/[ \t]{2,}/g, ' '], [/ +([,.;:!?])/g, '$1'], [/([,;!?])(?=\p{L})/gu, '$1 '],
  ],
  // French keeps its space before ; : ! and ?
  fr: [
    [/\bdeveloppement/gi, 'développement'], [/\bdeveloppeur/gi, 'développeur'], [/\b(e)xperi[ea]nce/gi, (_, e) => (e === 'E' ? 'Expérience' : 'expérience')], [/\blangage de programation\b/gi, 'langage de programmation'],
    [/[ \t]{2,}/g, ' '], [/ +([,.])/g, '$1'], [/([,;!?])(?=\p{L})/gu, '$1 '],
  ],
};
const VERBS: Record<Lang, Rule[]> = {
  en: [
    [/^(?:i )?was responsible for managing /i, 'Managed '],
    [/^(?:i )?was responsible for developing /i, 'Developed '],
    [/^(?:i )?was responsible for /i, 'Handled '],
    [/^(?:i )?worked on /i, 'Contributed to '],
    [/^(?:i )?was in charge of /i, 'Led '],
    [/^I /, ''],
  ],
  fr: [
    [/^(?:j['’](?:ai été|étais) )?(?:responsable|en charge|chargée?) de la gestion (?=de |des |du |d['’])/i, 'Gestion '],
    [/^(?:j['’](?:ai été|étais) )?(?:responsable|en charge|chargée?) du développement (?=de |des |du |d['’])/i, 'Développement '],
    [/^j['’]ai (géré|développé|conçu|créé|dirigé|organisé|réalisé|mis en place|réduit|amélioré|formé|coordonné|lancé)(?=\s)/i, (_, verb) => verb.charAt(0).toUpperCase() + verb.slice(1)],
  ],
};
export const actionVerbs = (lang: Lang) => tr(
  ['Achieved', 'Built', 'Coordinated', 'Delivered', 'Designed', 'Developed', 'Improved', 'Implemented', 'Launched', 'Led', 'Organised', 'Reduced', 'Resolved', 'Streamlined', 'Trained'],
  ['Amélioré', 'Animé', 'Conçu', 'Coordonné', 'Développé', 'Dirigé', 'Formé', 'Géré', 'Lancé', 'Mis en place', 'Optimisé', 'Organisé', 'Réalisé', 'Réduit', 'Résolu'], lang);

export function improveLocally(text: string, lang: Lang = 'en') {
  return text.split('\n').map((line) => {
    let out = line.trim();
    for (const [a, b] of FIXES[lang]) out = out.replace(a, b as string);
    for (const [a, b] of VERBS[lang]) if (a.test(out)) { out = out.replace(a, b as string); break; }
    // Leave names such as iOS or eBay and web addresses as typed.
    return /^\p{Ll}+(\s|$)/u.test(out) ? out.charAt(0).toUpperCase() + out.slice(1) : out;
  }).join('\n').trim();
}

/** Optional server endpoint (see supabase/functions/improve-text). No API key lives in the browser. */
export const aiEndpoint: string | undefined = import.meta.env.VITE_AI_ENDPOINT;
export async function improveWithAI(text: string) {
  const res = await fetch(aiEndpoint!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''}` },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(tr(`The writing service returned ${res.status}`, `Le service d’aide à la rédaction a renvoyé l’erreur ${res.status}`));
  return String((await res.json()).text);
}
