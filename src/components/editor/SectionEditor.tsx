import { Trash2 } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';
import type { CVDocument, ListKey } from '../../types/cv';
import { uid } from '../../utils/cv';
import RecordForm from '../forms/RecordForm';
import ItemList from './ItemList';
import { CUSTOM_FIELDS, LISTS, PERSONAL, SOFT_PRESETS, SUMMARY } from './sections';

/** Checks type and size, then crops and shrinks the photo before it is stored. */
async function readPhoto(file: File) {
  if (!['image/jpeg', 'image/png'].includes(file.type)) throw new Error('Choose a JPG or PNG image.');
  if (file.size > 5_000_000) throw new Error('Choose an image under 5 MB.');
  const image = await createImageBitmap(file).catch(() => { throw new Error('That image could not be read.'); });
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
        <h2>Personal Information</h2>
        <div className="row photo">
          {data.personal.photo && <img src={data.personal.photo} alt="Your profile" />}
          <label className="btn">{data.personal.photo ? 'Change photo' : 'Add photo (optional)'}<input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={photo} /></label>
          {data.personal.photo && <button className="btn" onClick={() => update((d) => ({ personal: { ...d.personal, photo: '' } }))}>Remove photo</button>}
        </div>
        <RecordForm key={cv.id} fields={PERSONAL} value={data.personal} onChange={(v) => update((d) => ({ personal: { ...d.personal, ...v } }))} />
      </>
    );
  }
  if (section === 'summary')
    return <><h2>Professional Summary</h2><RecordForm key={cv.id} fields={SUMMARY} value={data.summary} onChange={(v) => update((d) => ({ summary: { ...d.summary, ...v } }))} /></>;

  if (section in LISTS) {
    const key = section as ListKey;
    const config = LISTS[key];
    return (
      <>
        <h2>{config.one.charAt(0).toUpperCase() + config.one.slice(1)}</h2>
        {key === 'soft' && (
          <div className="chips">
            {SOFT_PRESETS.map((name) => {
              const added = data.soft.some((s) => s.name === name);
              return <button key={name} className={added ? 'chip on' : 'chip'} aria-pressed={added} onClick={() => update((d) => ({ soft: added ? d.soft.filter((s) => s.name !== name) : [...d.soft, { id: uid(), name }] }))}>{name}</button>;
            })}
          </div>
        )}
        <ItemList key={`${cv.id}-${key}`} items={data[key]} fields={config.fields} noun={config.one} titleKey={config.title} onChange={(change) => update((d) => ({ [key]: change(d[key]) }))} />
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
      <label className="field">Section heading<input value={custom.title} maxLength={60} onChange={(e) => update((d) => ({ custom: d.custom.map((c) => (c.id === section ? { ...c, title: e.target.value } : c)) }))} /></label>
      <ItemList key={`${cv.id}-${section}`} items={custom.items} fields={CUSTOM_FIELDS} noun="entry" titleKey="title"
        onChange={(change) => update((d) => ({ custom: d.custom.map((c) => (c.id === section ? { ...c, items: change(c.items) as typeof c.items } : c)) }))} />
      <button className="btn danger-text" onClick={remove}><Trash2 size={16} />Remove this section</button>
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
