import { RotateCcw } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';
import type { CVDocument, Design, FontName } from '../../types/cv';
import { tr } from '../../i18n';
import { TEMPLATES, categoryLabel, getTemplate } from '../templates/meta';

const PRESETS: [string, string, string, string][] = [['Navy', 'Marine', '#1e3a5f', '#64748b'], ['Forest', 'Forêt', '#14532d', '#57675e'], ['Burgundy', 'Bordeaux', '#7f1d1d', '#6b5b5b'], ['Indigo', 'Indigo', '#4338ca', '#6b7280'], ['Teal', 'Sarcelle', '#0f766e', '#475569'], ['Charcoal', 'Anthracite', '#111827', '#6b7280']];
const SLIDERS: [keyof Design, string, string, number, number, number][] = [
  ['fontSize', 'Font size (pt)', 'Taille de police (pt)', 8.5, 12.5, 0.5], ['sectionSpacing', 'Section spacing', 'Espacement des rubriques', 4, 24, 1],
  ['margin', 'Page margins', 'Marges de page', 24, 64, 2], ['lineHeight', 'Line spacing', 'Interligne', 1.2, 1.8, 0.05],
];

export default function DesignPanel({ cv }: { cv: CVDocument }) {
  const { updateDesign, applyTemplate, resetDesign } = useStore();
  const d = cv.design;
  return (
    <div className="stack">
      <h2>{tr('Design', 'Mise en forme')}</h2>
      <label className="field">{tr('Template', 'Modèle')}<select value={d.templateId} onChange={(e) => applyTemplate(e.target.value)}>
        {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name} ({categoryLabel(t.category)}{t.ats ? ', ATS' : ''})</option>)}
      </select></label>
      <div className="chips" role="group" aria-label={tr('Colour combinations', 'Combinaisons de couleurs')}>
        {PRESETS.map(([name, nameFr, primary, secondary]) => (
          <button key={name} className={d.primary === primary ? 'chip on' : 'chip'} onClick={() => updateDesign({ primary, secondary })}><i style={{ background: primary }} />{tr(name, nameFr)}</button>
        ))}
      </div>
      <div className="fields">
        <label className="field">{tr('Primary colour', 'Couleur principale')}<input type="color" value={d.primary} onChange={(e) => updateDesign({ primary: e.target.value })} /></label>
        <label className="field">{tr('Secondary colour', 'Couleur secondaire')}<input type="color" value={d.secondary} onChange={(e) => updateDesign({ secondary: e.target.value })} /></label>
        <label className="field">{tr('Font family', 'Police')}<select value={d.font} onChange={(e) => updateDesign({ font: e.target.value as FontName })}>
          {['Inter', 'Lora', 'Merriweather', 'Source Sans'].map((f) => <option key={f}>{f}</option>)}
        </select></label>
        <label className="field">{tr('Paper size', 'Format du papier')}<select value={d.paper} onChange={(e) => updateDesign({ paper: e.target.value as Design['paper'] })}><option value="A4">A4</option><option value="LETTER">{tr('US Letter', 'Lettre US')}</option></select></label>
        <label className="field">{tr('CV language', 'Langue du CV')}<select value={d.lang ?? ''} onChange={(e) => updateDesign({ lang: (e.target.value || undefined) as Design['lang'] })}>
          <option value="">{tr('Same as site', 'Comme le site')}</option><option value="en">English</option><option value="fr">Français</option>
        </select></label>
      </div>
      {SLIDERS.map(([key, label, labelFr, min, max, step]) => (
        <label key={key} className="field">{tr(label, labelFr)}{tr(': ', '\u00a0: ')}{Number(d[key]).toLocaleString(tr('en-US', 'fr-FR'), { minimumFractionDigits: step < 0.1 ? 2 : step < 1 ? 1 : 0, maximumFractionDigits: step < 0.1 ? 2 : step < 1 ? 1 : 0 })}
          <input type="range" min={min} max={max} step={step} value={Number(d[key])} onChange={(e) => updateDesign({ [key]: Number(e.target.value) })} />
        </label>
      ))}
      <label className="check"><input type="checkbox" checked={d.showPhoto} disabled={!getTemplate(d.templateId).photo} onChange={(e) => updateDesign({ showPhoto: e.target.checked })} />
        {getTemplate(d.templateId).photo ? tr('Show profile photo', 'Afficher la photo') : tr('This template has no photo', 'Ce modèle n’a pas de photo')}</label>
      <button className="btn" onClick={() => { resetDesign(); toast(tr('Design reset', 'Mise en forme réinitialisée')); }}><RotateCcw size={16} />{tr('Reset design', 'Réinitialiser')}</button>
      <p className="muted">{tr('Show, hide and reorder sections in the section list.', 'Affichez, masquez et réorganisez les rubriques dans la liste des rubriques.')}</p>
    </div>
  );
}
