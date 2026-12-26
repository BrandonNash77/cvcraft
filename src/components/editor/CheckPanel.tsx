import { CheckCircle2, CircleAlert } from 'lucide-react';
import { useState } from 'react';
import { tr } from '../../i18n';
import type { CVDocument } from '../../types/cv';
import { atsChecklist, completeness } from '../../utils/quality';
import { getTemplate } from '../templates/meta';

export default function CheckPanel({ cv, goTo }: { cv: CVDocument; goTo: (section: string) => void }) {
  const [job, setJob] = useState('');
  const { percent, missing } = completeness(cv);
  const { checks, missingKeywords } = atsChecklist(cv, getTemplate(cv.design.templateId).ats, job);
  return (
    <div className="stack">
      <h2>{tr('Check my CV', 'Vérifier mon CV')}</h2>
      <label className="field">{tr(`${percent}% complete`, `${percent}\u00a0% complet`)}<progress value={percent} max={100} /></label>
      {missing.map((m) => <button key={m.text} className="suggest" onClick={() => goTo(m.section)}><CircleAlert size={16} />{m.text}</button>)}
      <h3>{tr('ATS checklist', 'Liste de contrôle ATS')}</h3>
      <label className="field">{tr('Paste a job description to compare keywords (not saved)', 'Collez une offre d’emploi pour comparer les mots-clés (non enregistrée)')}<textarea rows={4} value={job} onChange={(e) => setJob(e.target.value)} /></label>
      <ul className="checks">
        {checks.map((c) => (
          <li key={c.label} className={c.ok ? 'ok' : 'warn'}>{c.ok ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}<span>{c.label}{!c.ok && <small>{c.tip}</small>}</span></li>
        ))}
      </ul>
      {missingKeywords.length > 0 && <p className="muted">{tr('Not in your CV:', 'Absents de votre CV\u00a0:')} {missingKeywords.join(', ')}</p>}
    </div>
  );
}
