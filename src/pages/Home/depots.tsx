import { Link } from 'react-router-dom';
import Depot, { type DepotItem } from '../../components/depot/Depot';
import type { Drop } from '../../components/depot/scene';

const NAVY = '#1f2e5c', MUSTARD = '#e0a93b', IVORY = '#f2ebdd', SKY = '#8fc3e6', WHITE = '#ffffff';
const go = (to: string, text: string) => <Link className="depot-action" to={to}>{text}</Link>;

const STEPS: DepotItem[] = [
  { id: 'details', name: 'step 1, add your details', label: ['ADD', 'DETAILS'], color: IVORY, ink: NAVY, size: 'std', pos: [400, 592, 34], rot: [0.22, -0.46, 0.22],
    eyebrow: '01 / DETAILS', title: <>Add your <em>details.</em></>, body: 'Fill in each section at your own pace. Everything saves in this browser.' },
  { id: 'template', name: 'step 2, pick a template', label: ['PICK A', 'TEMPLATE'], color: NAVY, ink: WHITE, size: 'hero', pos: [738, 620, 0], rot: [0.14, 0.06, 0],
    eyebrow: '02 / TEMPLATE', title: <>Pick a <em>template.</em></>, body: 'Switch between 16 layouts without retyping anything.', action: go('/templates', 'See templates') },
  { id: 'download', name: 'step 3, download the PDF', label: ['GET THE', 'PDF'], color: MUSTARD, ink: WHITE, size: 'std', pos: [1082, 594, 28], rot: [0.22, -0.34, -0.3],
    eyebrow: '03 / DOWNLOAD', title: <>Download the <em>PDF.</em></>, body: 'Selectable, searchable text on A4 or US Letter.', action: go('/builder', 'Start my CV') },
];

const FEATURES: DepotItem[] = [
  { id: 'ats', name: 'ATS checklist', label: ['ATS', 'CHECK'], color: IVORY, ink: NAVY, size: 'std', pos: [352, 575, 34], rot: [0.22, -0.52, 0.27],
    eyebrow: '04 / ATS CHECK', title: <>Check the <em>basics.</em></>, body: 'Check headings, contacts and job keywords.' },
  { id: 'preview', name: 'live preview', label: ['LIVE', 'PREVIEW'], color: NAVY, ink: WHITE, size: 'hero', pos: [676, 620, 0], rot: [0.14, 0.06, 0],
    eyebrow: '01 / PREVIEW', title: <>True live <em>preview.</em></>, body: 'The preview draws the actual PDF you will download.' },
  { id: 'layouts', name: '16 layouts', label: ['16', 'LAYOUTS'], color: MUSTARD, ink: WHITE, size: 'cube', pos: [560, 500, -6], rot: [0.16, 0.2, 0],
    eyebrow: '02 / LAYOUTS', title: <>16 distinct <em>layouts.</em></>, body: 'Professional, modern, creative and academic.' },
  { id: 'design', name: 'design controls', label: ['DESIGN'], color: SKY, ink: WHITE, size: 'cube', pos: [556, 410, -14], rot: [0.18, 0.14, 0],
    eyebrow: '03 / DESIGN', title: <>Design <em>controls.</em></>, body: 'Colours, fonts, spacing, margins and section order.' },
  { id: 'writing', name: 'writing help', label: ['WRITING', 'HELP'], color: SKY, ink: WHITE, size: 'std', pos: [792, 474, -40], rot: [0.24, -0.2, -0.4],
    eyebrow: '05 / WRITING', title: <>Writing <em>help.</em></>, body: 'Tidy wording without inventing anything.' },
  { id: 'backups', name: 'backups', label: ['BACKUPS'], color: NAVY, ink: WHITE, size: 'std', pos: [1000, 592, 28], rot: [0.22, -0.4, -0.4],
    eyebrow: '06 / BACKUPS', title: <>Safe <em>backups.</em></>, body: 'Export and restore your data as JSON.' },
];

const DROPS: Drop[] = [
  { lift: 'layouts', id: 'design', by: 90 },
  { lift: 'preview', id: 'layouts', by: 194 },
  { lift: 'preview', id: 'design', by: 194 },
  { lift: 'preview', id: 'writing', by: 126, rz: 0.3, rx: -0.05 },
];

export const HowItWorks = () => <Depot id="how" word="HOW IT WORKS" heading="How it works" eyebrow="CVCraft depot · 3 steps" items={STEPS} />;
export const Features = () => <Depot id="features" word="FEATURES" heading="Features" eyebrow="CVCraft depot · 6 features" items={FEATURES} drops={DROPS} />;
