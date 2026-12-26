import type { CVData, CVDocument, Design } from '../types/cv';

export const uid = () => Math.random().toString(36).slice(2, 10);

export const SECTION_TITLES: Record<string, string> = {
  summary: 'Profile', experience: 'Work Experience', education: 'Education', technical: 'Technical Skills',
  soft: 'Soft Skills', projects: 'Projects', certifications: 'Certifications', languages: 'Languages',
};
export const DEFAULT_ORDER = Object.keys(SECTION_TITLES);
export const sectionTitle = (data: CVData, key: string) =>
  SECTION_TITLES[key] ?? data.custom.find((c) => c.id === key)?.title ?? 'Section';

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
export const sampleData = (): CVData => ({
  personal: { fullName: 'Alex Morgan (Sample)', title: 'Software Engineer', email: 'alex@example.com', phone: '+1 555 010 2030', country: 'Cameroon', city: 'Douala', address: '', linkedin: 'https://linkedin.com/in/sample', github: 'https://github.com/sample', website: 'https://example.com', photo: '' },
  summary: { profile: 'Software engineer who builds reliable web and mobile products and enjoys turning unclear problems into simple tools.', objective: '', introduction: '' },
  experience: [
    { id: 'e1', jobTitle: 'Software Engineer', company: 'Example Labs', location: 'Douala', employmentType: 'Full-time', start: '2024-03', end: '', current: true, description: 'Builds customer-facing features across web and mobile.', achievements: 'Reduced page load time by 40%\nIntroduced automated tests to the release process' },
    { id: 'e2', jobTitle: 'Developer Intern', company: 'Sample Studio', location: 'Yaoundé', employmentType: 'Internship', start: '2023-06', end: '2023-09', current: false, description: '', achievements: 'Built an internal booking tool\nWrote user documentation' },
  ],
  education: [{ id: 'd1', institution: 'Example University', degree: 'B.Eng.', field: 'Computer Engineering', location: 'Douala', start: '2020-10', end: '2024-07', grade: '', description: '' }],
  technical: ['TypeScript', 'React', 'Python', 'PostgreSQL', 'Git', 'Docker'].map((name, i) => ({ id: 's' + i, name, category: i < 3 ? 'Languages' : 'Tools', level: i < 2 ? 'Advanced' : 'Intermediate' })),
  soft: ['Communication', 'Teamwork', 'Problem-solving'].map((name, i) => ({ id: 'f' + i, name })),
  projects: [{ id: 'p1', title: 'Clinic Scheduler', description: 'Appointment web app with reminders for a small clinic.', technologies: 'React, Node.js', url: 'https://example.com/clinic', repo: '' }],
  certifications: [{ id: 'c1', name: 'Cloud Foundations', issuer: 'Sample Institute', issued: '2025-02', expires: '', url: '' }],
  languages: [{ id: 'l1', name: 'English', level: 'Fluent' }, { id: 'l2', name: 'French', level: 'Native' }],
  custom: [],
});

export const newDocument = (name = 'My CV', design = defaultDesign()): CVDocument =>
  ({ id: uid(), name, updatedAt: Date.now(), data: emptyData(), design });

export const formatDate = (value: string) => {
  if (!/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(value)) return value; // typed dates are shown as written
  const [y, m] = value.split('-').map(Number);
  return m ? `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}` : String(y);
};
export const dateRange = (start: string, end: string, current = false) =>
  [formatDate(start), current ? 'Present' : formatDate(end)].filter(Boolean).join(' – ');
export const lines = (text: string) => text.split('\n').map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
export const fileName = (name: string) => name.replace(/[^\p{L}\p{N} ._-]+/gu, '').trim() || 'cv';
