import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, split, type Look, type TemplateProps } from './parts';

export default function Designer(p: TemplateProps) {
  const { data, design } = p;
  const { main, side } = split(p, ['technical', 'soft', 'languages']);
  const look: Look = { entry: 'stack', heading: (t) => <Text style={{ fontWeight: 700, fontSize: design.fontSize * 1.5, color: design.primary, marginBottom: 6 }}>{t}.</Text> };
  const sideLook: Look = { skills: 'meters', accent: '#ffffff', color: '#ffffff', heading: (t) => <Text style={{ fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 6 }}>{t}</Text> };
  const m = design.margin;
  return (
    <Sheet data={data} design={design} style={{ paddingHorizontal: 0 }}>
      <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 200, backgroundColor: design.primary }} />
      <View style={{ flexDirection: 'row' }}>
        <View style={{ width: 200, paddingHorizontal: m * 0.6, color: '#ffffff' }}>
          <Photo {...p} size={110} style={{ marginBottom: 14, borderRadius: 14 }} />
          <Name data={data} size={2.8} />
          <Text style={{ marginBottom: 12 }}>{data.personal.title}</Text>
          <View style={{ marginBottom: 18 }}><Contacts data={data} lang={design.lang} style={{ color: '#ffffff' }} /></View>
          <Sections {...p} keys={side} look={sideLook} />
        </View>
        <View style={{ flex: 1, paddingLeft: 24, paddingRight: m }}><Sections {...p} keys={main} look={look} /></View>
      </View>
    </Sheet>
  );
}
