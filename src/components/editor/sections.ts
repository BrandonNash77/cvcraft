import { tr } from '../../i18n';
import type { ListKey } from '../../types/cv';
import type { Field } from '../forms/RecordForm';

// Functions rather than constants, so the labels follow the current language.
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const description = (): Field => ({ name: 'description', label: tr('Description', 'Description'), type: 'textarea', assist: true });

export const personalFields = (): Field[] => [
  { name: 'fullName', label: tr('Full name', 'Nom complet') }, { name: 'title', label: tr('Professional title', 'Titre professionnel') },
  { name: 'email', label: tr('Email address', 'Adresse e-mail'), type: 'email' }, { name: 'phone', label: tr('Phone number', 'Numéro de téléphone'), type: 'tel' },
  { name: 'city', label: tr('City', 'Ville') }, { name: 'country', label: tr('Country', 'Pays') },
  { name: 'address', label: tr('Professional address (optional)', 'Adresse professionnelle (facultatif)'), wide: true },
  { name: 'linkedin', label: tr('LinkedIn URL', 'Lien LinkedIn'), type: 'url' }, { name: 'github', label: tr('GitHub URL', 'Lien GitHub'), type: 'url' },
  { name: 'website', label: tr('Portfolio website', 'Site portfolio'), type: 'url', wide: true },
];
export const summaryFields = (): Field[] => [
  { name: 'profile', label: tr('Professional profile', 'Profil professionnel'), type: 'textarea', assist: true },
  { name: 'objective', label: tr('Career objectives', 'Objectifs de carrière'), type: 'textarea', assist: true },
  { name: 'introduction', label: tr('Personal introduction', 'Présentation personnelle'), type: 'textarea', assist: true },
];
export const listConfig = (key: ListKey): { heading: string; add: string; blank: string; title: string; fields: Field[] } => {
  switch (key) {
    case 'experience': return { heading: tr('Experience', 'Expérience'), add: tr('Add experience', 'Ajouter une expérience'), blank: tr('New experience', 'Nouvelle expérience'), title: 'jobTitle', fields: [
      { name: 'jobTitle', label: tr('Job title', 'Intitulé du poste') }, { name: 'company', label: tr('Company', 'Entreprise') }, { name: 'location', label: tr('Location', 'Lieu') },
      { name: 'employmentType', label: tr('Employment type', 'Type de contrat'), type: 'select', options: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance', 'Volunteer'] },
      { name: 'start', label: tr('Start date', 'Date de début'), type: 'month' }, { name: 'end', label: tr('End date', 'Date de fin'), type: 'month' },
      { name: 'current', label: tr('I currently work here', 'J’occupe actuellement ce poste'), type: 'checkbox' },
      { name: 'description', label: tr('Job description', 'Description du poste'), type: 'textarea', assist: true },
      { name: 'achievements', label: tr('Achievements and responsibilities (one per line)', 'Réalisations et responsabilités (une par ligne)'), type: 'textarea', assist: true },
    ] };
    case 'education': return { heading: tr('Education', 'Formation'), add: tr('Add education', 'Ajouter une formation'), blank: tr('New education', 'Nouvelle formation'), title: 'institution', fields: [
      { name: 'institution', label: tr('Institution', 'Établissement') }, { name: 'degree', label: tr('Degree', 'Diplôme') }, { name: 'field', label: tr('Field of study', 'Domaine d’études') }, { name: 'location', label: tr('Location', 'Lieu') },
      { name: 'start', label: tr('Start date', 'Date de début'), type: 'month' }, { name: 'end', label: tr('Graduation date', 'Date d’obtention'), type: 'month' },
      { name: 'grade', label: tr('GPA or grade (optional)', 'Moyenne ou mention (facultatif)') }, description(),
    ] };
    case 'technical': return { heading: tr('Technical skill', 'Compétence technique'), add: tr('Add technical skill', 'Ajouter une compétence technique'), blank: tr('New technical skill', 'Nouvelle compétence technique'), title: 'name', fields: [
      { name: 'name', label: tr('Skill name', 'Nom de la compétence') }, { name: 'category', label: tr('Category', 'Catégorie'), placeholder: tr('Languages, Tools…', 'Langages, outils…') }, { name: 'level', label: tr('Proficiency (optional)', 'Niveau (facultatif)'), type: 'select', options: LEVELS },
    ] };
    case 'soft': return { heading: tr('Soft skill', 'Savoir-être'), add: tr('Add soft skill', 'Ajouter un savoir-être'), blank: tr('New soft skill', 'Nouveau savoir-être'), title: 'name', fields: [{ name: 'name', label: tr('Skill', 'Compétence'), wide: true }] };
    case 'projects': return { heading: tr('Project', 'Projet'), add: tr('Add project', 'Ajouter un projet'), blank: tr('New project', 'Nouveau projet'), title: 'title', fields: [
      { name: 'title', label: tr('Project title', 'Titre du projet') }, { name: 'technologies', label: tr('Technologies used', 'Technologies utilisées') },
      { name: 'url', label: tr('Project URL', 'Lien du projet'), type: 'url' }, { name: 'repo', label: tr('GitHub repository', 'Dépôt GitHub'), type: 'url' },
      description(),
    ] };
    case 'certifications': return { heading: 'Certification', add: tr('Add certification', 'Ajouter une certification'), blank: tr('New certification', 'Nouvelle certification'), title: 'name', fields: [
      { name: 'name', label: tr('Certification name', 'Nom de la certification') }, { name: 'issuer', label: tr('Issuing organization', 'Organisme délivrant') },
      { name: 'issued', label: tr('Issue date', 'Date d’obtention'), type: 'month' }, { name: 'expires', label: tr('Expiration date (optional)', 'Date d’expiration (facultatif)'), type: 'month' },
      { name: 'url', label: tr('Credential URL', 'Lien du certificat'), type: 'url', wide: true },
    ] };
    case 'languages': return { heading: tr('Language', 'Langue'), add: tr('Add language', 'Ajouter une langue'), blank: tr('New language', 'Nouvelle langue'), title: 'name', fields: [
      { name: 'name', label: tr('Language', 'Langue') }, { name: 'level', label: tr('Proficiency level', 'Niveau de maîtrise'), type: 'select', options: ['Basic', 'Conversational', 'Professional', 'Fluent', 'Native'] },
    ] };
  }
};
export const LIST_KEYS: ListKey[] = ['experience', 'education', 'technical', 'soft', 'projects', 'certifications', 'languages'];
export const customFields = (): Field[] => [
  { name: 'title', label: tr('Title', 'Titre') }, { name: 'subtitle', label: tr('Organization or detail', 'Organisme ou précision') }, { name: 'date', label: 'Date' },
  description(),
];
/** [English, French] */
export const CUSTOM_PRESETS: [string, string][] = [
  ['Awards and Achievements', 'Distinctions et réalisations'], ['Publications', 'Publications'], ['Volunteer Experience', 'Bénévolat'],
  ['Professional Memberships', 'Associations professionnelles'], ['Hobbies and Interests', 'Loisirs et centres d’intérêt'], ['References', 'Références'],
  ['Courses', 'Cours et formations courtes'], ['Internships', 'Stages'], ['Extracurricular Activities', 'Activités extrascolaires'], ['Qualities', 'Qualités'],
];
export const SOFT_PRESETS: [string, string][] = [
  ['Communication', 'Communication'], ['Teamwork', 'Travail d’équipe'], ['Leadership', 'Leadership'], ['Problem-solving', 'Résolution de problèmes'], ['Time management', 'Gestion du temps'],
];

export type DetailKey = 'birthDate' | 'birthPlace' | 'licence' | 'gender' | 'nationality' | 'marital';
/** Personal details that stay off the form until someone asks for them. */
export const detailFields = (): { name: DetailKey; label: string; type?: string }[] => [
  { name: 'birthDate', label: tr('Date of birth', 'Date de naissance'), type: 'date' }, { name: 'birthPlace', label: tr('Place of birth', 'Lieu de naissance') },
  { name: 'licence', label: tr('Driving licence', 'Permis de conduire') }, { name: 'gender', label: tr('Gender', 'Sexe') },
  { name: 'nationality', label: tr('Nationality', 'Nationalité') }, { name: 'marital', label: tr('Marital status', 'Situation familiale') },
];
