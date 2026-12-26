import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import type { ReactNode } from 'react';
import { tr } from '../../i18n';

// Screen reader messages for drag and drop, which the library ships in English only.
const accessibility = () => ({
  screenReaderInstructions: { draggable: tr('Press space to pick up, use the arrow keys to move, press space to drop or escape to cancel.', 'Appuyez sur Espace pour saisir, utilisez les flèches pour déplacer, puis Espace pour déposer ou Échap pour annuler.') },
  announcements: {
    onDragStart: () => tr('Item picked up.', 'Élément saisi.'),
    onDragOver: () => tr('Item moved.', 'Élément déplacé.'),
    onDragEnd: () => tr('Item dropped.', 'Élément déposé.'),
    onDragCancel: () => tr('Move cancelled.', 'Déplacement annulé.'),
  },
});

export function SortableList({ ids, onReorder, children }: { ids: string[]; onReorder: (ids: string[]) => void; children: ReactNode }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const end = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))));
  };
  return (
    <DndContext accessibility={accessibility()} sensors={sensors} collisionDetection={closestCenter} onDragEnd={end}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>{children}</SortableContext>
    </DndContext>
  );
}

export function SortableRow({ id, label, children, className = '' }: { id: string; label: string; children: ReactNode; className?: string }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <div ref={setNodeRef} className={`sortable ${className} ${isDragging ? 'dragging' : ''}`} style={{ transform: CSS.Translate.toString(transform), transition }}>
      <button type="button" className="grip" ref={setActivatorNodeRef} {...attributes} aria-roledescription={tr('sortable', 'déplaçable')} {...listeners} aria-label={tr(`Reorder ${label}`, `Déplacer ${label}`)}><GripVertical size={15} /></button>
      {children}
    </div>
  );
}
