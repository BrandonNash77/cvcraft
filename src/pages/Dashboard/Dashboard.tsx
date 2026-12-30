import { Copy, Download, Eye, FileJson, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Modal from '../../components/common/Modal';
import ExportDialog from '../../components/editor/ExportDialog';
import PdfPreview from '../../components/preview/PdfPreview';
import Thumbnail from '../../components/preview/Thumbnail';
import { tr } from '../../i18n';
import { parseBackup, toBackup } from '../../services/backup';
import { saveFile } from '../../services/download';
import { Avatar } from '../Authentication/shared';
import { useAuth } from '../../store/useAuth';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';
import type { CVDocument } from '../../types/cv';

export default function Dashboard() {
  const { cvs, createCV, openCV, renameCV, duplicateCV, deleteCV, addCVs } = useStore();
  const [dialog, setDialog] = useState<{ type: 'preview' | 'rename' | 'delete' | 'export'; cv: CVDocument } | null>(null);
  const [name, setName] = useState('');
  const user = useAuth((s) => s.user);
  const file = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const edit = (id: string) => { openCV(id); navigate('/builder'); };
  const close = () => setDialog(null);

  const backup = (list: CVDocument[]) =>
    saveFile('cvcraft-backup.json', new Blob([toBackup(list)], { type: 'application/json' }))
      .then(() => toast(tr('Backup exported', 'Sauvegarde exportée')), () => toast(tr('The backup was not saved.', 'La sauvegarde n’a pas été enregistrée.'), 'error'));
  const restore = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    try {
      const restored = parseBackup(await picked.text());
      addCVs(restored);
      const n = restored.length;
      toast(tr(`Restored ${n} CV${n > 1 ? 's' : ''}`, `${n} CV restauré${n > 1 ? 's' : ''}`));
    } catch (err) { toast((err as Error).message, 'error'); }
  };

  return (
    <div className="wrap block">
      <div className="row between">
        <h1>{tr('My CVs', 'Mes CV')}</h1>
        <div className="row">
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={restore} />
          <button className="btn" onClick={() => file.current?.click()}><Upload size={16} />{tr('Restore backup', 'Restaurer')}</button>
          <button className="btn" disabled={!cvs.length} onClick={() => backup(cvs)}><FileJson size={16} />{tr('Back up all', 'Tout sauvegarder')}</button>
          <button className="btn primary" onClick={() => { createCV(); navigate('/builder'); }}><Plus size={16} />{tr('New CV', 'Nouveau CV')}</button>
        </div>
      </div>
      {user && <div className="card who profile">
        <Avatar src={user.avatar} name={user.name || user.email} />
        <p>{user.name && <><strong>{user.name}</strong><br /></>}<span className="muted">{user.email}</span></p>
        <Link to="/login" className="btn">{tr('My account', 'Mon compte')}</Link>
      </div>}
      {!cvs.length && <div className="card empty"><h2 className="h3">{tr('No CVs yet', 'Aucun CV pour le moment')}</h2><p className="muted">{tr('Create your first CV or restore a backup.', 'Créez votre premier CV ou restaurez une sauvegarde.')}</p></div>}
      <div className="grid cards">
        {cvs.map((cv) => (
          <article key={cv.id} className="card">
            <button className="thumb-btn" onClick={() => edit(cv.id)} aria-label={tr(`Edit ${cv.name}`, `Modifier ${cv.name}`)}><Thumbnail cv={cv} /></button>
            <h2 className="h3">{cv.name}</h2>
            <p className="muted">{tr('Modified', 'Modifié le')} {new Date(cv.updatedAt).toLocaleString(tr('en-US', 'fr-FR'))}</p>
            <div className="row tight">
              <button className="btn primary" onClick={() => edit(cv.id)}>{tr('Edit', 'Modifier')}</button>
              <button className="icon-btn" title={tr('Preview', 'Aperçu')} aria-label={tr('Preview', 'Aperçu')} onClick={() => setDialog({ type: 'preview', cv })}><Eye size={16} /></button>
              <button className="icon-btn" title={tr('Download PDF', 'Télécharger le PDF')} aria-label={tr('Download PDF', 'Télécharger le PDF')} onClick={() => setDialog({ type: 'export', cv })}><Download size={16} /></button>
              <button className="icon-btn" title={tr('Rename', 'Renommer')} aria-label={tr('Rename', 'Renommer')} onClick={() => { setName(cv.name); setDialog({ type: 'rename', cv }); }}><Pencil size={16} /></button>
              <button className="icon-btn" title={tr('Duplicate', 'Dupliquer')} aria-label={tr('Duplicate', 'Dupliquer')} onClick={() => { duplicateCV(cv.id); toast(tr('CV duplicated', 'CV dupliqué')); }}><Copy size={16} /></button>
              <button className="icon-btn" title={tr('Back up this CV', 'Sauvegarder ce CV')} aria-label={tr('Back up this CV', 'Sauvegarder ce CV')} onClick={() => backup([cv])}><FileJson size={16} /></button>
              <button className="icon-btn danger" title={tr('Delete', 'Supprimer')} aria-label={tr('Delete', 'Supprimer')} onClick={() => setDialog({ type: 'delete', cv })}><Trash2 size={16} /></button>
            </div>
          </article>
        ))}
      </div>
      {dialog?.type === 'preview' && <Modal title={dialog.cv.name} onClose={close} wide><div className="modal-preview"><PdfPreview cv={dialog.cv} /></div></Modal>}
      {dialog?.type === 'export' && <ExportDialog cv={dialog.cv} onClose={close} />}
      {dialog?.type === 'rename' && (
        <Modal title={tr('Rename CV', 'Renommer le CV')} onClose={close}>
          <form className="stack" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { renameCV(dialog.cv.id, name.trim()); close(); } }}>
            <label className="field">{tr('Name', 'Nom')}<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} /></label>
            <button className="btn primary">{tr('Save name', 'Enregistrer le nom')}</button>
          </form>
        </Modal>
      )}
      {dialog?.type === 'delete' && (
        <Modal title={tr('Delete CV?', 'Supprimer ce CV\u00a0?')} onClose={close}>
          <p>{user
            ? tr(`“${dialog.cv.name}” will be removed from your account and all your devices. This cannot be undone.`, `«\u00a0${dialog.cv.name}\u00a0» sera supprimé de votre compte et de tous vos appareils. Cette action est irréversible.`)
            : tr(`“${dialog.cv.name}” will be removed from this browser. This cannot be undone.`, `«\u00a0${dialog.cv.name}\u00a0» sera supprimé de ce navigateur. Cette action est irréversible.`)}</p>
          <div className="row"><button className="btn" onClick={close}>{tr('Keep it', 'Le garder')}</button><button className="btn danger-fill" onClick={() => { deleteCV(dialog.cv.id); close(); toast(tr('CV deleted', 'CV supprimé')); }}>{tr('Delete', 'Supprimer')}</button></div>
        </Modal>
      )}
    </div>
  );
}
