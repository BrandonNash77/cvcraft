/** Offline writing help. It only edits wording that is already there; it never adds facts. */
const FIXES: [RegExp, string][] = [
  [/\bi\b(?!\.)/g, 'I'], [/\bteh\b/gi, 'the'], [/\brecieve/gi, 'receive'], [/\bseperate/gi, 'separate'],
  [/\bacheive/gi, 'achieve'], [/\bmanagment\b/gi, 'management'], [/\bexperiance\b/gi, 'experience'],
  [/[ \t]{2,}/g, ' '], [/ +([,.;:!?])/g, '$1'], [/([,;!?])(?=\p{L})/gu, '$1 '],
];
const VERBS: [RegExp, string][] = [
  [/^(?:i )?was responsible for managing /i, 'Managed '],
  [/^(?:i )?was responsible for developing /i, 'Developed '],
  [/^(?:i )?was responsible for /i, 'Handled '],
  [/^(?:i )?worked on /i, 'Contributed to '],
  [/^(?:i )?was in charge of /i, 'Led '],
  [/^I /, ''],
];
export const ACTION_VERBS = ['Achieved', 'Built', 'Coordinated', 'Delivered', 'Designed', 'Developed', 'Improved', 'Implemented', 'Launched', 'Led', 'Organised', 'Reduced', 'Resolved', 'Streamlined', 'Trained'];

export function improveLocally(text: string) {
  return text.split('\n').map((line) => {
    let out = line.trim();
    for (const [a, b] of FIXES) out = out.replace(a, b);
    for (const [a, b] of VERBS) if (a.test(out)) { out = out.replace(a, b); break; }
    // Leave names such as iOS or eBay and web addresses as typed.
    return /^[a-z]+(\s|$)/.test(out) ? out.charAt(0).toUpperCase() + out.slice(1) : out;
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
  if (!res.ok) throw new Error(`The writing service returned ${res.status}`);
  return String((await res.json()).text);
}
