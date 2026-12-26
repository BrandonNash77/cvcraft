import { tr } from '../../i18n';
import type { FontName } from '../../types/cv';

export type Category = 'Professional' | 'Modern' | 'Creative' | 'Academic';
export interface TemplateMeta {
  id: string; name: string; category: Category; ats: boolean; photo: boolean;
  primary: string; secondary: string; font: FontName; blurb: string;
}
const CATEGORY_FR: Record<Category, string> = { Professional: 'Professionnel', Modern: 'Moderne', Creative: 'Créatif', Academic: 'Académique' };
export const categoryLabel = (c: Category) => tr(c, CATEGORY_FR[c]);

// name and blurb are read in the current language each time they are used.
const t = (id: string, name: [string, string], category: Category, ats: boolean, photo: boolean, primary: string, secondary: string, font: FontName, blurb: [string, string]): TemplateMeta =>
  ({ id, category, ats, photo, primary, secondary, font, get name() { return tr(...name); }, get blurb() { return tr(...blurb); } });

export const TEMPLATES: TemplateMeta[] = [
  t('corporate', ['Corporate', 'Entreprise'], 'Professional', true, false, '#1e3a5f', '#64748b', 'Source Sans', ['Ruled headings and a clear left-aligned header.', 'Titres soulignés et en-tête clair aligné à gauche.']),
  t('executive', ['Executive', 'Direction'], 'Professional', true, false, '#2b2b2b', '#8a6d3b', 'Lora', ['Centred serif layout for senior roles.', 'Mise en page centrée à empattements pour les postes à responsabilités.']),
  t('business', ['Business', 'Affaires'], 'Professional', false, true, '#14532d', '#4b5563', 'Inter', ['Solid header band with a right-hand skills column.', 'Bandeau d’en-tête plein et colonne de compétences à droite.']),
  t('management', ['Management', 'Management'], 'Professional', true, false, '#7f1d1d', '#57534e', 'Source Sans', ['Section titles in a left margin column.', 'Titres de rubriques dans une colonne à gauche.']),
  t('minimal', ['Modern Minimalist', 'Minimaliste moderne'], 'Modern', true, false, '#111827', '#9ca3af', 'Inter', ['Light type and generous white space.', 'Typographie légère et beaucoup d’espace.']),
  t('contemporary', ['Contemporary', 'Contemporain'], 'Modern', true, true, '#4338ca', '#6b7280', 'Inter', ['Accent bar headings with a photo at right.', 'Titres à barre colorée et photo à droite.']),
  t('elegant', ['Elegant', 'Élégant'], 'Modern', true, true, '#6d4c5e', '#8b8089', 'Lora', ['Centred photo and fine double rules.', 'Photo centrée et doubles filets fins.']),
  t('twocolumn', ['Clean Two-Column', 'Deux colonnes'], 'Modern', false, true, '#0f766e', '#64748b', 'Source Sans', ['Tinted sidebar for contact and skills.', 'Colonne teintée pour les coordonnées et les compétences.']),
  t('designer', ['Creative Designer', 'Designer créatif'], 'Creative', false, true, '#be185d', '#475569', 'Inter', ['Full-height colour sidebar with a large name.', 'Colonne colorée pleine hauteur et nom en grand.']),
  t('portfolio', ['Portfolio Resume', 'CV Portfolio'], 'Creative', false, true, '#c2410c', '#57534e', 'Source Sans', ['Projects shown first as cards.', 'Les projets d’abord, présentés en cartes.']),
  t('colorful', ['Modern Colorful', 'Moderne en couleurs'], 'Creative', false, true, '#6d28d9', '#0d9488', 'Inter', ['Two accent colours and pill headings.', 'Deux couleurs d’accent et titres arrondis.']),
  t('visual', ['Visual Professional', 'Visuel pro'], 'Creative', false, true, '#0369a1', '#475569', 'Source Sans', ['Timeline experience and skill meters.', 'Expériences en frise et jauges de compétences.']),
  t('academic', ['Academic CV', 'CV académique'], 'Academic', true, false, '#1f2937', '#4b5563', 'Merriweather', ['Traditional, dense and education first.', 'Classique, dense, la formation en premier.']),
  t('researcher', ['Researcher', 'Chercheur'], 'Academic', true, false, '#1d4ed8', '#4b5563', 'Lora', ['Dates in a left column for long records.', 'Dates en colonne à gauche pour les longs parcours.']),
  t('graduate', ['Graduate CV', 'Jeune diplômé'], 'Academic', true, true, '#0e7490', '#64748b', 'Source Sans', ['Education and projects ahead of experience.', 'Formation et projets avant l’expérience.']),
  t('student', ['Student CV', 'CV étudiant'], 'Academic', false, true, '#b45309', '#64748b', 'Inter', ['Friendly header card and two short columns.', 'Carte d’en-tête conviviale et deux petites colonnes.']),
];
export const getTemplate = (id: string) => TEMPLATES.find((x) => x.id === id) ?? TEMPLATES[0];
