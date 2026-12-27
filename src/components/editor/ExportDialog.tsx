import { Download } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { emailCV } from '../../services/email';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../store/useAuth';
import { getLang, tr } from '../../i18n';
import { saveFile } from '../../services/download';
import { renderPdf } from '../../services/pdf';
import { toast } from '../../store/useToast';
import type { CVDocument, Design } from '../../types/cv';
import { fileName } from '../../utils/cv';
import Modal from '../common/Modal';

export default function ExportDialog({ cv, onClose, onPaper }: { cv: CVDocument; onClose: () => void; onPaper?: (p: Design['paper']) => void }) {
  const [name, setName] = useState(cv.data.personal.fullName ? `${cv.data.personal.fullName} - CV` : cv.name);
  const [paper, setPaper] = useState(cv.design.paper);
  const [busy, setBusy] = useState(false);
  const user = useAuth((s) => s.user);
  const [send, setSend] = useState(true);
  const download = async () => {
    if (!cv.data.personal.fullName.trim()) return toast(tr('Add your full name before downloading.', 'Ajoutez votre nom complet avant de télécharger.'), 'error');
    setBusy(true);
    try {
      const pdf = await renderPdf({ ...cv, design: { ...cv.design, paper } });
      await saveFile(`${fileName(name)}.pdf`, pdf);
      onPaper?.(paper);
      toast(tr('PDF ready', 'PDF prêt'));
      if (user && send) {
        try {
          await emailCV(pdf, fileName(name), cv.design.lang ?? getLang());
          toast(tr(`Sent to ${user.email}`, `Envoyé à ${user.email}`));
        } catch (e) { toast((e as Error).message, 'error'); }
      }
      onClose();
    } catch (e) {
      console.error(e);
      toast(tr('The PDF was not downloaded. Please try again.', 'Le PDF n’a pas été téléchargé. Veuillez réessayer.'), 'error');
    } finally { setBusy(false); }
  };
  return (
    <Modal title={tr('Download PDF', 'Télécharger le PDF')} onClose={onClose}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); void download(); }}>
        <label className="field">{tr('File name', 'Nom du fichier')}<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
        <label className="field">{tr('Paper size', 'Format du papier')}<select value={paper} onChange={(e) => setPaper(e.target.value as Design['paper'])}><option value="A4">A4</option><option value="LETTER">{tr('US Letter', 'Lettre US')}</option></select></label>
        {user && <label className="check"><input type="checkbox" checked={send} onChange={(e) => setSend(e.target.checked)} />{tr(`Also email it to ${user.email}`, `L’envoyer aussi à ${user.email}`)}</label>}
        {!user && supabase && <p className="muted"><Link to="/login">{tr('Sign in', 'Connectez-vous')}</Link> {tr('to also receive your CV by email.', 'pour recevoir aussi votre CV par e-mail.')}</p>}
        <button className="btn primary" disabled={busy}>{busy ? <span className="spinner small" /> : <Download size={16} />}{busy ? tr('Creating PDF…', 'Création du PDF…') : tr('Download', 'Télécharger')}</button>
      </form>
    </Modal>
  );
}
