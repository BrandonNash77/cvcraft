import { Download, Eye, EyeOff, Palette, ShieldCheck, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import CheckPanel from '../../components/editor/CheckPanel';
import DesignPanel from '../../components/editor/DesignPanel';
import ExportDialog from '../../components/editor/ExportDialog';
import SectionEditor, { useAddSection } from '../../components/editor/SectionEditor';
import { SortableList, SortableRow } from '../../components/editor/Sortable';
import { CUSTOM_PRESETS } from '../../components/editor/sections';
import PdfPreview from '../../components/preview/PdfPreview';
import { useSaveStatus } from '../../services/storage';
import { useCurrentCV, useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';
import { sampleData, sectionTitle } from '../../utils/cv';
import { completeness } from '../../utils/quality';

type Tab = 'sections' | 'edit' | 'preview';

export default function Builder() {
  const cv = useCurrentCV();
  const { createCV, openCV, renameCV, updateDesign, replaceData } = useStore();
  const status = useSaveStatus((s) => s.status);
  const [section, setSection] = useState('personal');
  const [tab, setTab] = useState<Tab>('edit');
  const [exporting, setExporting] = useState(false);
  const [sampleKey, setSampleKey] = useState(0);
  const addSection = useAddSection();

  useEffect(() => {
    const s = useStore.getState();
    if (!s.cvs.some((c) => c.id === s.currentId)) { if (s.cvs[0]) openCV(s.cvs[0].id); else createCV(); }
  }, [createCV, openCV]);

  if (!cv) return <div className="center"><span className="spinner" /></div>;

  const keys = [...cv.design.order, ...cv.data.custom.map((c) => c.id).filter((id) => !cv.design.order.includes(id))];
  const go = (key: string) => { setSection(key); setTab('edit'); };
  const { percent } = completeness(cv);
  const blank = !cv.data.personal.fullName && !cv.data.experience.length && !cv.data.education.length;
  const item = (key: string, label: string, Icon: typeof User) => (
    <button className={section === key ? 'side-link on' : 'side-link'} onClick={() => go(key)}><Icon size={15} />{label}</button>
  );

  return (
    <div className="builder" data-tab={tab}>
      <div className="builder-bar">
        <input className="cv-name" aria-label="CV name" value={cv.name} maxLength={80} onChange={(e) => renameCV(cv.id, e.target.value)} />
        <span className={`save ${status}`} role="status">{status === 'saving' ? 'Saving…' : status === 'error' ? 'Not saved' : 'Saved'}</span>
        <button className="link" onClick={() => go('check')}>{percent}% complete</button>
        {blank && <button className="btn" onClick={() => { replaceData(sampleData()); setSampleKey((k) => k + 1); toast('Sample content loaded. Replace it with your own.'); }}>Try sample data</button>}
        <button className="btn primary" onClick={() => setExporting(true)}><Download size={16} />Download PDF</button>
      </div>
      <div className="builder-tabs" role="tablist">
        {(['sections', 'edit', 'preview'] as Tab[]).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      <aside className="side" aria-label="CV sections">
        {item('personal', 'Personal Information', User)}
        <SortableList ids={keys} onReorder={(order) => updateDesign({ order })}>
          {keys.map((key) => {
            const hidden = cv.design.hidden.includes(key);
            const title = sectionTitle(cv.data, key);
            return (
              <SortableRow key={key} id={key} label={title}>
                <button className={`side-link ${section === key ? 'on' : ''} ${hidden ? 'off' : ''}`} onClick={() => go(key)}>{title}</button>
                <button className="icon-btn ghost" aria-label={`${hidden ? 'Show' : 'Hide'} ${title}`} onClick={() => updateDesign({ hidden: hidden ? cv.design.hidden.filter((h) => h !== key) : [...cv.design.hidden, key] })}>{hidden ? <EyeOff size={14} /> : <Eye size={14} />}</button>
              </SortableRow>
            );
          })}
        </SortableList>
        <select className="add-section" aria-label="Add a section" value="" onChange={(e) => go(addSection(cv, e.target.value))}>
          <option value="" disabled>+ Add section</option>
          {CUSTOM_PRESETS.filter((p) => !cv.data.custom.some((c) => c.title === p)).map((p) => <option key={p}>{p}</option>)}
          <option>Custom Section</option>
        </select>
        <hr />
        {item('design', 'Design', Palette)}
        {item('check', 'Check my CV', ShieldCheck)}
      </aside>

      <section className="editor" key={`${cv.id}-${section}-${sampleKey}`}>
        {section === 'design' ? <DesignPanel cv={cv} />
          : section === 'check' ? <CheckPanel cv={cv} goTo={go} />
          : <SectionEditor cv={cv} section={section} onRemoved={() => setSection('personal')} />}
      </section>

      <div className="preview-col"><PdfPreview cv={cv} /></div>
      {exporting && <ExportDialog cv={cv} onClose={() => setExporting(false)} onPaper={(paper) => updateDesign({ paper })} />}
    </div>
  );
}
