import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Sections, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Corporate(p: TemplateProps) {
  const { data, design } = p;
  const look: Look = { entry: 'split', heading: (t) => <Text style={{ fontWeight: 700, color: design.primary, textTransform: 'uppercase', borderBottomWidth: 1.2, borderBottomColor: design.primary, paddingBottom: 2, marginBottom: 6 }}>{t}</Text> };
  return (
    <Sheet design={design}>
      <View style={{ marginBottom: 14 }}>
        <Name data={data} style={{ color: design.primary }} />
        <Text style={{ fontSize: design.fontSize * 1.25, marginBottom: 4 }}>{data.personal.title}</Text>
        <Contacts data={data} row style={{ color: design.secondary }} />
      </View>
      <Sections {...p} keys={visible(p)} look={look} />
    </Sheet>
  );
}
