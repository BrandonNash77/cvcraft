import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Sections, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Researcher(p: TemplateProps) {
  const { data, design } = p;
  const look: Look = { entry: 'datesLeft', heading: (t) => <Text style={{ fontWeight: 700, color: design.primary, fontSize: design.fontSize * 1.15, marginBottom: 6 }}>{t}</Text> };
  return (
    <Sheet data={data} design={design}>
      <View style={{ flexDirection: 'row', columnGap: 14, borderLeftWidth: 5, borderLeftColor: design.primary, paddingLeft: 12, marginBottom: 18 }}>
        <View style={{ flex: 1 }}>
          <Name data={data} />
          <Text style={{ color: design.secondary, marginBottom: 4 }}>{data.personal.title}</Text>
          <Contacts data={data} lang={design.lang} row />
        </View>
        <Photo {...p} size={66} />
      </View>
      <Sections {...p} keys={visible(p)} look={look} />
    </Sheet>
  );
}
