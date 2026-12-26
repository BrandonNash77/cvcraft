import { Download, Eye, EyeOff, Palette, ShieldCheck, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import CheckPanel from '../../components/editor/CheckPanel';
import DesignPanel from '../../components/editor/DesignPanel';
import ExportDialog from '../../components/editor/ExportDialog';
import SectionEditor, { useAddSection } from '../../components/editor/SectionEditor';
import { SortableList, SortableRow } from '../../components/editor/Sortable';
import { CUSTOM_PRESETS } from '../../components/editor/sections';
import PdfPreview from '../../components/preview/PdfPreview';
import { getLang, tr } from '../../i18n';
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
        <input className="cv-name" aria-label={tr('CV name', 'Nom du CV')} value={cv.name} maxLength={80} onChange={(e) => renameCV(cv.id, e.target.value)} />
        <span className={`save ${status}`} role="status">{status === 'saving' ? tr('Saving…', 'Enregistrement…') : status === 'error' ? tr('Not saved', 'Non enregistré') : tr('Saved', 'Enregistré')}</span>
        <button className="link" onClick={() => go('check')}>{tr(`${percent}% complete`, `${percent}\u00a0% complet`)}</button>
        {blank && <button className="btn" onClick={() => { replaceData(sampleData(cv.design.lang ?? getLang())); setSampleKey((k) => k + 1); toast(tr('Sample content loaded. Replace it with your own.', 'Exemple chargé. Remplacez-le par vos informations.')); }}>{tr('Try sample data', 'Essayer un exemple')}</button>}
        <button className="btn primary" onClick={() => setExporting(true)}><Download size={16} />{tr('Download PDF', 'Télécharger le PDF')}</button>
      </div>
      <div className="builder-tabs" role="tablist">
        {(['sections', 'edit', 'preview'] as Tab[]).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{{ sections: tr('sections', 'rubriques'), edit: tr('edit', 'modifier'), preview: tr('preview', 'aperçu') }[t]}</button>)}
      </div>

      <aside className="side" aria-label={tr('CV sections', 'Rubriques du CV')}>
        {item('personal', tr('Personal Information', 'Informations personnelles'), User)}
        <SortableList ids={keys} onReorder={(order) => updateDesign({ order })}>
          {keys.map((key) => {
            const hidden = cv.design.hidden.includes(key);
            const title = sectionTitle(cv.data, key);
            return (
              <SortableRow key={key} id={key} label={title}>
                <button className={`side-link ${section === key ? 'on' : ''} ${hidden ? 'off' : ''}`} onClick={() => go(key)}>{title}</button>
                <button className="icon-btn ghost" aria-label={hidden ? tr(`Show ${title}`, `Afficher ${title}`) : tr(`Hide ${title}`, `Masquer ${title}`)} onClick={() => updateDesign({ hidden: hidden ? cv.design.hidden.filter((h) => h !== key) : [...cv.design.hidden, key] })}>{hidden ? <EyeOff size={14} /> : <Eye size={14} />}</button>
              </SortableRow>
            );
          })}
        </SortableList>
        <select className="add-section" aria-label={tr('Add a section', 'Ajouter une rubrique')} value="" onChange={(e) => go(addSection(cv, e.target.value))}>
          <option value="" disabled>{tr('+ Add section', '+ Ajouter une rubrique')}</option>
          {CUSTOM_PRESETS.filter(([en, fr]) => !cv.data.custom.some((c) => c.title === en || c.title === fr)).map(([en, fr]) => <option key={en} value={tr(en, fr, cv.design.lang ?? getLang())}>{tr(en, fr)}</option>)}
          <option value={tr('Custom Section', 'Rubrique personnalisée', cv.design.lang ?? getLang())}>{tr('Custom Section', 'Rubrique personnalisée')}</option>
        </select>
        <hr />
        {item('design', tr('Design', 'Mise en forme'), Palette)}
        {item('check', tr('Check my CV', 'Vérifier mon CV'), ShieldCheck)}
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
