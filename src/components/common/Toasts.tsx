import { CheckCircle2, CircleAlert } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { tr } from '../../i18n';
import { useSaveStatus } from '../../services/storage';
import { toast, useToasts } from '../../store/useToast';

export default function Toasts() {
  const toasts = useToasts((s) => s.toasts);
  const status = useSaveStatus((s) => s.status);
  const box = useRef<HTMLDivElement>(null);
  // A manual popover sits in the top layer, so messages stay visible above open dialogs.
  useEffect(() => {
    const el = box.current;
    if (!el?.showPopover) return;
    if (el.matches(':popover-open')) el.hidePopover();
    if (toasts.length) el.showPopover();
  }, [toasts]);
  useEffect(() => {
    if (status === 'error') toast(tr('Could not save. Browser storage is full or blocked; export a JSON backup.', 'Enregistrement impossible. Le stockage du navigateur est plein ou bloqué\u00a0; exportez une sauvegarde JSON.'), 'error');
  }, [status]);
  return (
    <div ref={box} popover="manual" className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`}>{t.kind === 'success' ? <CheckCircle2 size={18} /> : <CircleAlert size={18} />}{t.text}</div>
      ))}
    </div>
  );
}
