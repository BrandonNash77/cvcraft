import { Text, View } from '@react-pdf/renderer';
import { tr } from '../../i18n';
import { Contacts, Name, Photo, Sections, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Management(p: TemplateProps) {
  const { data, design } = p;
  const short: Record<string, [string, string]> = { summary: ['Profile', 'Profil'], experience: ['Experience', 'Expérience'], education: ['Education', 'Formation'], technical: ['Skills', 'Compétences'], soft: ['Strengths', 'Atouts'], projects: ['Projects', 'Projets'], certifications: ['Certificates', 'Certificats'], languages: ['Languages', 'Langues'] };
  // The title hangs in the left margin, so it always travels with the first entry.
  const look: Look = { heading: (title, key) => (
    <View style={{ height: 0 }}><Text style={{ position: 'absolute', top: 0, left: -104, width: 96, fontWeight: 700, color: design.primary }}>{short[key] ? tr(...short[key], design.lang) : title}</Text></View>
  ) };
  return (
    <Sheet data={data} design={design}>
      <View style={{ borderBottomWidth: 4, borderBottomColor: design.primary, paddingBottom: 10, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', columnGap: 16 }}>
        <Photo {...p} size={66} />
        <View style={{ flex: 1 }}><Name data={data} /><Text style={{ color: design.primary, fontSize: design.fontSize * 1.2 }}>{data.personal.title}</Text></View>
        <View style={{ width: 170 }}><Contacts data={data} lang={design.lang} style={{ textAlign: 'right' }} /></View>
      </View>
      <View style={{ paddingLeft: 104 }}>
        <Sections {...p} keys={visible(p)} look={look} />
      </View>
    </Sheet>
  );
}
