import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Sections, Sheet, lead, visible, type Look, type TemplateProps } from './parts';

export default function Academic(p: TemplateProps) {
  const { data, design } = p;
  const look: Look = { entry: 'stack', muted: '#4b5563', heading: (t) => <Text style={{ fontWeight: 700, borderBottomWidth: 0.6, borderBottomColor: '#1f2937', marginBottom: 5 }}>{t}</Text> };
  return (
    <Sheet design={design}>
      <Text style={{ textAlign: 'center', letterSpacing: 2, color: design.secondary }}>CURRICULUM VITAE</Text>
      <Name data={data} size={2} style={{ textAlign: 'center', color: design.primary }} />
      <Text style={{ textAlign: 'center', marginBottom: 4 }}>{data.personal.title}</Text>
      <View style={{ marginBottom: 14 }}><Contacts data={data} row center /></View>
      <Sections {...p} keys={lead(visible(p), ['education'])} look={look} />
    </Sheet>
  );
}
