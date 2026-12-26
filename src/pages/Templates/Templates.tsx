import { Heart, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import PdfPreview from '../../components/preview/PdfPreview';
import Thumbnail, { sampleCV } from '../../components/preview/Thumbnail';
import { TEMPLATES, categoryLabel, getTemplate, type Category } from '../../components/templates/meta';
import { tr } from '../../i18n';
import { useCurrentCV, useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';
import type { CVDocument } from '../../types/cv';

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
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
    (!ats || t.ats) && fold(`${t.name} ${categoryLabel(t.category)} ${t.blurb}`).includes(fold(query)));

  const use = (id: string) => {
    if (current) applyTemplate(id); else createCV(id);
    toast(tr(`${getTemplate(id).name} template selected`, `Modèle ${getTemplate(id).name} sélectionné`));
    navigate('/builder');
  };

  // "My details" shows the person's own content in the chosen layout.
  const shown: CVDocument | null = useMemo(() => {
    if (!preview) return null;
    if (!mine || !current) return sampleCV(preview);
    return { ...current, design: { ...sampleCV(preview).design, paper: current.design.paper, order: current.design.order, hidden: current.design.hidden, lang: current.design.lang } };
  }, [preview, mine, current]);

  return (
    <div className="wrap block">
      <h1>{tr('Resume templates', 'Modèles de CV')}</h1>
      <div className="toolbar">
        <label className="search"><Search size={16} /><input aria-label={tr('Search templates', 'Rechercher un modèle')} placeholder={tr('Search templates', 'Rechercher un modèle')} value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <div className="chips" role="group" aria-label={tr('Category', 'Catégorie')}>
          {FILTERS.map((f) => <button key={f} className={f === filter ? 'chip on' : 'chip'} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f === 'All' ? tr('All', 'Tous') : f === 'Favourites' ? tr('Favourites', 'Favoris') : categoryLabel(f as Category)}</button>)}
        </div>
        <label className="check"><input type="checkbox" checked={ats} onChange={(e) => setAts(e.target.checked)} /> {tr('ATS-friendly only', 'Compatibles ATS uniquement')}</label>
      </div>
      {list.length === 0 && <p className="muted">{tr('No templates match. Clear the search or choose another category.', 'Aucun modèle trouvé. Effacez la recherche ou choisissez une autre catégorie.')}</p>}
      <div className="grid cards">
        {list.map((t) => (
          <article key={t.id} className={`card tpl ${current?.design.templateId === t.id ? 'selected' : ''}`}>
            <button className="thumb-btn" onClick={() => setPreview(t.id)} aria-label={tr(`Preview ${t.name}`, `Aperçu ${t.name}`)}><Thumbnail templateId={t.id} /></button>
            <div className="row between">
              <h2 className="h3">{t.name}</h2>
              <button className={`icon-btn ${favorites.includes(t.id) ? 'fav' : ''}`} aria-pressed={favorites.includes(t.id)} aria-label={tr(`Favourite ${t.name}`, `Ajouter ${t.name} aux favoris`)} onClick={() => toggleFavorite(t.id)}><Heart size={16} fill={favorites.includes(t.id) ? 'currentColor' : 'none'} /></button>
            </div>
            <p className="badges"><span>{categoryLabel(t.category)}</span>{t.ats && <span className="good">{tr('ATS-friendly', 'Compatible ATS')}</span>}<span>{t.photo ? tr('Photo supported', 'Avec photo') : tr('No photo', 'Sans photo')}</span></p>
            <p className="muted">{t.blurb}</p>
            <div className="row"><button className="btn primary" onClick={() => use(t.id)}>{tr('Use template', 'Choisir ce modèle')}</button><button className="btn" onClick={() => setPreview(t.id)}>{tr('Preview', 'Aperçu')}</button></div>
          </article>
        ))}
      </div>
      {preview && shown && (
        <Modal title={tr(`${getTemplate(preview).name} template`, `Modèle ${getTemplate(preview).name}`)} onClose={() => setPreview(null)} wide>
          <div className="row between">
            {current ? <label className="check"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> {tr('Show my details', 'Afficher mes informations')}</label> : <span className="muted">{tr('Showing sample content', 'Contenu d’exemple affiché')}</span>}
            <button className="btn primary" onClick={() => use(preview)}>{tr('Use template', 'Choisir ce modèle')}</button>
          </div>
          <div className="modal-preview"><PdfPreview cv={shown} /></div>
        </Modal>
      )}
    </div>
  );
}
