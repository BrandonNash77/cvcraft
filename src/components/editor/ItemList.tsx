import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import RecordForm, { type Field } from '../forms/RecordForm';
import { tr } from '../../i18n';
import { uid } from '../../utils/cv';
import { SortableList, SortableRow } from './Sortable';

interface Item { id: string }

export default function ItemList({ items, fields, addLabel, blankLabel, titleKey, onChange }: {
  items: Item[]; fields: Field[]; addLabel: string; blankLabel: string; titleKey: string; onChange: (change: (items: Item[]) => Item[]) => void;
}) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  const add = () => {
    const item = { id: uid(), ...Object.fromEntries(fields.map((f) => [f.name, f.type === 'checkbox' ? false : ''])) };
    onChange((list) => [...list, item]);
    setOpen(item.id);
  };
  const reorder = (ids: string[]) => onChange((list) => ids.map((id) => list.find((i) => i.id === id)!));
  return (
    <div className="stack">
      {!items.length && <p className="muted">{tr('Nothing here yet.', 'Rien pour le moment.')}</p>}
      <SortableList ids={items.map((i) => i.id)} onReorder={reorder}>
        {items.map((item) => {
          const title = String((item as unknown as Record<string, string>)[titleKey] || blankLabel);
          return (
            <SortableRow key={item.id} id={item.id} label={title} className="item">
              <button type="button" className="item-title" aria-expanded={open === item.id} onClick={() => setOpen(open === item.id ? null : item.id)}>{title}<ChevronDown size={15} /></button>
              <button type="button" className="icon-btn danger" aria-label={tr(`Delete ${title}`, `Supprimer ${title}`)} onClick={() => onChange((list) => list.filter((i) => i.id !== item.id))}><Trash2 size={15} /></button>
              {open === item.id && <div className="item-body"><RecordForm fields={fields} value={item} onChange={(v) => onChange((list) => list.map((i) => (i.id === item.id ? { ...i, ...v } : i)))} /></div>}
            </SortableRow>
          );
        })}
      </SortableList>
      <button type="button" className="btn" onClick={add}><Plus size={16} />{addLabel}</button>
    </div>
  );
}
