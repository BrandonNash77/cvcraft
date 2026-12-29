import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Minimal(p: TemplateProps) {
  const { data, design } = p;
  const look: Look = { heading: (t) => <Text style={{ color: design.secondary, fontSize: design.fontSize * 0.85, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 7 }}>{t}</Text> };
  return (
    <Sheet data={data} design={design} style={{ paddingHorizontal: design.margin + 14 }}>
      <View style={{ marginBottom: 26 }}>
        <Photo {...p} size={70} style={{ marginBottom: 12 }} />
        <Name data={data} size={3} style={{ fontWeight: 400, color: design.primary }} />
        <Text style={{ color: design.secondary, marginBottom: 8 }}>{data.personal.title}</Text>
        <Contacts data={data} lang={design.lang} row />
      </View>
      <Sections {...p} keys={visible(p)} look={look} />
    </Sheet>
  );
}
