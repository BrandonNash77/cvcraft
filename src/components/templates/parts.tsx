import { Image, Link, Page, Text, View } from '@react-pdf/renderer';
import type { Style } from '@react-pdf/types';
import type { ReactNode } from 'react';
import { tr, word, type Lang } from '../../i18n';
import type { CVData, Design } from '../../types/cv';
import { dateRange, formatDate, lines, sectionTitle } from '../../utils/cv';

export interface TemplateProps { data: CVData; design: Design }
export type Entry = 'stack' | 'split' | 'datesLeft' | 'timeline' | 'card';
export type Skills = 'inline' | 'list' | 'chips' | 'meters';
export interface Look {
  heading: (title: string, key: string) => ReactNode;
  entry?: Entry; skills?: Skills;
  color?: string; muted?: string; accent?: string;
}

const LEVEL: Record<string, number> = { Beginner: 1, Intermediate: 2, Advanced: 3, Expert: 4 };

/** Darkens a colour until small text in it reads clearly on white (contrast 6.5:1). Dark colours are left alone. */
export function readable(hex: string) {
  let rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  if (rgb.some(Number.isNaN)) return hex;
  const light = () => rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  while (1.05 / (light() + 0.05) < 6.5) rgb = rgb.map((v) => Math.floor(v * 0.93));
  return `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Visible section keys that actually have content, in the user's order. */
export const visible = ({ data, design }: TemplateProps) => {
  const known = [...design.order, ...data.custom.map((c) => c.id).filter((id) => !design.order.includes(id))];
  return known.filter((key) => {
    if (design.hidden.includes(key)) return false;
    if (key === 'summary') return Object.values(data.summary).some((v) => v.trim());
    const custom = data.custom.find((c) => c.id === key);
    if (custom) return custom.items.length > 0;
    return ((data as unknown as Record<string, unknown[]>)[key]?.length ?? 0) > 0;
  });
};

export const contacts = ({ personal: p }: CVData, lang?: Lang) => {
  const colon = tr(': ', '\u00a0: ', lang);
  const labelled = (en: string, fr: string, value?: string) => (value?.trim() ? `${tr(en, fr, lang)}${colon}${value.trim()}` : '');
  return [
    p.email, p.phone, [p.address, p.city, p.country].filter(Boolean).join(', '), p.linkedin, p.github, p.website,
    labelled('Born', 'Date de naissance', p.birthDate && formatBirth(p.birthDate, lang)), labelled('Place of birth', 'Lieu de naissance', p.birthPlace),
    labelled('Nationality', 'Nationalité', p.nationality), labelled('Gender', 'Sexe', p.gender),
    labelled('Marital status', 'Situation familiale', p.marital), labelled('Driving licence', 'Permis de conduire', p.licence),
    ...(p.extra ?? []).map((x) => [x.label.trim(), x.value.trim()].filter(Boolean).join(colon)),
  ].filter((v): v is string => !!v);
};

/** 2001-05-09 becomes 9 May 2001; anything typed another way is kept as written. */
const formatBirth = (value: string, lang?: Lang) => {
  const [, m, d] = value.split('-').map(Number);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || m < 1 || m > 12) return value;
  return `${d} ${formatDate(value.slice(0, 7), lang)}`;
};

const clean = (v: string) => v.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
export function Contacts({ data, row, style, center, lang }: { data: CVData; lang?: Lang; row?: boolean; center?: boolean; style?: Style }) {
  return (
    <View style={{ flexDirection: row ? 'row' : 'column', flexWrap: row ? 'wrap' : 'nowrap', justifyContent: center ? 'center' : 'flex-start', columnGap: 10, rowGap: 2 }}>
      {[...new Set(contacts(data, lang))].map((c) => /^https?:\/\//.test(c)
        ? <Link key={c} src={c} style={{ color: '#111827', textDecoration: 'none', ...style }}>{clean(c)}</Link>
        : <Text key={c} style={style}>{c}</Text>)}
    </View>
  );
}

export const Photo = ({ data, design, size = 70, style }: TemplateProps & { size?: number; style?: Style }) =>
  design.showPhoto && data.personal.photo
    ? <Image src={data.personal.photo} style={{ width: size, height: size, borderRadius: size / 2, objectFit: 'cover', ...style }} />
    : null;

/** Shrinks the name when its longest word would not fit a narrow column. */
export const Name = ({ data, size = 2.4, style }: { data: CVData; size?: number; style?: Style }) => {
  const name = data.personal.fullName || tr('Your Name', 'Votre nom');
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length));
  const fit = size * Math.min(1, Math.max(0.5, 12 / longest));
  return <Text style={{ fontSize: 10 * fit, fontWeight: 700, lineHeight: 1.15, marginBottom: fit * 1.5, ...style }}>{name}</Text>;
};

export const Sheet = ({ data, design, children, style }: { data: CVData; design: Design; children: ReactNode; style?: Style }) => (
  <Page size={design.paper} style={{ fontFamily: design.font, fontSize: design.fontSize, lineHeight: design.lineHeight, color: '#111827', paddingVertical: design.margin, paddingHorizontal: design.margin, ...style, ...(data.footer?.trim() ? { paddingBottom: design.margin + 14 } : null) }}>
    {children}
    {data.signature ? (
      <View wrap={false} style={{ alignSelf: 'flex-end', alignItems: 'center', marginTop: 14, marginRight: style?.paddingHorizontal === 0 ? design.margin : 0 }}>
        <Image src={data.signature} style={{ width: 130, height: 46, objectFit: 'contain' }} />
        <Text style={{ borderTopWidth: 0.6, borderTopColor: '#6b7280', width: 150, textAlign: 'center', paddingTop: 2 }}>{data.personal.fullName}</Text>
      </View>
    ) : null}
    {data.footer?.trim() ? (
      <Text fixed style={{ position: 'absolute', left: style?.paddingHorizontal === 0 ? 212 : 24, right: 24, bottom: 14, textAlign: 'center', fontSize: design.fontSize * 0.85, color: '#374151' }}>{data.footer.trim()}</Text>
    ) : null}
  </Page>
);

function Bullets({ text, color }: { text: string; color: string }) {
  return <>{lines(text).map((l, i) => (
    <View key={i} style={{ flexDirection: 'row' }}>
      <Text style={{ width: 10, color }}>•</Text><Text style={{ flex: 1 }}>{l}</Text>
    </View>
  ))}</>;
}

interface Item { id: string; title: string; sub?: string; date?: string; text?: string; bullets?: string; links?: string[] }

function itemsFor(data: CVData, key: string, lang: Lang): Item[] {
  const l = (en: string, fr: string) => tr(en, fr, lang);
  const join = (...v: string[]) => v.filter(Boolean).join(' · ');
  switch (key) {
    case 'experience': return data.experience.map((e) => ({ id: e.id, title: e.jobTitle || l('Role', 'Poste'), sub: join(e.company, e.location, word(e.employmentType, lang)), date: dateRange(e.start, e.end, e.current, lang), text: e.description, bullets: e.achievements }));
    case 'education': return data.education.map((e) => ({ id: e.id, title: [e.degree, e.field].filter(Boolean).join(', ') || l('Qualification', 'Diplôme'), sub: join(e.institution, e.location, e.grade && l(`Grade: ${e.grade}`, `Mention\u00a0: ${e.grade}`)), date: dateRange(e.start, e.end, false, lang), text: e.description }));
    case 'projects': return data.projects.map((p) => ({ id: p.id, title: p.title || l('Project', 'Projet'), sub: p.technologies, text: p.description, links: [p.url, p.repo].filter(Boolean) }));
    case 'certifications': return data.certifications.map((c) => ({ id: c.id, title: c.name || 'Certification', sub: c.issuer, date: [formatDate(c.issued, lang), c.expires && l(`Expires ${formatDate(c.expires, lang)}`, `Expire\u00a0: ${formatDate(c.expires, lang)}`)].filter(Boolean).join(' · '), links: [c.url].filter(Boolean) }));
    default: return (data.custom.find((c) => c.id === key)?.items ?? []).map((i) => ({ id: i.id, title: i.title, sub: i.subtitle, date: i.date, text: i.description }));
  }
}

/** Entries that fit comfortably on a page move to the next one whole instead of being cut. */
const keepWhole = (i: Item) => {
  const text = `${i.text ?? ''}\n${i.bullets ?? ''}`;
  return text.length + text.split('\n').length * 60 < 1800;
};

function EntryView({ item, look, design }: { item: Item; look: Look; design: Design }) {
  const kind = look.entry ?? 'stack';
  const muted = look.muted ?? design.secondary;
  const accent = look.accent ?? design.primary;
  const date = item.date ? <Text style={{ color: muted, fontSize: design.fontSize * 0.95 }}>{item.date}</Text> : null;
  const body = (
    <View style={{ flex: kind === 'datesLeft' ? 1 : undefined }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', columnGap: 8 }}>
        <Text style={{ fontWeight: 700, flex: 1 }}>{item.title}</Text>
        {kind === 'split' && date}
      </View>
      {item.sub ? <Text style={{ color: kind === 'card' ? accent : muted }}>{item.sub}</Text> : null}
      {(kind === 'stack' || kind === 'timeline' || kind === 'card') && date}
      {item.text ? <Text style={{ marginTop: 2 }}>{item.text}</Text> : null}
      {item.bullets ? <Bullets text={item.bullets} color={accent} /> : null}
      {item.links?.map((l) => <Link key={l} src={/^https?:\/\//.test(l) ? l : `https://${l}`} style={{ color: accent, textDecoration: 'none' }}>{clean(l)}</Link>)}
    </View>
  );
  if (kind === 'datesLeft')
    return <View wrap={!keepWhole(item)} style={{ flexDirection: 'row', marginBottom: 7 }}><View style={{ width: 82 }}>{date}</View>{body}</View>;
  if (kind === 'timeline')
    return (
      <View wrap={!keepWhole(item)} style={{ borderLeftWidth: 1.5, borderLeftColor: accent, paddingLeft: 11, paddingBottom: 8, marginLeft: 3 }}>
        <View style={{ position: 'absolute', left: -4, top: 3, width: 6.5, height: 6.5, borderRadius: 4, backgroundColor: accent }} />
        {body}
      </View>
    );
  if (kind === 'card')
    return <View wrap={!keepWhole(item)} style={{ borderWidth: 1, borderColor: '#e5e7eb', borderTopWidth: 3, borderTopColor: accent, borderRadius: 4, padding: 8, marginBottom: 7 }}>{body}</View>;
  return <View wrap={!keepWhole(item)} style={{ marginBottom: 7 }}>{body}</View>;
}

