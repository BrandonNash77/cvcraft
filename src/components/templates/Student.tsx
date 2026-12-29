import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Section, Sections, Sheet, split, type Look, type TemplateProps } from './parts';

export default function Student(p: TemplateProps) {
  const { data, design } = p;
  const { main, side } = split(p, ['technical', 'soft', 'languages']);
  const look: Look = { skills: 'chips', heading: (t) => <Text style={{ fontWeight: 700, color: design.primary, fontSize: design.fontSize * 1.2, marginBottom: 6 }}>{t}</Text> };
  return (
    <Sheet data={data} design={design}>
      <View style={{ borderWidth: 1.5, borderColor: design.primary, borderRadius: 14, padding: 14, alignItems: 'center', marginBottom: 16 }}>
        <Photo {...p} size={64} style={{ marginBottom: 6 }} />
        <Name data={data} size={2.2} />
        <Text style={{ color: design.primary, marginBottom: 4 }}>{data.personal.title}</Text>
        <Contacts data={data} lang={design.lang} row center />
      </View>
      <Sections {...p} keys={main} look={look} />
      {/* The columns move to the next page as one block. Very long lists are stacked, so they can break. */}
      {data.technical.length + data.soft.length + data.languages.length <= 30 ? (
        <View wrap={false} style={{ flexDirection: 'row', columnGap: 18 }}>
          {[0, 1].map((col) => <View key={col} style={{ flex: 1 }}>{side.filter((_, i) => i % 2 === col).map((k) => <Section key={k} {...p} sectionKey={k} look={look} />)}</View>)}
        </View>
      ) : <Sections {...p} keys={side} look={look} />}
    </Sheet>
  );
}
