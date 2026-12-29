import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, split, type Look, type TemplateProps } from './parts';

export default function Business(p: TemplateProps) {
  const { data, design } = p;
  const { main, side } = split(p, ['technical', 'soft', 'languages', 'certifications']);
  const look: Look = { heading: (t) => <Text style={{ fontWeight: 700, color: design.primary, fontSize: design.fontSize * 1.15, marginBottom: 5 }}>{t}</Text> };
  const m = design.margin;
  return (
    <Sheet data={data} design={design}>
      <View style={{ backgroundColor: design.primary, color: '#ffffff', marginTop: -m, marginHorizontal: -m, paddingHorizontal: m, paddingVertical: 24, marginBottom: 18, flexDirection: 'row', alignItems: 'center', columnGap: 16 }}>
        <Photo {...p} size={72} />
        <View style={{ flex: 1 }}><Name data={data} /><Text style={{ marginBottom: 5 }}>{data.personal.title}</Text><Contacts data={data} lang={design.lang} row style={{ color: '#ffffff' }} /></View>
      </View>
      <View style={{ flexDirection: 'row', columnGap: 22 }}>
        <View style={{ flex: 1 }}><Sections {...p} keys={main} look={look} /></View>
        <View style={{ width: 150, borderLeftWidth: 1, borderLeftColor: '#e2e8f0', paddingLeft: 14 }}><Sections {...p} keys={side} look={{ ...look, skills: 'list' }} /></View>
      </View>
    </Sheet>
  );
}
