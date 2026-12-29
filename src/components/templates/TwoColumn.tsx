import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, split, type Look, type TemplateProps } from './parts';

export default function TwoColumn(p: TemplateProps) {
  const { data, design } = p;
  const { main, side } = split(p, ['technical', 'soft', 'languages', 'certifications']);
  const look: Look = { heading: (t) => <Text style={{ fontWeight: 700, color: design.primary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{t}</Text> };
  const m = design.margin;
  return (
    <Sheet data={data} design={design} style={{ paddingHorizontal: 0 }}>
      <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 190, backgroundColor: '#eef4f4' }} />
      <View style={{ flexDirection: 'row' }}>
        <View style={{ width: 190, paddingHorizontal: m * 0.55 }}>
          <Photo {...p} size={90} style={{ marginBottom: 12 }} />
          <View style={{ marginBottom: design.sectionSpacing + 4 }}><Contacts data={data} lang={design.lang} /></View>
          <Sections {...p} keys={side} look={{ ...look, skills: 'list' }} />
        </View>
        <View style={{ flex: 1, paddingLeft: 20, paddingRight: m }}>
          <Name data={data} style={{ color: design.primary }} />
          <Text style={{ fontSize: design.fontSize * 1.2, color: design.secondary, marginBottom: 16 }}>{data.personal.title}</Text>
          <Sections {...p} keys={main} look={look} />
        </View>
      </View>
    </Sheet>
  );
}
