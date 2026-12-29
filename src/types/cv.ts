export interface Personal {
  fullName: string; title: string; email: string; phone: string; country: string;
  city: string; address: string; linkedin: string; github: string; website: string;
  photo: string; // resized JPEG data URL
  // Optional details, only present once someone adds them.
  birthDate?: string; birthPlace?: string; licence?: string; gender?: string; nationality?: string; marital?: string;
  extra?: { id: string; label: string; value: string }[];
}
export interface Summary { profile: string; objective: string; introduction: string }
export interface Experience {
  id: string; jobTitle: string; company: string; location: string; employmentType: string;
  start: string; end: string; current: boolean; description: string; achievements: string;
}
export interface Education {
  id: string; institution: string; degree: string; field: string; location: string;
  start: string; end: string; grade: string; description: string;
}
export interface Skill { id: string; name: string; category: string; level: string }
export interface SoftSkill { id: string; name: string }
export interface Project { id: string; title: string; description: string; technologies: string; url: string; repo: string }
export interface Certification { id: string; name: string; issuer: string; issued: string; expires: string; url: string }
export interface Language { id: string; name: string; level: string }
export interface CustomItem { id: string; title: string; subtitle: string; date: string; description: string }
export interface CustomSection { id: string; title: string; items: CustomItem[] }

export interface CVData {
  personal: Personal; summary: Summary; experience: Experience[]; education: Education[];
  technical: Skill[]; soft: SoftSkill[]; projects: Project[]; certifications: Certification[];
  languages: Language[]; custom: CustomSection[];
  signature?: string; // PNG data URL
  footer?: string;
}

export type FontName = 'Inter' | 'Lora' | 'Merriweather' | 'Source Sans';
export interface Design {
  templateId: string; primary: string; secondary: string; font: FontName; fontSize: number;
  sectionSpacing: number; margin: number; lineHeight: number; showPhoto: boolean;
  paper: 'A4' | 'LETTER'; lang?: 'en' | 'fr'; /** language of the CV headings; unset follows the site */ order: string[]; hidden: string[];
}
export interface CVDocument { id: string; name: string; updatedAt: number; data: CVData; design: Design }
export type ListKey = 'experience' | 'education' | 'technical' | 'soft' | 'projects' | 'certifications' | 'languages';
