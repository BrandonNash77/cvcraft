import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Contemporary(p: TemplateProps) {
  const { data, design } = p;
  const look: Look = { entry: 'split', skills: 'chips', heading: (t) => <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 7, marginBottom: 6 }}><View style={{ width: 4, height: 14, borderRadius: 2, backgroundColor: design.primary }} /><Text style={{ fontWeight: 700, fontSize: design.fontSize * 1.2 }}>{t}</Text></View> };
  return (
    <Sheet data={data} design={design}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', columnGap: 16, backgroundColor: '#f3f4f8', borderRadius: 10, padding: 16, marginBottom: 18 }}>
        <View style={{ flex: 1 }}><Name data={data} /><Text style={{ color: design.primary, fontWeight: 700, marginBottom: 6 }}>{data.personal.title}</Text><Contacts data={data} lang={design.lang} row style={{ color: design.secondary }} /></View>
        <Photo {...p} size={76} style={{ borderRadius: 10 }} />
      </View>
      <Sections {...p} keys={visible(p)} look={look} />
    </Sheet>
  );
}