function SkillsView({ items, look, design }: { items: { id: string; name: string; level?: string; group?: string }[]; look: Look; design: Design }) {
  const style = look.skills ?? 'inline';
  const accent = look.accent ?? design.primary;
  const label = (s: (typeof items)[number]) => (s.level ? `${s.name} (${word(s.level, design.lang)})` : s.name);
  if (style === 'chips')
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
        {items.map((s) => <Text key={s.id} style={{ borderWidth: 0.8, borderColor: accent, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1.5 }}>{label(s)}</Text>)}
      </View>
    );
  if (style === 'meters')
    return <>{items.map((s) => (
      <View key={s.id} style={{ marginBottom: 4 }} wrap={false}>
        <Text>{label(s)}</Text>
        {LEVEL[s.level ?? ''] ? (
          <View style={{ flexDirection: 'row', gap: 2, marginTop: 1 }}>
            {[1, 2, 3, 4].map((n) => <View key={n} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: n <= LEVEL[s.level!] ? accent : '#d9dde5' }} />)}
          </View>
        ) : null}
      </View>
    ))}</>;
  if (style === 'list') return <>{items.map((s) => <Text key={s.id}>{label(s)}</Text>)}</>;
  const groups = [...new Set(items.map((s) => s.group ?? ''))];
  return <>{groups.map((g) => (
    <Text key={g}>{g ? <Text style={{ fontWeight: 700 }}>{g}{tr(': ', '\u00a0: ', design.lang)}</Text> : null}{items.filter((s) => (s.group ?? '') === g).map(label).join(', ')}</Text>
  ))}</>;
}

