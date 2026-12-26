import { tr } from '../../i18n';
import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

export default function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal(); }, []);
  return (
    <dialog ref={ref} className={`modal ${wide ? 'wide' : ''}`} onCancel={(e) => { e.preventDefault(); onClose(); }} aria-label={title}>
      <div className="modal-head"><h2>{title}</h2><button className="icon-btn" aria-label={tr('Close', 'Fermer')} onClick={onClose}><X size={18} /></button></div>
      {children}
    </dialog>
  );
}
