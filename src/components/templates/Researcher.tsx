import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Sections, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Researcher(p: TemplateProps) {
  const { data, design } = p;
  const look: Look = { entry: 'datesLeft', heading: (t) => <Text style={{ fontWeight: 700, color: design.primary, fontSize: design.fontSize * 1.15, marginBottom: 6 }}>{t}</Text> };
  return (
    <Sheet design={design}>
      <View style={{ borderLeftWidth: 5, borderLeftColor: design.primary, paddingLeft: 12, marginBottom: 18 }}>
        <Name data={data} />
        <Text style={{ color: design.secondary, marginBottom: 4 }}>{data.personal.title}</Text>
        <Contacts data={data} row />
      </View>
      <Sections {...p} keys={visible(p)} look={look} />
    </Sheet>
  );
}
