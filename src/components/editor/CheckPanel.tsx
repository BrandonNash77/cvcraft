import { CheckCircle2, CircleAlert } from 'lucide-react';
import { useState } from 'react';
import type { CVDocument } from '../../types/cv';
import { atsChecklist, completeness } from '../../utils/quality';
import { getTemplate } from '../templates/meta';

export default function CheckPanel({ cv, goTo }: { cv: CVDocument; goTo: (section: string) => void }) {
  const [job, setJob] = useState('');
  const { percent, missing } = completeness(cv);
  const { checks, missingKeywords } = atsChecklist(cv, getTemplate(cv.design.templateId).ats, job);
  return (
    <div className="stack">
      <h2>Check my CV</h2>
      <label className="field">{percent}% complete<progress value={percent} max={100} /></label>
      {missing.map((m) => <button key={m.text} className="suggest" onClick={() => goTo(m.section)}><CircleAlert size={16} />{m.text}</button>)}
      <h3>ATS checklist</h3>
      <label className="field">Paste a job description to compare keywords (not saved)<textarea rows={4} value={job} onChange={(e) => setJob(e.target.value)} /></label>
      <ul className="checks">
        {checks.map((c) => (
          <li key={c.label} className={c.ok ? 'ok' : 'warn'}>{c.ok ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}<span>{c.label}{!c.ok && <small>{c.tip}</small>}</span></li>
        ))}
      </ul>
      {missingKeywords.length > 0 && <p className="muted">Not in your CV: {missingKeywords.join(', ')}</p>}
    </div>
  );
}
