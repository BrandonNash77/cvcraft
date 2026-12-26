import { renderPdf } from '../../services/pdf';
import { drawPage } from './draw';
import { sampleCV } from './Thumbnail';

const covers = new Map<string, Promise<string>>();

/** First page of a template's sample CV as an image, rendered once and shared. */
export function coverFor(id: string) {
  let job = covers.get(id);
  if (!job) {
    job = renderPdf(sampleCV(id)).then((b) => drawPage(b, 1, 480)).then((r) => r.canvas.toDataURL('image/jpeg', 0.9));
    job.catch(() => covers.delete(id));
    covers.set(id, job);
  }
  return job;
}
