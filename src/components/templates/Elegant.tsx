import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Elegant(p: TemplateProps) {
  const { data, design } = p;
  const rule = <View style={{ borderTopWidth: 0.6, borderBottomWidth: 0.6, borderColor: design.primary, height: 3, marginVertical: 8, alignSelf: 'stretch' }} />;
  const look: Look = { heading: (t) => <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 8, marginBottom: 7 }}><Text style={{ color: design.primary, fontSize: design.fontSize * 1.3 }}>{t}</Text><View style={{ flex: 1, height: 0.6, backgroundColor: design.primary, opacity: 0.4 }} /></View> };
  return (
    <Sheet data={data} design={design} style={{ paddingHorizontal: design.margin + 8 }}>
      <View style={{ alignItems: 'center', marginBottom: 8 }}>
        <Photo {...p} size={74} style={{ marginBottom: 8 }} />
        <Name data={data} style={{ fontWeight: 400, color: design.primary }} />
        <Text style={{ color: design.secondary, letterSpacing: 1.5 }}>{data.personal.title}</Text>
        {rule}
        <Contacts data={data} lang={design.lang} row center />
      </View>
      <Sections {...p} keys={visible(p)} look={look} />
    </Sheet>
  );
}
