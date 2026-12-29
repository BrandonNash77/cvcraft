import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Executive(p: TemplateProps) {
  const { data, design } = p;
  const look: Look = { entry: 'split', heading: (t) => <View style={{ alignItems: 'center', marginBottom: 7 }}><Text style={{ letterSpacing: 2.5, textTransform: 'uppercase', color: design.secondary, fontWeight: 700 }}>{t}</Text><View style={{ width: 32, height: 1, backgroundColor: design.secondary, marginTop: 2 }} /></View> };
  return (
    <Sheet data={data} design={design}>
      <View style={{ alignItems: 'center', borderTopWidth: 3, borderBottomWidth: 0.8, borderColor: design.primary, paddingVertical: 10, marginBottom: 16 }}>
        <Photo {...p} size={68} style={{ marginBottom: 8 }} />
        <Name data={data} size={2.6} style={{ color: design.primary, letterSpacing: 1 }} />
        <Text style={{ color: design.secondary, marginBottom: 5 }}>{data.personal.title}</Text>
        <Contacts data={data} lang={design.lang} row center />
      </View>
      <Sections {...p} keys={visible(p)} look={look} />
    </Sheet>
  );
}
