import { ChevronLeft, ChevronRight, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { tr } from '../../i18n';
import { renderPdf } from '../../services/pdf';
import type { CVDocument } from '../../types/cv';
import { drawPage } from './draw';

/** The preview draws the same PDF that gets downloaded. */
export default function PdfPreview({ cv }: { cv: CVDocument }) {
  const [blob, setBlob] = useState<Blob | null>(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [full, setFull] = useState(false);
  const [width, setWidth] = useState(0);
  const [state, setState] = useState<'busy' | 'ready' | 'error'>('busy');
  const holder = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    setState('busy');
    const timer = setTimeout(() => {
      renderPdf(cv).then((b) => live && setBlob(b)).catch((e) => { console.error(e); if (live) setState('error'); });
    }, 350);
    return () => { live = false; clearTimeout(timer); };
  }, [cv.data, cv.design]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = holder.current!;
    const observer = new ResizeObserver(() => setWidth(Math.min(el.clientWidth - 24, 794)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!blob || width <= 0) return;
    let live = true;
    drawPage(blob, page, width * zoom).then(({ canvas, pages: n }) => {
      if (!live) return;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', tr(`CV preview, page ${Math.min(page, n)} of ${n}`, `Aperçu du CV, page ${Math.min(page, n)} sur ${n}`));
      paper.current?.replaceChildren(canvas);
      setPages(n); if (page > n) setPage(n);
      setState('ready');
    }).catch((e) => { console.error(e); if (live) setState('error'); });
    return () => { live = false; };
  }, [blob, page, zoom, width]);

  useEffect(() => {
    if (!full) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [full]);

  return (
    <div className={`preview ${full ? 'preview-full' : ''}`}>
      <div className="preview-bar">
        <button className="icon-btn" aria-label={tr('Zoom out', 'Zoom arrière')} disabled={zoom <= 0.5} onClick={() => setZoom((z) => z - 0.25)}><ZoomOut size={16} /></button>
        <span>{Math.round(zoom * 100)}%</span>
        <button className="icon-btn" aria-label={tr('Zoom in', 'Zoom avant')} disabled={zoom >= 2} onClick={() => setZoom((z) => z + 0.25)}><ZoomIn size={16} /></button>
        <span className="spacer" />
        <button className="icon-btn" aria-label={tr('Previous page', 'Page précédente')} disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></button>
        <span>Page {page} / {pages}</span>
        <button className="icon-btn" aria-label={tr('Next page', 'Page suivante')} disabled={page >= pages} onClick={() => setPage(page + 1)}><ChevronRight size={16} /></button>
        <button className="icon-btn" aria-label={full ? tr('Exit full screen', 'Quitter le plein écran') : tr('Full screen', 'Plein écran')} onClick={() => setFull(!full)}>{full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
      </div>
      <div className="preview-scroll" ref={holder} tabIndex={0}>
        {state === 'error' && <p className="error" role="alert">{tr('The preview could not be drawn. Try another font or remove the photo.', 'L’aperçu n’a pas pu être généré. Essayez une autre police ou retirez la photo.')}</p>}
        <div className="paper" ref={paper} />
        {state === 'busy' && <span className="spinner preview-spin" aria-label={tr('Updating preview', 'Mise à jour de l’aperçu')} />}
      </div>
    </div>
  );
}
