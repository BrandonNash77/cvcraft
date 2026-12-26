import { tr } from '../i18n';
import type { CVDocument } from '../types/cv';
import { lines } from './cv';

export function completeness({ data }: CVDocument) {
  const p = data.personal;
  const checks: [boolean, number, string, string][] = [
    [!!p.fullName, 10, tr('Add your full name', 'Ajoutez votre nom complet'), 'personal'],
    [!!p.title, 8, tr('Add a professional title', 'Ajoutez un titre professionnel'), 'personal'],
    [!!p.email, 10, tr('Add an email address', 'Ajoutez une adresse e-mail'), 'personal'],
    [!!p.phone, 8, tr('Add a phone number', 'Ajoutez un numéro de téléphone'), 'personal'],
    [!!(p.city || p.country), 4, tr('Add your city or country', 'Ajoutez votre ville ou votre pays'), 'personal'],
    [data.summary.profile.length >= 60, 12, tr('Write a profile of at least 60 characters', 'Rédigez un profil d’au moins 60 caractères'), 'summary'],
    [data.experience.length > 0 || data.projects.length > 0, 18, tr('Add work experience or a project', 'Ajoutez une expérience ou un projet'), 'experience'],
    [data.experience.length + data.projects.length > 0 && data.experience.every((e) => e.description || e.achievements), 6, tr('Describe what you did in each role', 'Décrivez ce que vous avez fait à chaque poste'), 'experience'],
    [data.education.length > 0, 12, tr('Add your education', 'Ajoutez votre formation'), 'education'],
    [data.technical.length >= 3, 8, tr('List at least three technical skills', 'Indiquez au moins trois compétences techniques'), 'technical'],
    [data.languages.length > 0, 4, tr('Add the languages you speak', 'Ajoutez les langues que vous parlez'), 'languages'],
  ];
  return {
    percent: checks.reduce((n, [ok, w]) => n + (ok ? w : 0), 0),
    missing: checks.filter(([ok]) => !ok).map(([, , text, section]) => ({ text, section })),
  };
}

export function atsChecklist(doc: CVDocument, atsTemplate: boolean, jobText: string) {
  const { data, design } = doc;
  const all = JSON.stringify({ ...data, personal: { ...data.personal, photo: '' } }).toLowerCase();
  const stop = new Set('with that this from have will your their they them about into over such must able work role team years using including other more what when where which who the and for are you our not but all can has was were been being les des une pour avec dans sur vous nous est sont aux qui que leur leurs ses son ces cette être avoir plus poste profil mission missions équipe travail expérience ans capacité ainsi entre chez afin bonne bon tout tous toute votre notre vos nos par pas aussi très été serez avez recherchons recherche recherché'.split(' '));
  const words = [...new Set((jobText.toLowerCase().match(/\p{L}[\p{L}+#.]{2,}/gu) ?? []).map((w) => w.replace(/\.+$/, '')))]
    .filter((w) => w.length > 2 && !stop.has(w)).slice(0, 30);
  const matched = words.filter((w) => all.includes(w));
  return {
    checks: [
      { label: tr('Standard section headings', 'Titres de rubriques standards'), ok: data.custom.every((c) => design.hidden.includes(c.id)), tip: tr('Custom headings may be skipped by some screening software.', 'Certains logiciels de tri ignorent les rubriques personnalisées.') },
      { label: tr('Readable font size', 'Taille de police lisible'), ok: design.fontSize >= 9.5, tip: tr('Use a font size of 9.5 pt or more.', 'Utilisez une police d’au moins 9,5 pt.') },
      { label: tr('ATS-friendly layout', 'Mise en page compatible ATS'), ok: atsTemplate, tip: tr('Pick a template marked ATS-friendly (single column).', 'Choisissez un modèle marqué compatible ATS (une colonne).') },
      { label: tr('Contact information', 'Coordonnées'), ok: !!(data.personal.email && data.personal.phone), tip: tr('Add both an email and a phone number.', 'Ajoutez un e-mail et un numéro de téléphone.') },
      { label: tr('Few graphics', 'Peu d’éléments graphiques'), ok: !(design.showPhoto && data.personal.photo), tip: tr('Some employers prefer no photo.', 'Certains employeurs préfèrent un CV sans photo.') },
      { label: tr('Achievements listed', 'Réalisations indiquées'), ok: data.experience.some((e) => lines(e.achievements).length > 0), tip: tr('List achievements one per line.', 'Notez une réalisation par ligne.') },
      ...(words.length ? [{ label: tr(`Job keywords found: ${matched.length} of ${words.length}`, `Mots-clés du poste trouvés\u00a0: ${matched.length} sur ${words.length}`), ok: matched.length >= words.length / 2, tip: tr('Only add keywords that are true for you.', 'N’ajoutez que des mots-clés qui sont vrais pour vous.') }] : []),
    ],
    missingKeywords: words.filter((w) => !all.includes(w)),
  };
}
