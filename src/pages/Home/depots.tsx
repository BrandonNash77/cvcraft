import { tr } from '../../i18n';
import { Link } from 'react-router-dom';
import Depot, { type DepotItem } from '../../components/depot/Depot';
import type { Drop } from '../../components/depot/scene';

const NAVY = '#1f2e5c', MUSTARD = '#e0a93b', IVORY = '#f2ebdd', SKY = '#8fc3e6', WHITE = '#ffffff';
const go = (to: string, text: string) => <Link className="depot-action" to={to}>{text}</Link>;

const steps = (): DepotItem[] => [
  { id: 'details', name: tr('step 1, add your details', 'étape 1, saisir vos informations'), label: tr(['ADD', 'DETAILS'], ['VOS', 'INFOS']), color: IVORY, ink: NAVY, size: 'std', pos: [400, 592, 34], rot: [0.22, -0.46, 0.22],
    eyebrow: tr('01 / DETAILS', '01 / INFOS'), title: tr(<>Add your <em>details.</em></>, <>Vos <em>informations.</em></>), body: tr('Fill in each section at your own pace. Everything saves as you type.', 'Remplissez chaque rubrique à votre rythme. Tout est enregistré au fur et à mesure.') },
  { id: 'template', name: tr('step 2, pick a template', 'étape 2, choisir un modèle'), label: tr(['PICK A', 'TEMPLATE'], ['CHOISIR', 'UN MODÈLE']), color: NAVY, ink: WHITE, size: 'hero', pos: [738, 620, 0], rot: [0.14, 0.06, 0],
    eyebrow: tr('02 / TEMPLATE', '02 / MODÈLE'), title: tr(<>Pick a <em>template.</em></>, <>Choisir un <em>modèle.</em></>), body: tr('Switch between 16 layouts without retyping anything.', 'Changez parmi 16 modèles sans rien ressaisir.'), action: go('/templates', tr('See templates', 'Voir les modèles')) },
  { id: 'download', name: tr('step 3, download the PDF', 'étape 3, télécharger le PDF'), label: tr(['GET THE', 'PDF'], ['LE', 'PDF']), color: MUSTARD, ink: WHITE, size: 'std', pos: [1082, 594, 28], rot: [0.22, -0.34, -0.3],
    eyebrow: tr('03 / DOWNLOAD', '03 / TÉLÉCHARGEMENT'), title: tr(<>Download the <em>PDF.</em></>, <>Télécharger le <em>PDF.</em></>), body: tr('Selectable, searchable text on A4 or US Letter.', 'Texte sélectionnable, au format A4 ou Lettre US.'), action: go('/builder', tr('Start my CV', 'Commencer mon CV')) },
];

const features = (): DepotItem[] => [
  { id: 'ats', name: tr('ATS checklist', 'contrôle ATS'), label: tr(['ATS', 'CHECK'], ['TEST', 'ATS']), color: IVORY, ink: NAVY, size: 'std', pos: [352, 575, 34], rot: [0.22, -0.52, 0.27],
    eyebrow: tr('04 / ATS CHECK', '04 / CONTRÔLE ATS'), title: tr(<>Check the <em>basics.</em></>, <>Vérifier <em>l’essentiel.</em></>), body: tr('Check headings, contacts and job keywords.', 'Vérifiez titres, coordonnées et mots-clés.') },
  { id: 'preview', name: tr('live preview', 'aperçu en direct'), label: tr(['LIVE', 'PREVIEW'], ['APERÇU', 'DIRECT']), color: NAVY, ink: WHITE, size: 'hero', pos: [676, 620, 0], rot: [0.14, 0.06, 0],
    eyebrow: tr('01 / PREVIEW', '01 / APERÇU'), title: tr(<>True live <em>preview.</em></>, <>Un vrai <em>aperçu.</em></>), body: tr('The preview draws the actual PDF you will download.', 'L’aperçu affiche le PDF que vous téléchargerez.') },
  { id: 'layouts', name: tr('16 layouts', '16 modèles'), label: tr(['16', 'LAYOUTS'], ['16', 'MODÈLES']), color: MUSTARD, ink: WHITE, size: 'cube', pos: [560, 500, -6], rot: [0.16, 0.2, 0],
    eyebrow: tr('02 / LAYOUTS', '02 / MODÈLES'), title: tr(<>16 distinct <em>layouts.</em></>, <>16 <em>modèles.</em></>), body: tr('Professional, modern, creative and academic.', 'Professionnels, modernes, créatifs, académiques.') },
  { id: 'design', name: tr('design controls', 'réglages de style'), label: tr(['DESIGN'], ['STYLE']), color: SKY, ink: WHITE, size: 'cube', pos: [556, 410, -14], rot: [0.18, 0.14, 0],
    eyebrow: tr('03 / DESIGN', '03 / STYLE'), title: tr(<>Design <em>controls.</em></>, <>Réglages de <em>style.</em></>), body: tr('Colours, fonts, spacing, margins and section order.', 'Couleurs, polices, marges et ordre des rubriques.') },
  { id: 'writing', name: tr('writing help', 'aide à la rédaction'), label: tr(['WRITING', 'HELP'], ['AIDE À LA', 'RÉDACTION']), color: SKY, ink: WHITE, size: 'std', pos: [792, 474, -40], rot: [0.24, -0.2, -0.4],
    eyebrow: tr('05 / WRITING', '05 / RÉDACTION'), title: tr(<>Writing <em>help.</em></>, <>Aide à la <em>rédaction.</em></>), body: tr('Tidy wording without inventing anything.', 'Soigne la formulation sans rien inventer.') },
  { id: 'backups', name: tr('backups', 'sauvegardes'), label: tr(['BACKUPS'], ['COPIES']), color: NAVY, ink: WHITE, size: 'std', pos: [1000, 592, 28], rot: [0.22, -0.4, -0.4],
    eyebrow: tr('06 / BACKUPS', '06 / SAUVEGARDES'), title: tr(<>Safe <em>backups.</em></>, <>Copies de <em>sûreté.</em></>), body: tr('Back up your CVs to a file and restore them.', 'Sauvegardez vos CV dans un fichier et restaurez-les.') },
];

const DROPS: Drop[] = [
  { lift: 'layouts', id: 'design', by: 90 },
  { lift: 'preview', id: 'layouts', by: 194 },
  { lift: 'preview', id: 'design', by: 194 },
  { lift: 'preview', id: 'writing', by: 126, rz: 0.3, rx: -0.05 },
];

export const HowItWorks = () => <Depot id="how" word={tr('HOW IT WORKS', 'COMMENT ÇA MARCHE')} heading={tr('How it works', 'Comment ça marche')} eyebrow={tr('CVCraft depot · 3 steps', 'Dépôt CVCraft · 3 étapes')} items={steps()} />;
export const Features = () => <Depot id="features" word={tr('FEATURES', 'FONCTIONNALITÉS')} heading={tr('Features', 'Fonctionnalités')} eyebrow={tr('CVCraft depot · 6 features', 'Dépôt CVCraft · 6 fonctions')} items={features()} drops={DROPS} />;
