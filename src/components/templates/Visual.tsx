import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, split, type Look, type TemplateProps } from './parts';

export default function Visual(p: TemplateProps) {
  const { data, design } = p;
  const { main, side } = split(p, ['technical', 'soft', 'languages', 'certifications']);
  const look: Look = { entry: 'timeline', heading: (t) => <Text style={{ fontWeight: 700, color: design.primary, fontSize: design.fontSize * 1.2, marginBottom: 7 }}>{t}</Text> };
  return (
    <Sheet data={data} design={design}>
      <View style={{ alignItems: 'center', flexDirection: 'row', columnGap: 14, borderBottomWidth: 1, borderBottomColor: '#dbe3ea', paddingBottom: 12, marginBottom: 16 }}>
        <Photo {...p} size={68} />
        <View style={{ flex: 1 }}><Name data={data} /><Text style={{ color: design.primary }}>{data.personal.title}</Text></View>
        <View style={{ width: 180 }}><Contacts data={data} lang={design.lang} /></View>
      </View>
      <View style={{ flexDirection: 'row-reverse', columnGap: 22 }}>
        <View style={{ flex: 1 }}><Sections {...p} keys={main} look={look} /></View>
        <View style={{ width: 140 }}><Sections {...p} keys={side} look={{ ...look, entry: 'stack', skills: 'meters' }} /></View>
      </View>
    </Sheet>
  );
}
