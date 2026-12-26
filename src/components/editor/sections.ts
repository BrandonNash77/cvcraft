import type { Field } from '../forms/RecordForm';
import type { ListKey } from '../../types/cv';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const PERSONAL: Field[] = [
  { name: 'fullName', label: 'Full name' }, { name: 'title', label: 'Professional title' },
  { name: 'email', label: 'Email address', type: 'email' }, { name: 'phone', label: 'Phone number', type: 'tel' },
  { name: 'city', label: 'City' }, { name: 'country', label: 'Country' },
  { name: 'address', label: 'Professional address (optional)', wide: true },
  { name: 'linkedin', label: 'LinkedIn URL', type: 'url' }, { name: 'github', label: 'GitHub URL', type: 'url' },
  { name: 'website', label: 'Portfolio website', type: 'url', wide: true },
];
export const SUMMARY: Field[] = [
  { name: 'profile', label: 'Professional profile', type: 'textarea', assist: true },
  { name: 'objective', label: 'Career objectives', type: 'textarea', assist: true },
  { name: 'introduction', label: 'Personal introduction', type: 'textarea', assist: true },
];
export const LISTS: Record<ListKey, { one: string; title: string; fields: Field[] }> = {
  experience: { one: 'experience', title: 'jobTitle', fields: [
    { name: 'jobTitle', label: 'Job title' }, { name: 'company', label: 'Company' }, { name: 'location', label: 'Location' },
    { name: 'employmentType', label: 'Employment type', type: 'select', options: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance', 'Volunteer'] },
    { name: 'start', label: 'Start date', type: 'month' }, { name: 'end', label: 'End date', type: 'month' },
    { name: 'current', label: 'I currently work here', type: 'checkbox' },
    { name: 'description', label: 'Job description', type: 'textarea', assist: true },
    { name: 'achievements', label: 'Achievements and responsibilities (one per line)', type: 'textarea', assist: true },
  ] },
  education: { one: 'education', title: 'institution', fields: [
    { name: 'institution', label: 'Institution' }, { name: 'degree', label: 'Degree' }, { name: 'field', label: 'Field of study' }, { name: 'location', label: 'Location' },
    { name: 'start', label: 'Start date', type: 'month' }, { name: 'end', label: 'Graduation date', type: 'month' },
    { name: 'grade', label: 'GPA or grade (optional)' }, { name: 'description', label: 'Description', type: 'textarea', assist: true },
  ] },
  technical: { one: 'technical skill', title: 'name', fields: [
    { name: 'name', label: 'Skill name' }, { name: 'category', label: 'Category', placeholder: 'Languages, Tools…' }, { name: 'level', label: 'Proficiency (optional)', type: 'select', options: LEVELS },
  ] },
  soft: { one: 'soft skill', title: 'name', fields: [{ name: 'name', label: 'Skill', wide: true }] },
  projects: { one: 'project', title: 'title', fields: [
    { name: 'title', label: 'Project title' }, { name: 'technologies', label: 'Technologies used' },
    { name: 'url', label: 'Project URL', type: 'url' }, { name: 'repo', label: 'GitHub repository', type: 'url' },
    { name: 'description', label: 'Description', type: 'textarea', assist: true },
  ] },
  certifications: { one: 'certification', title: 'name', fields: [
    { name: 'name', label: 'Certification name' }, { name: 'issuer', label: 'Issuing organization' },
    { name: 'issued', label: 'Issue date', type: 'month' }, { name: 'expires', label: 'Expiration date (optional)', type: 'month' },
    { name: 'url', label: 'Credential URL', type: 'url', wide: true },
  ] },
  languages: { one: 'language', title: 'name', fields: [
    { name: 'name', label: 'Language' }, { name: 'level', label: 'Proficiency level', type: 'select', options: ['Basic', 'Conversational', 'Professional', 'Fluent', 'Native'] },
  ] },
};
export const CUSTOM_FIELDS: Field[] = [
  { name: 'title', label: 'Title' }, { name: 'subtitle', label: 'Organization or detail' }, { name: 'date', label: 'Date' },
  { name: 'description', label: 'Description', type: 'textarea', assist: true },
];
export const CUSTOM_PRESETS = ['Awards and Achievements', 'Publications', 'Volunteer Experience', 'Professional Memberships', 'Interests', 'References'];
export const SOFT_PRESETS = ['Communication', 'Teamwork', 'Leadership', 'Problem-solving', 'Time management'];
