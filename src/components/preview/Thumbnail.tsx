import { useEffect, useRef, useState } from 'react';
import { getLang, tr } from '../../i18n';
import { renderPdf } from '../../services/pdf';
import type { CVData, CVDocument } from '../../types/cv';
import { defaultDesign, sampleData } from '../../utils/cv';
import { getTemplate } from '../templates/meta';
import { drawPage } from './draw';
import { PHOTO_PLACEHOLDER } from './placeholder';

const cache = new Map<string, Promise<HTMLCanvasElement>>();
const withPhoto = (d: CVData): CVData => ({ ...d, personal: { ...d.personal, photo: PHOTO_PLACEHOLDER } });
export const sampleCV = (id: string): CVDocument => {
  const t = getTemplate(id);
  const lang = getLang();
  return { id: `sample-${id}`, name: tr(`${t.name} sample`, `Exemple ${t.name}`), updatedAt: 0, data: withPhoto(sampleData(lang)), design: { ...defaultDesign(id, t.primary, t.secondary, t.font), margin: 36, lang } };
};

/** First page of a CV, rendered when it scrolls into view. */
export default function Thumbnail({ cv, templateId }: { cv?: CVDocument; templateId?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    let live = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const doc = cv ?? sampleCV(templateId!);
      // Draw at the size it is shown, so the browser never has to stretch it.
      const width = Math.max(280, Math.ceil(ref.current!.parentElement!.clientWidth));
      const key = `${doc.id}:${doc.updatedAt}:${doc.design.lang ?? getLang()}:${width}`;
      let job = cache.get(key);
      if (!job) {
        job = renderPdf(doc).then((b) => drawPage(b, 1, width)).then((r) => r.canvas);
        cache.set(key, job);
      }
      job.then((source) => {
        if (!live) return;
        const copy = document.createElement('canvas');
        copy.width = source.width; copy.height = source.height;
        copy.getContext('2d')!.drawImage(source, 0, 0);
        ref.current?.replaceChildren(copy);
        setDone(true);
      }).catch((e) => { console.error(e); cache.delete(key); });
    });
    observer.observe(ref.current!.parentElement!);
    return () => { live = false; observer.disconnect(); };
  }, [cv, templateId]);
  return (
    <div className="thumb">
      <div ref={ref} aria-hidden="true" />
      {!done && <span className="spinner" aria-label={tr('Loading preview', 'Chargement de l’aperçu')} />}
    </div>
  );
}