export function Section({ sectionKey: key, data, design, look }: TemplateProps & { sectionKey: string; look: Look }) {
  const heading = look.heading(sectionTitle(data, key, design.lang), key);
  const box = { marginBottom: design.sectionSpacing, color: look.color };
  const skills = key === 'technical' ? data.technical.map((x) => ({ ...x, group: x.category }))
    : key === 'soft' ? data.soft : key === 'languages' ? data.languages : null;

  // Short sections stay whole, so a heading is never stranded at the foot of a page.
  if (key === 'summary' || skills) {
    // A list too long for one page has to be allowed to break, or content would be lost.
    const small = skills ? skills.length <= 18 : Object.values(data.summary).join('').length <= 900;
    return (
      <View wrap={!small} style={box}>
        <View minPresenceAhead={60}>{heading}</View>
        {skills ? <SkillsView look={look} design={design} items={skills} />
          : Object.values(data.summary).filter((v) => v.trim()).map((v, i) => <Text key={i} style={{ marginBottom: 3 }}>{v}</Text>)}
      </View>
    );
  }

  const items = itemsFor(data, key, design.lang!);
  const [first, ...rest] = items;
  const view = (item: Item) => <EntryView key={item.id} item={item} look={look} design={design} />;
  return (
    <View style={box}>
      {first && keepWhole(first)
        ? <View wrap={false}>{heading}{view(first)}</View>
        : <><View minPresenceAhead={60}>{heading}</View>{first && view(first)}</>}
      {rest.map(view)}
    </View>
  );
}

export const Sections = ({ keys, data, design, look }: TemplateProps & { keys: string[]; look: Look }) => (
  <>{keys.map((k) => <Section key={k} sectionKey={k} data={data} design={design} look={look} />)}</>
);

/** Split visible sections between a main column and a side column. */
export const split = (props: TemplateProps, side: string[]) => {
  const all = visible(props);
  return { main: all.filter((k) => !side.includes(k)), side: all.filter((k) => side.includes(k)) };
};
/** Move the listed sections to the front (used by templates with a fixed emphasis). */
export const lead = (keys: string[], first: string[]) => {
  const head = keys.filter((k) => k === 'summary');
  return [...head, ...first.filter((k) => keys.includes(k)), ...keys.filter((k) => k !== 'summary' && !first.includes(k))];
};
