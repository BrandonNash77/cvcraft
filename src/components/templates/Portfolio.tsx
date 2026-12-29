import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Section, Sheet, lead, visible, type Look, type TemplateProps } from './parts';

export default function Portfolio(p: TemplateProps) {
  const { data, design } = p;
  const keys = lead(visible(p), ['projects']);
  const look: Look = { skills: 'chips', heading: (t) => <Text style={{ fontWeight: 700, fontSize: design.fontSize * 1.35, borderBottomWidth: 3, borderBottomColor: design.primary, alignSelf: 'flex-start', marginBottom: 8 }}>{t}</Text> };
  return (
    <Sheet data={data} design={design}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', columnGap: 14, marginBottom: 18 }}>
        <Photo {...p} size={84} style={{ borderRadius: 4 }} />
        <View style={{ flex: 1 }}><Name data={data} size={3.2} /><Text style={{ color: design.primary, fontSize: design.fontSize * 1.4 }}>{data.personal.title}</Text></View>
      </View>
      <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#e7e5e4', paddingVertical: 6, marginBottom: 16 }}><Contacts data={data} lang={design.lang} row /></View>
      {keys.map((k) => <Section key={k} {...p} sectionKey={k} look={k === 'projects' ? { ...look, entry: 'card' } : look} />)}
    </Sheet>
  );
}
