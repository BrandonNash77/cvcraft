import { Document } from '@react-pdf/renderer';
import type { ComponentType } from 'react';
import type { CVDocument } from '../../types/cv';
import './fonts';
import { readable, type TemplateProps } from './parts';
import Corporate from './Corporate';
import Executive from './Executive';
import Business from './Business';
import Management from './Management';
import Minimal from './Minimal';
import Contemporary from './Contemporary';
import Elegant from './Elegant';
import TwoColumn from './TwoColumn';
import Designer from './Designer';
import Portfolio from './Portfolio';
import Colorful from './Colorful';
import Visual from './Visual';
import Academic from './Academic';
import Researcher from './Researcher';
import Graduate from './Graduate';
import Student from './Student';

const COMPONENTS: Record<string, ComponentType<TemplateProps>> = {
  corporate: Corporate, executive: Executive, business: Business, management: Management, minimal: Minimal, contemporary: Contemporary, elegant: Elegant, twocolumn: TwoColumn, designer: Designer, portfolio: Portfolio, colorful: Colorful, visual: Visual, academic: Academic, researcher: Researcher, graduate: Graduate, student: Student,
};

export function CVPdf({ cv }: { cv: CVDocument }) {
  const Template = COMPONENTS[cv.design.templateId] ?? Corporate;
  return (
    <Document title={cv.name} author={cv.data.personal.fullName}>
      <Template data={cv.data} design={{ ...cv.design, secondary: readable(cv.design.secondary) }} />
    </Document>
  );
}
