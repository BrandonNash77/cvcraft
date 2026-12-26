import type { CVDocument } from '../types/cv';
import { lines } from './cv';

export function completeness({ data }: CVDocument) {
  const p = data.personal;
  const checks: [boolean, number, string, string][] = [
    [!!p.fullName, 10, 'Add your full name', 'personal'],
    [!!p.title, 8, 'Add a professional title', 'personal'],
    [!!p.email, 10, 'Add an email address', 'personal'],
    [!!p.phone, 8, 'Add a phone number', 'personal'],
    [!!(p.city || p.country), 4, 'Add your city or country', 'personal'],
    [data.summary.profile.length >= 60, 12, 'Write a profile of at least 60 characters', 'summary'],
    [data.experience.length > 0 || data.projects.length > 0, 18, 'Add work experience or a project', 'experience'],
    [data.experience.length + data.projects.length > 0 && data.experience.every((e) => e.description || e.achievements), 6, 'Describe what you did in each role', 'experience'],
    [data.education.length > 0, 12, 'Add your education', 'education'],
    [data.technical.length >= 3, 8, 'List at least three technical skills', 'technical'],
    [data.languages.length > 0, 4, 'Add the languages you speak', 'languages'],
  ];
  return {
    percent: checks.reduce((n, [ok, w]) => n + (ok ? w : 0), 0),
    missing: checks.filter(([ok]) => !ok).map(([, , text, section]) => ({ text, section })),
  };
}

export function atsChecklist(doc: CVDocument, atsTemplate: boolean, jobText: string) {
  const { data, design } = doc;
  const all = JSON.stringify({ ...data, personal: { ...data.personal, photo: '' } }).toLowerCase();
  const stop = new Set('with that this from have will your their they them about into over such must able work role team years using including other more what when where which who the and for are you our not but all can has was were been being'.split(' '));
  const words = [...new Set((jobText.toLowerCase().match(/[a-z][a-z+#.]{2,}/g) ?? []).map((w) => w.replace(/\.+$/, '')))]
    .filter((w) => w.length > 2 && !stop.has(w)).slice(0, 30);
  const matched = words.filter((w) => all.includes(w));
  return {
    checks: [
      { label: 'Standard section headings', ok: data.custom.every((c) => design.hidden.includes(c.id)), tip: 'Custom headings may be skipped by some screening software.' },
      { label: 'Readable font size', ok: design.fontSize >= 9.5, tip: 'Use a font size of 9.5 pt or more.' },
      { label: 'ATS-friendly layout', ok: atsTemplate, tip: 'Pick a template marked ATS-friendly (single column).' },
      { label: 'Contact information', ok: !!(data.personal.email && data.personal.phone), tip: 'Add both an email and a phone number.' },
      { label: 'Few graphics', ok: !(design.showPhoto && data.personal.photo), tip: 'Some employers prefer no photo.' },
      { label: 'Achievements listed', ok: data.experience.some((e) => lines(e.achievements).length > 0), tip: 'List achievements one per line.' },
      ...(words.length ? [{ label: `Job keywords found: ${matched.length} of ${words.length}`, ok: matched.length >= words.length / 2, tip: 'Only add keywords that are true for you.' }] : []),
    ],
    missingKeywords: words.filter((w) => !all.includes(w)),
  };
}
