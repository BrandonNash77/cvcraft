import { Plus, X } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { tr } from '../../i18n';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';
import type { CVData, CVDocument } from '../../types/cv';
import { uid } from '../../utils/cv';
import { detailFields, type DetailKey } from './sections';

/** Shrinks a signature picture, keeping its shape and any transparency. */
async function readSignature(file: File) {
  if (!['image/jpeg', 'image/png'].includes(file.type)) throw new Error(tr('Choose a JPG or PNG image.', 'Choisissez une image JPG ou PNG.'));
  if (file.size > 5_000_000) throw new Error(tr('Choose an image under 5 MB.', 'Choisissez une image de moins de 5 Mo.'));
  const image = await createImageBitmap(file).catch(() => { throw new Error(tr('That image could not be read.', 'Cette image n’a pas pu être lue.')); });
  const scale = Math.min(1, 400 / image.width, 160 / image.height);
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(image.width * scale)), height: Math.max(1, Math.round(image.height * scale)) });
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}

/** Optional personal details, signature and footer, each added with one tap. */
export default function PersonalExtras({ cv }: { cv: CVDocument }) {
  const update = useStore((s) => s.updateData);
  const { personal, signature, footer } = cv.data;
  const [open, setOpen] = useState<string[]>([]);
  const shown = (key: DetailKey) => !!personal[key] || open.includes(key);
  const set = (values: Partial<CVData['personal']>) => update((d) => ({ personal: { ...d.personal, ...values } }));
  const extra = personal.extra ?? [];
  const setExtra = (id: string, values: { label?: string; value?: string }) => set({ extra: extra.map((x) => (x.id === id ? { ...x, ...values } : x)) });
  const remove = (label: string, onClick: () => void) => <button type="button" className="icon-btn ghost" aria-label={tr(`Remove ${label}`, `Retirer\u00a0: ${label}`)} onClick={onClick}><X size={16} /></button>;
  const chip = (label: string, onClick: () => void) => <button key={label} type="button" className="chip" onClick={onClick}><Plus size={14} />{label}</button>;

  const sign = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try { const url = await readSignature(file); update(() => ({ signature: url })); }
    catch (err) { toast((err as Error).message, 'error'); }
  };

  return (
    <div className="stack extras">
      {detailFields().filter((f) => shown(f.name)).map((f) => (
        <div className="extra-row" key={f.name}>
          <label className="field">{f.label}<input type={f.type ?? 'text'} maxLength={100} value={personal[f.name] ?? ''} onChange={(e) => set({ [f.name]: e.target.value })} /></label>
          {remove(f.label, () => { setOpen((o) => o.filter((k) => k !== f.name)); set({ [f.name]: undefined }); })}
        </div>
      ))}
      {extra.map((x, i) => (
        <div className="extra-row" key={x.id}>
          <label className="field">{tr('Field name', 'Nom du champ')}<input maxLength={40} value={x.label} onChange={(e) => setExtra(x.id, { label: e.target.value })} /></label>
          <label className="field">{tr('Value', 'Valeur')}<input maxLength={120} value={x.value} onChange={(e) => setExtra(x.id, { value: e.target.value })} /></label>
          {remove(x.label || tr(`custom field ${i + 1}`, `champ ${i + 1}`), () => set({ extra: extra.filter((y) => y.id !== x.id) }))}
        </div>
      ))}
      {(footer !== undefined) && (
        <div className="extra-row">
          <label className="field">{tr('Footer (bottom of every page)', 'Pied de page (sur chaque page)')}<input maxLength={200} value={footer} onChange={(e) => update(() => ({ footer: e.target.value }))} /></label>
          {remove(tr('footer', 'pied de page'), () => update(() => ({ footer: undefined })))}
        </div>
      )}
      {signature && (
        <div className="row signature">
          <img src={signature} alt={tr('Your signature', 'Votre signature')} />
          <button type="button" className="btn" onClick={() => update(() => ({ signature: undefined }))}>{tr('Remove signature', 'Retirer la signature')}</button>
        </div>
      )}
      <div className="chips">
        {detailFields().filter((f) => !shown(f.name)).map((f) => chip(f.label, () => setOpen((o) => [...o, f.name])))}
        {footer === undefined && chip(tr('Footer', 'Pied de page'), () => update(() => ({ footer: '' })))}
        {!signature && <label className="chip"><Plus size={14} />{tr('Signature image', 'Image de signature')}<input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={sign} /></label>}
        {extra.length < 10 && chip(tr('Custom field', 'Champ personnalisé'), () => set({ extra: [...extra, { id: uid(), label: '', value: '' }] }))}
      </div>
    </div>
  );
}
