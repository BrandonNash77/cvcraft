import { Trash2 } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { getLang, tr } from '../../i18n';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';
import type { CVDocument, ListKey } from '../../types/cv';
import { uid } from '../../utils/cv';
import RecordForm from '../forms/RecordForm';
import ItemList from './ItemList';
import PersonalExtras from './PersonalExtras';
import { LIST_KEYS, SOFT_PRESETS, customFields, listConfig, personalFields, summaryFields } from './sections';

/** Checks type and size, then crops and shrinks the photo before it is stored. */
async function readPhoto(file: File) {
  if (!['image/jpeg', 'image/png'].includes(file.type)) throw new Error(tr('Choose a JPG or PNG image.', 'Choisissez une image JPG ou PNG.'));
  if (file.size > 5_000_000) throw new Error(tr('Choose an image under 5 MB.', 'Choisissez une image de moins de 5 Mo.'));
  const image = await createImageBitmap(file).catch(() => { throw new Error(tr('That image could not be read.', 'Cette image n’a pas pu être lue.')); });
  const side = Math.min(image.width, image.height);
  const canvas = Object.assign(document.createElement('canvas'), { width: 360, height: 360 });
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 360, 360);
  ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 360, 360);
  return canvas.toDataURL('image/jpeg', 0.86);
}

export default function SectionEditor({ cv, section, onRemoved }: { cv: CVDocument; section: string; onRemoved: () => void }) {
  const update = useStore((s) => s.updateData);
  const updateDesign = useStore((s) => s.updateDesign);
  const { data } = cv;

  if (section === 'personal') {
    const photo = async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try { const url = await readPhoto(file); update((d) => ({ personal: { ...d.personal, photo: url } })); }
      catch (err) { toast((err as Error).message, 'error'); }
    };
    return (
      <>
        <h2>{tr('Personal Information', 'Informations personnelles')}</h2>
        <div className="row photo">
          {data.personal.photo && <img src={data.personal.photo} alt={tr('Your profile', 'Votre photo')} />}
          <label className="btn">{data.personal.photo ? tr('Change photo', 'Changer la photo') : tr('Add photo (optional)', 'Ajouter une photo (facultatif)')}<input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={photo} /></label>
          {data.personal.photo && <button className="btn" onClick={() => update((d) => ({ personal: { ...d.personal, photo: '' } }))}>{tr('Remove photo', 'Retirer la photo')}</button>}
        </div>
        <RecordForm key={cv.id} fields={personalFields()} value={data.personal} onChange={(v) => update((d) => ({ personal: { ...d.personal, ...v } }))} />
        <PersonalExtras key={`x-${cv.id}`} cv={cv} />
      </>
    );
  }
  if (section === 'summary')
    return <><h2>{tr('Professional Summary', 'Résumé professionnel')}</h2><RecordForm key={cv.id} fields={summaryFields()} value={data.summary} onChange={(v) => update((d) => ({ summary: { ...d.summary, ...v } }))} /></>;

  if (LIST_KEYS.includes(section as ListKey)) {
    const key = section as ListKey;
    const config = listConfig(key);
    const cvLang = cv.design.lang ?? getLang();
    return (
      <>
        <h2>{config.heading}</h2>
        {key === 'soft' && (
          <div className="chips">
            {SOFT_PRESETS.map(([en, fr]) => {
              const added = data.soft.some((s) => s.name === en || s.name === fr);
              const name = tr(en, fr, cvLang);
              return <button key={en} className={added ? 'chip on' : 'chip'} aria-pressed={added} onClick={() => update((d) => ({ soft: added ? d.soft.filter((s) => s.name !== en && s.name !== fr) : [...d.soft, { id: uid(), name }] }))}>{name}</button>;
            })}
          </div>
        )}
        <ItemList key={`${cv.id}-${key}`} items={data[key]} fields={config.fields} addLabel={config.add} blankLabel={config.blank} titleKey={config.title} onChange={(change) => update((d) => ({ [key]: change(d[key]) }))} />
      </>
    );
  }

  const custom = data.custom.find((c) => c.id === section);
  if (!custom) return null;
  const remove = () => {
    update((d) => ({ custom: d.custom.filter((c) => c.id !== section) }));
    updateDesign({ order: cv.design.order.filter((k) => k !== section) });
    onRemoved();
  };
  return (
    <>
      <label className="field">{tr('Section heading', 'Titre de la rubrique')}<input value={custom.title} maxLength={60} onChange={(e) => update((d) => ({ custom: d.custom.map((c) => (c.id === section ? { ...c, title: e.target.value } : c)) }))} /></label>
      <ItemList key={`${cv.id}-${section}`} items={custom.items} fields={customFields()} addLabel={tr('Add entry', 'Ajouter un élément')} blankLabel={tr('New entry', 'Nouvel élément')} titleKey="title"
        onChange={(change) => update((d) => ({ custom: d.custom.map((c) => (c.id === section ? { ...c, items: change(c.items) as typeof c.items } : c)) }))} />
      <button className="btn danger-text" onClick={remove}><Trash2 size={16} />{tr('Remove this section', 'Supprimer cette rubrique')}</button>
    </>
  );
}

export function useAddSection() {
  const update = useStore((s) => s.updateData);
  const updateDesign = useStore((s) => s.updateDesign);
  return (cv: CVDocument, title: string) => {
    const id = `custom-${uid()}`;
    update((d) => ({ custom: [...d.custom, { id, title, items: [] }] }));
    updateDesign({ order: [...cv.design.order, id] });
    return id;
  };
}
