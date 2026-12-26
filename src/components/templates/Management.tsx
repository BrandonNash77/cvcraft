import { Text, View } from '@react-pdf/renderer';
import { SECTION_TITLES } from '../../utils/cv';
import { Contacts, Name, Sections, Sheet, visible, type Look, type TemplateProps } from './parts';

export default function Management(p: TemplateProps) {
  const { data, design } = p;
  const short: Record<string, string> = { summary: 'Profile', experience: 'Experience', education: 'Education', technical: 'Skills', soft: 'Strengths', projects: 'Projects', certifications: 'Certificates', languages: 'Languages' };
  // The title hangs in the left margin, so it always travels with the first entry.
  const look: Look = { heading: (title) => {
    const custom = data.custom.find((c) => c.title === title);
    const key = Object.keys(SECTION_TITLES).find((k) => SECTION_TITLES[k] === title);
    return <View style={{ height: 0 }}><Text style={{ position: 'absolute', top: 0, left: -104, width: 96, fontWeight: 700, color: design.primary }}>{custom || !key ? title : short[key]}</Text></View>;
  } };
  return (
    <Sheet design={design}>
      <View style={{ borderBottomWidth: 4, borderBottomColor: design.primary, paddingBottom: 10, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', columnGap: 16 }}>
        <View style={{ flex: 1 }}><Name data={data} /><Text style={{ color: design.primary, fontSize: design.fontSize * 1.2 }}>{data.personal.title}</Text></View>
        <View style={{ width: 170 }}><Contacts data={data} style={{ textAlign: 'right' }} /></View>
      </View>
      <View style={{ paddingLeft: 104 }}>
        <Sections {...p} keys={visible(p)} look={look} />
      </View>
    </Sheet>
  );
}
