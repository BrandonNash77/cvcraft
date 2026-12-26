import { ArrowRight, Download, LayoutTemplate, Lock } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AnimatedContent from '../../components/animations/AnimatedContent/AnimatedContent';
import BlurText from '../../components/animations/BlurText/BlurText';
import ClickSpark from '../../components/animations/ClickSpark/ClickSpark';
import Magnet from '../../components/animations/Magnet/Magnet';
import ShinyText from '../../components/animations/ShinyText/ShinyText';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Features, HowItWorks } from './depots';
import Folio from '../../components/folio/Folio';
import Shelf from './Shelf';

const HEADLINE = 'Build a Professional CV That Gets You Noticed.';
const REASONS = [
  [Lock, 'Your data stays with you', 'CVs are stored in this browser unless you turn on a cloud account.'],
  [Download, 'No watermark', 'The PDF contains your content and nothing else.'],
  [LayoutTemplate, 'One profile, many versions', 'Duplicate a CV and tailor it to each job application.'],
] as const;
const QUOTES = [
  ['I switched templates three times and never lost a line.', 'Sample student'],
  ['The checklist reminded me to add my achievements.', 'Sample job seeker'],
  ['I keep one version for each kind of role.', 'Sample engineer'],
];
const FAQ = [
  ['Is my CV uploaded anywhere?', 'No. It is saved in your browser. Cloud backup only happens if the site owner configures accounts and you choose to use it.'],
  ['Are the CVs ATS-friendly?', 'Templates marked ATS use one column and standard headings. No tool can promise how a specific employer system reads a file.'],
  ['Can I use a photo?', 'Some templates support one. You can hide it at any time.'],
  ['What happens if I clear my browser?', 'Saved CVs are removed, so export a JSON backup from My CVs.'],
];

export default function Home() {
  const reduce = useReducedMotion();
  const location = useLocation();

  useEffect(() => {
    const id = (location.state as { section?: string } | null)?.section;
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }, [location.state, reduce]);

  const reveal = (node: ReactNode) => (reduce ? node : <AnimatedContent distance={32} duration={0.6}>{node}</AnimatedContent>);
  return (
    <>
      <section className="hero">
        <span className="giant left" aria-hidden="true">RÉSUMÉ</span>
        <span className="giant right" aria-hidden="true">CV·CRAFT</span>
        <div className="hero-copy">
          <p className="kicker lbl"><ShinyText text="Free, private, no sign-up needed" color="var(--muted)" shineColor="var(--accent)" disabled={reduce} /></p>
          <h1 aria-label={HEADLINE}>{reduce ? HEADLINE : <span aria-hidden="true"><BlurText text={HEADLINE} delay={60} /></span>}</h1>
          <p className="lead">Create a beautiful, ATS-friendly resume in minutes. Choose a template, customize your information and download your CV.</p>
          <div className="row hero-actions">
            <Magnet disabled={reduce} padding={40} magnetStrength={6}>
              <ClickSpark sparkColor="#1f3fb0" disabled={reduce}><Link to="/builder" className="btn primary big">Create My CV <ArrowRight size={17} /></Link></ClickSpark>
            </Magnet>
            <Link to="/templates" className="btn big">Explore Templates</Link>
          </div>
        </div>
        <Shelf />
      </section>

      <Folio />
      <HowItWorks />
      <Features />
      {reveal(
        <section className="wrap block">
          <h2>Why choose CVCraft</h2>
          <div className="grid three">{REASONS.map(([Icon, t, d]) => <div key={t} className="card"><Icon size={20} className="accent" /><h3>{t}</h3><p>{d}</p></div>)}</div>
        </section>,
      )}
      <section className="wrap block">
        <h2>What using it can look like</h2>
        <p className="muted">Sample testimonials written for demonstration. They are not from real users.</p>
        <div className="grid three">{QUOTES.map(([q, who]) => <figure key={who} className="card"><blockquote>“{q}”</blockquote><figcaption className="muted">{who} (sample)</figcaption></figure>)}</div>
      </section>
      <section className="wrap block faq">
        <h2>Frequently asked questions</h2>
        {FAQ.map(([q, a]) => <details key={q} className="card"><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="wrap block">
        <div className="cta"><h2>Your next application starts here</h2><Link to="/builder" className="btn big">Build My CV</Link></div>
      </section>
      <footer className="footer">
        <div className="wrap row between">
          <span><strong>CVCraft</strong> · CV and resume builder</span>
          <span className="row"><Link to="/templates">Templates</Link><Link to="/dashboard">My CVs</Link><Link to="/builder">Builder</Link></span>
        </div>
      </footer>
    </>
  );
}
