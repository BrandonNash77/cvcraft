import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Corporate(p: TemplateProps) {
  const { data, design } = p;
  const look: Look = { entry: 'split', heading: (t) => <Text style={{ fontWeight: 700, color: design.primary, textTransform: 'uppercase', borderBottomWidth: 1.2, borderBottomColor: design.primary, paddingBottom: 2, marginBottom: 6 }}>{t}</Text> };
  return (
    <Sheet data={data} design={design}>
      <View style={{ flexDirection: 'row', columnGap: 16, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Name data={data} style={{ color: design.primary }} />
          <Text style={{ fontSize: design.fontSize * 1.25, marginBottom: 4 }}>{data.personal.title}</Text>
          <Contacts data={data} lang={design.lang} row style={{ color: design.secondary }} />
        </View>
        <Photo {...p} size={72} />
      </View>
      <Sections {...p} keys={visible(p)} look={look} />
    </Sheet>
  );
}
