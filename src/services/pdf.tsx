import type { CVDocument } from '../types/cv';

let queue: Promise<unknown> = Promise.resolve();

/** One render at a time; the PDF engine is loaded only when first needed. */
export function renderPdf(cv: CVDocument): Promise<Blob> {
  const job = queue.then(async () => {
    const [{ pdf }, { CVPdf }] = await Promise.all([import('@react-pdf/renderer'), import('../components/templates/CVPdf')]);
    return pdf(<CVPdf cv={cv} />).toBlob();
  });
  queue = job.catch(() => undefined);
  return job;
}
