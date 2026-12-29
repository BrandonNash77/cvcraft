import { Text, View } from '@react-pdf/renderer';
import { Contacts, Name, Photo, Section, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Colorful(p: TemplateProps) {
  const { data, design } = p;
  const keys = visible(p);
  const pill = (color: string): Look => ({ skills: 'chips', accent: color, entry: 'split', heading: (t) => <Text style={{ alignSelf: 'flex-start', backgroundColor: color, color: '#ffffff', fontWeight: 700, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 2, marginBottom: 7 }}>{t}</Text> });
  const m = design.margin;
  return (
    <Sheet data={data} design={design}>
      <View fixed style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 9, flexDirection: 'row' }}><View style={{ flex: 2, backgroundColor: design.primary }} /><View style={{ flex: 1, backgroundColor: design.secondary }} /></View>
      <View style={{ flexDirection: 'row', columnGap: 16, alignItems: 'center', marginBottom: 18, marginTop: m > 30 ? 0 : 12 }}>
        <Photo {...p} size={80} style={{ borderWidth: 3, borderColor: design.secondary }} />
        <View style={{ flex: 1 }}><Name data={data} style={{ color: design.primary }} /><Text style={{ color: design.secondary, fontWeight: 700, marginBottom: 4 }}>{data.personal.title}</Text><Contacts data={data} lang={design.lang} row /></View>
      </View>
      {keys.map((k, i) => <Section key={k} {...p} sectionKey={k} look={pill(i % 2 ? design.secondary : design.primary)} />)}
    </Sheet>
  );
}
