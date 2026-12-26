import { Download } from 'lucide-react';
import { useState } from 'react';
import { tr } from '../../i18n';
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
  const download = async () => {
    if (!cv.data.personal.fullName.trim()) return toast(tr('Add your full name before downloading.', 'Ajoutez votre nom complet avant de télécharger.'), 'error');
    setBusy(true);
    try {
      await saveFile(`${fileName(name)}.pdf`, await renderPdf({ ...cv, design: { ...cv.design, paper } }));
      onPaper?.(paper);
      toast(tr('PDF ready', 'PDF prêt'));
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
        <button className="btn primary" disabled={busy}>{busy ? <span className="spinner small" /> : <Download size={16} />}{busy ? tr('Creating PDF…', 'Création du PDF…') : tr('Download', 'Télécharger')}</button>
      </form>
    </Modal>
  );
}
