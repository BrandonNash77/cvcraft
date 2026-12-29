import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, lead, visible, type Look, type TemplateProps } from './parts';

export default function Graduate(p: TemplateProps) {
  const { data, design } = p;
  const look: Look = { entry: 'split', heading: (t) => <Text style={{ fontWeight: 700, color: design.primary, backgroundColor: '#ecf6f8', paddingHorizontal: 7, paddingVertical: 2, marginBottom: 7 }}>{t.toUpperCase()}</Text> };
  return (
    <Sheet data={data} design={design}>
      <View style={{ flexDirection: 'row-reverse', columnGap: 14, marginBottom: 14 }}>
        <Photo {...p} size={72} />
        <View style={{ flex: 1 }}><Name data={data} style={{ color: design.primary }} /><Text style={{ marginBottom: 4 }}>{data.personal.title}</Text><Contacts data={data} lang={design.lang} row style={{ color: design.secondary }} /></View>
      </View>
      <Sections {...p} keys={lead(visible(p), ['education', 'projects', 'technical'])} look={look} />
    </Sheet>
  );
}
