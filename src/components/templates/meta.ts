import type { FontName } from '../../types/cv';

export type Category = 'Professional' | 'Modern' | 'Creative' | 'Academic';
export interface TemplateMeta {
  id: string; name: string; category: Category; ats: boolean; photo: boolean;
  primary: string; secondary: string; font: FontName; blurb: string;
}
const t = (id: string, name: string, category: Category, ats: boolean, photo: boolean, primary: string, secondary: string, font: FontName, blurb: string): TemplateMeta =>
  ({ id, name, category, ats, photo, primary, secondary, font, blurb });

export const TEMPLATES: TemplateMeta[] = [
  t('corporate', 'Corporate', 'Professional', true, false, '#1e3a5f', '#64748b', 'Source Sans', 'Ruled headings and a clear left-aligned header.'),
  t('executive', 'Executive', 'Professional', true, false, '#2b2b2b', '#8a6d3b', 'Lora', 'Centred serif layout for senior roles.'),
  t('business', 'Business', 'Professional', false, true, '#14532d', '#4b5563', 'Inter', 'Solid header band with a right-hand skills column.'),
  t('management', 'Management', 'Professional', true, false, '#7f1d1d', '#57534e', 'Source Sans', 'Section titles in a left margin column.'),
  t('minimal', 'Modern Minimalist', 'Modern', true, false, '#111827', '#9ca3af', 'Inter', 'Light type and generous white space.'),
  t('contemporary', 'Contemporary', 'Modern', true, true, '#4338ca', '#6b7280', 'Inter', 'Accent bar headings with a photo at right.'),
  t('elegant', 'Elegant', 'Modern', true, true, '#6d4c5e', '#8b8089', 'Lora', 'Centred photo and fine double rules.'),
  t('twocolumn', 'Clean Two-Column', 'Modern', false, true, '#0f766e', '#64748b', 'Source Sans', 'Tinted sidebar for contact and skills.'),
  t('designer', 'Creative Designer', 'Creative', false, true, '#be185d', '#475569', 'Inter', 'Full-height colour sidebar with a large name.'),
  t('portfolio', 'Portfolio Resume', 'Creative', false, true, '#c2410c', '#57534e', 'Source Sans', 'Projects shown first as cards.'),
  t('colorful', 'Modern Colorful', 'Creative', false, true, '#6d28d9', '#0d9488', 'Inter', 'Two accent colours and pill headings.'),
  t('visual', 'Visual Professional', 'Creative', false, true, '#0369a1', '#475569', 'Source Sans', 'Timeline experience and skill meters.'),
  t('academic', 'Academic CV', 'Academic', true, false, '#1f2937', '#4b5563', 'Merriweather', 'Traditional, dense and education first.'),
  t('researcher', 'Researcher', 'Academic', true, false, '#1d4ed8', '#4b5563', 'Lora', 'Dates in a left column for long records.'),
  t('graduate', 'Graduate CV', 'Academic', true, true, '#0e7490', '#64748b', 'Source Sans', 'Education and projects ahead of experience.'),
  t('student', 'Student CV', 'Academic', false, true, '#b45309', '#64748b', 'Inter', 'Friendly header card and two short columns.'),
];
export const getTemplate = (id: string) => TEMPLATES.find((x) => x.id === id) ?? TEMPLATES[0];
