import { getLang, tr, type Lang } from '../i18n';
import type { CVData, CVDocument, Design } from '../types/cv';

export const uid = () => Math.random().toString(36).slice(2, 10);

const TITLES: Record<string, [string, string]> = {
  summary: ['Profile', 'Profil'], experience: ['Work Experience', 'Expérience professionnelle'], education: ['Education', 'Formation'],
  technical: ['Technical Skills', 'Compétences techniques'], soft: ['Soft Skills', 'Savoir-être'], projects: ['Projects', 'Projets'],
  certifications: ['Certifications', 'Certifications'], languages: ['Languages', 'Langues'],
};
export const DEFAULT_ORDER = Object.keys(TITLES);
export const sectionTitle = (data: CVData, key: string, lang: Lang = getLang()) =>
  TITLES[key] ? tr(...TITLES[key], lang) : (data.custom.find((c) => c.id === key)?.title ?? 'Section');

export const emptyData = (): CVData => ({
  personal: { fullName: '', title: '', email: '', phone: '', country: '', city: '', address: '', linkedin: '', github: '', website: '', photo: '' },
  summary: { profile: '', objective: '', introduction: '' },
  experience: [], education: [], technical: [], soft: [], projects: [], certifications: [], languages: [], custom: [],
});

export const defaultDesign = (templateId = 'corporate', primary = '#1e3a5f', secondary = '#64748b', font: Design['font'] = 'Source Sans'): Design => ({
  templateId, primary, secondary, font, fontSize: 10, sectionSpacing: 12, margin: 40, lineHeight: 1.4,
  showPhoto: true, paper: 'A4', order: [...DEFAULT_ORDER], hidden: [],
});

/** Fictional content, used only for thumbnails and the optional "load sample" button. */
export const sampleData = (lang: Lang = getLang()): CVData => {
  const l = (en: string, fr: string) => tr(en, fr, lang);
  return {
    personal: { fullName: l('Alex Morgan (Sample)', 'Alex Morgan (Exemple)'), title: l('Software Engineer', 'Ingénieur logiciel'), email: 'alex@example.com', phone: '+1 555 010 2030', country: l('Cameroon', 'Cameroun'), city: 'Douala', address: '', linkedin: 'https://linkedin.com/in/sample', github: 'https://github.com/sample', website: 'https://example.com', photo: '' },
    summary: { profile: l('Software engineer who builds reliable web and mobile products and enjoys turning unclear problems into simple tools.', 'Ingénieur logiciel qui conçoit des produits web et mobiles fiables et aime transformer des problèmes flous en outils simples.'), objective: '', introduction: '' },
    experience: [
      { id: 'e1', jobTitle: l('Software Engineer', 'Ingénieur logiciel'), company: 'Example Labs', location: 'Douala', employmentType: 'Full-time', start: '2024-03', end: '', current: true, description: l('Builds customer-facing features across web and mobile.', 'Développe des fonctionnalités web et mobiles destinées aux clients.'), achievements: l('Reduced page load time by 40%\nIntroduced automated tests to the release process', 'Temps de chargement des pages réduit de 40 %\nMise en place de tests automatisés avant chaque livraison') },
      { id: 'e2', jobTitle: l('Developer Intern', 'Développeur stagiaire'), company: 'Sample Studio', location: 'Yaoundé', employmentType: 'Internship', start: '2023-06', end: '2023-09', current: false, description: '', achievements: l('Built an internal booking tool\nWrote user documentation', 'Création d’un outil de réservation interne\nRédaction de la documentation utilisateur') },
    ],
    education: [{ id: 'd1', institution: l('Example University', 'Université Exemple'), degree: l('B.Eng.', 'Diplôme d’ingénieur'), field: l('Computer Engineering', 'Génie informatique'), location: 'Douala', start: '2020-10', end: '2024-07', grade: '', description: '' }],
    technical: ['TypeScript', 'React', 'Python', 'PostgreSQL', 'Git', 'Docker'].map((name, i) => ({ id: 's' + i, name, category: i < 3 ? l('Languages', 'Langages') : l('Tools', 'Outils'), level: i < 2 ? 'Advanced' : 'Intermediate' })),
    soft: [l('Communication', 'Communication'), l('Teamwork', 'Travail d’équipe'), l('Problem-solving', 'Résolution de problèmes')].map((name, i) => ({ id: 'f' + i, name })),
    projects: [{ id: 'p1', title: l('Clinic Scheduler', 'Agenda de clinique'), description: l('Appointment web app with reminders for a small clinic.', 'Application web de rendez-vous avec rappels pour une petite clinique.'), technologies: 'React, Node.js', url: 'https://example.com/clinic', repo: '' }],
    certifications: [{ id: 'c1', name: l('Cloud Foundations', 'Fondamentaux du cloud'), issuer: l('Sample Institute', 'Institut Exemple'), issued: '2025-02', expires: '', url: '' }],
    languages: [{ id: 'l1', name: l('English', 'Anglais'), level: 'Fluent' }, { id: 'l2', name: l('French', 'Français'), level: 'Native' }],
    custom: [],
  };
};

export const newDocument = (name = tr('My CV', 'Mon CV'), design = defaultDesign()): CVDocument =>
  ({ id: uid(), name, updatedAt: Date.now(), data: emptyData(), design });

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
};
export const formatDate = (value: string, lang: Lang = getLang()) => {
  if (!/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(value)) return value; // typed dates are shown as written
  const [y, m] = value.split('-').map(Number);
  return m ? `${MONTHS[lang][m - 1]} ${y}` : String(y);
};
export const dateRange = (start: string, end: string, current = false, lang: Lang = getLang()) =>
  [formatDate(start, lang), current ? tr('Present', 'Présent', lang) : formatDate(end, lang)].filter(Boolean).join(' – ');
export const lines = (text: string) => text.split('\n').map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
export const fileName = (name: string) => name.replace(/[^\p{L}\p{N} ._-]+/gu, '').trim() || 'cv';
