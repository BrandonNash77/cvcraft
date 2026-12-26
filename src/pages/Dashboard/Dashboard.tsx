import { Copy, Download, Eye, FileJson, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import ExportDialog from '../../components/editor/ExportDialog';
import PdfPreview from '../../components/preview/PdfPreview';
import Thumbnail from '../../components/preview/Thumbnail';
import { parseBackup, toBackup } from '../../services/backup';
import { saveFile } from '../../services/download';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';
import type { CVDocument } from '../../types/cv';

export default function Dashboard() {
  const { cvs, createCV, openCV, renameCV, duplicateCV, deleteCV, addCVs } = useStore();
  const [dialog, setDialog] = useState<{ type: 'preview' | 'rename' | 'delete' | 'export'; cv: CVDocument } | null>(null);
  const [name, setName] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const edit = (id: string) => { openCV(id); navigate('/builder'); };
  const close = () => setDialog(null);

  const backup = (list: CVDocument[]) =>
    saveFile('cvcraft-backup.json', new Blob([toBackup(list)], { type: 'application/json' }))
      .then(() => toast('Backup exported'), () => toast('The backup was not saved.', 'error'));
  const restore = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    try {
      const restored = parseBackup(await picked.text());
      addCVs(restored);
      toast(`Restored ${restored.length} CV${restored.length > 1 ? 's' : ''}`);
    } catch (err) { toast((err as Error).message, 'error'); }
  };

  return (
    <div className="wrap block">
      <div className="row between">
        <h1>My CVs</h1>
        <div className="row">
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={restore} />
          <button className="btn" onClick={() => file.current?.click()}><Upload size={16} />Import JSON</button>
          <button className="btn" disabled={!cvs.length} onClick={() => backup(cvs)}><FileJson size={16} />Export all</button>
          <button className="btn primary" onClick={() => { createCV(); navigate('/builder'); }}><Plus size={16} />New CV</button>
        </div>
      </div>
      {!cvs.length && <div className="card empty"><h2 className="h3">No CVs yet</h2><p className="muted">Create your first CV or import a JSON backup.</p></div>}
      <div className="grid cards">
        {cvs.map((cv) => (
          <article key={cv.id} className="card">
            <button className="thumb-btn" onClick={() => edit(cv.id)} aria-label={`Edit ${cv.name}`}><Thumbnail cv={cv} /></button>
            <h2 className="h3">{cv.name}</h2>
            <p className="muted">Modified {new Date(cv.updatedAt).toLocaleString()}</p>
            <div className="row tight">
              <button className="btn primary" onClick={() => edit(cv.id)}>Edit</button>
              <button className="icon-btn" title="Preview" aria-label="Preview" onClick={() => setDialog({ type: 'preview', cv })}><Eye size={16} /></button>
              <button className="icon-btn" title="Download PDF" aria-label="Download PDF" onClick={() => setDialog({ type: 'export', cv })}><Download size={16} /></button>
              <button className="icon-btn" title="Rename" aria-label="Rename" onClick={() => { setName(cv.name); setDialog({ type: 'rename', cv }); }}><Pencil size={16} /></button>
              <button className="icon-btn" title="Duplicate" aria-label="Duplicate" onClick={() => { duplicateCV(cv.id); toast('CV duplicated'); }}><Copy size={16} /></button>
              <button className="icon-btn" title="Export JSON" aria-label="Export JSON" onClick={() => backup([cv])}><FileJson size={16} /></button>
              <button className="icon-btn danger" title="Delete" aria-label="Delete" onClick={() => setDialog({ type: 'delete', cv })}><Trash2 size={16} /></button>
            </div>
          </article>
        ))}
      </div>
      {dialog?.type === 'preview' && <Modal title={dialog.cv.name} onClose={close} wide><div className="modal-preview"><PdfPreview cv={dialog.cv} /></div></Modal>}
      {dialog?.type === 'export' && <ExportDialog cv={dialog.cv} onClose={close} />}
      {dialog?.type === 'rename' && (
        <Modal title="Rename CV" onClose={close}>
          <form className="stack" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { renameCV(dialog.cv.id, name.trim()); close(); } }}>
            <label className="field">Name<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} /></label>
            <button className="btn primary">Save name</button>
          </form>
        </Modal>
      )}
      {dialog?.type === 'delete' && (
        <Modal title="Delete CV?" onClose={close}>
          <p>“{dialog.cv.name}” will be removed from this browser. This cannot be undone.</p>
          <div className="row"><button className="btn" onClick={close}>Keep it</button><button className="btn danger-fill" onClick={() => { deleteCV(dialog.cv.id); close(); toast('CV deleted'); }}>Delete</button></div>
        </Modal>
      )}
    </div>
  );
}
