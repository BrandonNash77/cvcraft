import { RotateCcw } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';
import type { CVDocument, Design, FontName } from '../../types/cv';
import { TEMPLATES, getTemplate } from '../templates/meta';

const PRESETS = [['Navy', '#1e3a5f', '#64748b'], ['Forest', '#14532d', '#57675e'], ['Burgundy', '#7f1d1d', '#6b5b5b'], ['Indigo', '#4338ca', '#6b7280'], ['Teal', '#0f766e', '#475569'], ['Charcoal', '#111827', '#6b7280']];
const SLIDERS: [keyof Design, string, number, number, number][] = [
  ['fontSize', 'Font size (pt)', 8.5, 12.5, 0.5], ['sectionSpacing', 'Section spacing', 4, 24, 1],
  ['margin', 'Page margins', 24, 64, 2], ['lineHeight', 'Line spacing', 1.2, 1.8, 0.05],
];

export default function DesignPanel({ cv }: { cv: CVDocument }) {
  const { updateDesign, applyTemplate, resetDesign } = useStore();
  const d = cv.design;
  return (
    <div className="stack">
      <h2>Design</h2>
      <label className="field">Template<select value={d.templateId} onChange={(e) => applyTemplate(e.target.value)}>
        {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.category}{t.ats ? ', ATS' : ''})</option>)}
      </select></label>
      <div className="chips" role="group" aria-label="Colour combinations">
        {PRESETS.map(([name, primary, secondary]) => (
          <button key={name} className={d.primary === primary ? 'chip on' : 'chip'} onClick={() => updateDesign({ primary, secondary })}><i style={{ background: primary }} />{name}</button>
        ))}
      </div>
      <div className="fields">
        <label className="field">Primary colour<input type="color" value={d.primary} onChange={(e) => updateDesign({ primary: e.target.value })} /></label>
        <label className="field">Secondary colour<input type="color" value={d.secondary} onChange={(e) => updateDesign({ secondary: e.target.value })} /></label>
        <label className="field">Font family<select value={d.font} onChange={(e) => updateDesign({ font: e.target.value as FontName })}>
          {['Inter', 'Lora', 'Merriweather', 'Source Sans'].map((f) => <option key={f}>{f}</option>)}
        </select></label>
        <label className="field">Paper size<select value={d.paper} onChange={(e) => updateDesign({ paper: e.target.value as Design['paper'] })}><option value="A4">A4</option><option value="LETTER">US Letter</option></select></label>
      </div>
      {SLIDERS.map(([key, label, min, max, step]) => (
        <label key={key} className="field">{label}: {String(Number(d[key]).toFixed(step < 0.1 ? 2 : step < 1 ? 1 : 0))}
          <input type="range" min={min} max={max} step={step} value={Number(d[key])} onChange={(e) => updateDesign({ [key]: Number(e.target.value) })} />
        </label>
      ))}
      <label className="check"><input type="checkbox" checked={d.showPhoto} disabled={!getTemplate(d.templateId).photo} onChange={(e) => updateDesign({ showPhoto: e.target.checked })} />
        {getTemplate(d.templateId).photo ? 'Show profile photo' : 'This template has no photo'}</label>
      <button className="btn" onClick={() => { resetDesign(); toast('Design reset'); }}><RotateCcw size={16} />Reset design</button>
      <p className="muted">Show, hide and reorder sections in the section list.</p>
    </div>
  );
}
