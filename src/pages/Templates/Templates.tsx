import { Heart, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import PdfPreview from '../../components/preview/PdfPreview';
import Thumbnail, { sampleCV } from '../../components/preview/Thumbnail';
import { TEMPLATES, getTemplate } from '../../components/templates/meta';
import { useCurrentCV, useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';
import type { CVDocument } from '../../types/cv';

const FILTERS = ['All', 'Professional', 'Modern', 'Creative', 'Academic', 'Favourites'];

export default function Templates() {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [ats, setAts] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [mine, setMine] = useState(false);
  const current = useCurrentCV();
  const { favorites, toggleFavorite, applyTemplate, createCV } = useStore();
  const navigate = useNavigate();

  const list = TEMPLATES.filter((t) =>
    (filter === 'All' || (filter === 'Favourites' ? favorites.includes(t.id) : t.category === filter)) &&
    (!ats || t.ats) && `${t.name} ${t.category} ${t.blurb}`.toLowerCase().includes(query.toLowerCase()));

  const use = (id: string) => {
    if (current) applyTemplate(id); else createCV(id);
    toast(`${getTemplate(id).name} template selected`);
    navigate('/builder');
  };

  // "My details" shows the person's own content in the chosen layout.
  const shown: CVDocument | null = useMemo(() => {
    if (!preview) return null;
    if (!mine || !current) return sampleCV(preview);
    return { ...current, design: { ...sampleCV(preview).design, paper: current.design.paper, order: current.design.order, hidden: current.design.hidden } };
  }, [preview, mine, current]);

  return (
    <div className="wrap block">
      <h1>Resume templates</h1>
      <div className="toolbar">
        <label className="search"><Search size={16} /><input aria-label="Search templates" placeholder="Search templates" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <div className="chips" role="group" aria-label="Category">
          {FILTERS.map((f) => <button key={f} className={f === filter ? 'chip on' : 'chip'} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>)}
        </div>
        <label className="check"><input type="checkbox" checked={ats} onChange={(e) => setAts(e.target.checked)} /> ATS-friendly only</label>
      </div>
      {list.length === 0 && <p className="muted">No templates match. Clear the search or choose another category.</p>}
      <div className="grid cards">
        {list.map((t) => (
          <article key={t.id} className={`card tpl ${current?.design.templateId === t.id ? 'selected' : ''}`}>
            <button className="thumb-btn" onClick={() => setPreview(t.id)} aria-label={`Preview ${t.name}`}><Thumbnail templateId={t.id} /></button>
            <div className="row between">
              <h2 className="h3">{t.name}</h2>
              <button className={`icon-btn ${favorites.includes(t.id) ? 'fav' : ''}`} aria-pressed={favorites.includes(t.id)} aria-label={`Favourite ${t.name}`} onClick={() => toggleFavorite(t.id)}><Heart size={16} fill={favorites.includes(t.id) ? 'currentColor' : 'none'} /></button>
            </div>
            <p className="badges"><span>{t.category}</span>{t.ats && <span className="good">ATS-friendly</span>}<span>{t.photo ? 'Photo supported' : 'No photo'}</span></p>
            <p className="muted">{t.blurb}</p>
            <div className="row"><button className="btn primary" onClick={() => use(t.id)}>Use template</button><button className="btn" onClick={() => setPreview(t.id)}>Preview</button></div>
          </article>
        ))}
      </div>
      {preview && shown && (
        <Modal title={`${getTemplate(preview).name} template`} onClose={() => setPreview(null)} wide>
          <div className="row between">
            {current ? <label className="check"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> Show my details</label> : <span className="muted">Showing sample content</span>}
            <button className="btn primary" onClick={() => use(preview)}>Use template</button>
          </div>
          <div className="modal-preview"><PdfPreview cv={shown} /></div>
        </Modal>
      )}
    </div>
  );
}
