import { z } from 'zod';
import { tr } from '../i18n';
import type { CVDocument } from '../types/cv';
import { DEFAULT_ORDER, defaultDesign, emptyData, uid } from '../utils/cv';

const s = z.string().max(20000).default('');
const o = z.string().max(500).optional();
const item = <T extends z.ZodRawShape>(shape: T) => z.array(z.object({ id: s, ...shape })).max(200).default([]);
const data = z.object({
  personal: z.object({ fullName: s, title: s, email: s, phone: s, country: s, city: s, address: s, linkedin: s, github: s, website: s, photo: z.string().max(1_500_000).regex(/^$|^data:image\/(jpeg|png);base64,/).default(''),
    birthDate: o, birthPlace: o, licence: o, gender: o, nationality: o, marital: o,
    extra: z.array(z.object({ id: s, label: s, value: s })).max(20).optional() }),
  signature: z.string().max(600_000).regex(/^$|^data:image\/png;base64,/).optional(),
  footer: z.string().max(300).optional(),
  summary: z.object({ profile: s, objective: s, introduction: s }),
  experience: item({ jobTitle: s, company: s, location: s, employmentType: s, start: s, end: s, current: z.boolean().default(false), description: s, achievements: s }),
  education: item({ institution: s, degree: s, field: s, location: s, start: s, end: s, grade: s, description: s }),
  technical: item({ name: s, category: s, level: s }),
  soft: item({ name: s }),
  projects: item({ title: s, description: s, technologies: s, url: s, repo: s }),
  certifications: item({ name: s, issuer: s, issued: s, expires: s, url: s }),
  languages: item({ name: s, level: s }),
  custom: item({ title: s, items: item({ title: s, subtitle: s, date: s, description: s }) }),
});
const color = (d: string) => z.string().regex(/^#[0-9a-f]{6}$/i).default(d);
const base = defaultDesign();
const design = z.object({
  templateId: s, primary: color(base.primary), secondary: color(base.secondary),
  font: z.enum(['Inter', 'Lora', 'Merriweather', 'Source Sans']).default(base.font),
  fontSize: z.number().min(8).max(13).default(base.fontSize), sectionSpacing: z.number().min(4).max(28).default(base.sectionSpacing),
  margin: z.number().min(20).max(70).default(base.margin), lineHeight: z.number().min(1.1).max(1.9).default(base.lineHeight),
  showPhoto: z.boolean().default(true), paper: z.enum(['A4', 'LETTER']).default('A4'),
  order: z.array(z.string()).default(base.order), hidden: z.array(z.string()).default([]),
  lang: z.enum(['en', 'fr']).optional(),
});
const backup = z.object({ app: z.literal('cvcraft'), cvs: z.array(z.object({ name: s, data, design })).min(1).max(100) });

export const toBackup = (cvs: CVDocument[]) => JSON.stringify({ app: 'cvcraft', version: 1, cvs }, null, 2);

export function parseBackup(text: string): CVDocument[] {
  if (text.length > 8_000_000) throw new Error(tr('That file is too large.', 'Ce fichier est trop volumineux.'));
  let json: unknown;
  try { json = JSON.parse(text); } catch { throw new Error(tr('That file is not valid JSON.', 'Ce fichier n’est pas un JSON valide.')); }
  const result = backup.safeParse(json);
  if (!result.success) throw new Error(tr('That file is not a CVCraft backup.', 'Ce fichier n’est pas une sauvegarde CVCraft.'));
  return result.data.cvs.map((cv) => ({ ...tidy(cv), id: uid(), updatedAt: Date.now() }));
}

/** Repairs anything that would hide or duplicate content: ids, custom section keys and section order. */
function tidy(cv: z.infer<typeof backup>['cvs'][number]) {
  const withId = <T extends { id: string }>(list: T[]) => list.map((x) => ({ ...x, id: x.id || uid() }));
  const d = { ...emptyData(), ...cv.data };
  const custom = d.custom.map((c) => ({ ...c, id: c.id.startsWith('custom-') ? c.id : `custom-${uid()}`, items: withId(c.items) }));
  const known = [...DEFAULT_ORDER, ...custom.map((c) => c.id)];
  const order = [...new Set([...cv.design.order.filter((k) => known.includes(k)), ...known])];
  return {
    name: cv.name.trim() || tr('Imported CV', 'CV importé'), design: { ...cv.design, order },
    data: { ...d, custom, experience: withId(d.experience), education: withId(d.education), technical: withId(d.technical), soft: withId(d.soft), projects: withId(d.projects), certifications: withId(d.certifications), languages: withId(d.languages) },
  };
}

/** A CV stored in the account, checked like an imported file. Keeps its id and date. */
export function repairCV(row: { id: string; name: string; data: unknown; design: unknown; updated_ms: number }): CVDocument | null {
  const result = backup.shape.cvs.element.safeParse(row);
  return result.success ? { ...tidy(result.data), id: row.id, updatedAt: Number(row.updated_ms) } : null;
}
