import { ArrowRight, Download, LayoutTemplate, Lock } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AnimatedContent from '../../components/animations/AnimatedContent/AnimatedContent';
import BlurText from '../../components/animations/BlurText/BlurText';
import ClickSpark from '../../components/animations/ClickSpark/ClickSpark';
import Magnet from '../../components/animations/Magnet/Magnet';
import ShinyText from '../../components/animations/ShinyText/ShinyText';
import logo from '../../brand/logo.png';
import { tr } from '../../i18n';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Features, HowItWorks } from './depots';
import Folio from '../../components/folio/Folio';
import Shelf from './Shelf';

const content = () => ({
  headline: tr('Build a Professional CV That Gets You Noticed.', 'Créez un CV professionnel qui vous fait remarquer.'),
  reasons: [
    [Lock, tr('Your data stays with you', 'Vos données restent chez vous'), tr('CVs stay in this browser unless you sign in to save them to your account.', 'Vos CV restent dans ce navigateur, sauf si vous vous connectez pour les enregistrer dans votre compte.')],
    [Download, tr('No watermark', 'Sans filigrane'), tr('The PDF contains your content and nothing else.', 'Le PDF contient votre contenu et rien d’autre.')],
    [LayoutTemplate, tr('One profile, many versions', 'Un profil, plusieurs versions'), tr('Duplicate a CV and tailor it to each job application.', 'Dupliquez un CV et adaptez-le à chaque candidature.')],
  ] as const,
  quotes: [
    [tr('I switched templates three times and never lost a line.', 'J’ai changé trois fois de modèle sans perdre une seule ligne.'), tr('Sample student', 'Étudiant fictif')],
    [tr('The checklist reminded me to add my achievements.', 'La liste de contrôle m’a rappelé d’ajouter mes réalisations.'), tr('Sample job seeker', 'Candidat fictif')],
    [tr('I keep one version for each kind of role.', 'Je garde une version pour chaque type de poste.'), tr('Sample engineer', 'Ingénieur fictif')],
  ],
  faq: [
    [tr('Is my CV uploaded anywhere?', 'Mon CV est-il envoyé quelque part\u00a0?'), tr('Only if you sign in. Without an account it stays in your browser. Signed in, it is saved to your account, and a PDF you ask to receive is sent through our email service.', 'Seulement si vous vous connectez. Sans compte, il reste dans votre navigateur. Connecté, il est enregistré dans votre compte, et le PDF que vous demandez à recevoir passe par notre service d’e-mail.')],
    [tr('Are the CVs ATS-friendly?', 'Les CV sont-ils compatibles ATS\u00a0?'), tr('Templates marked ATS use one column and standard headings. No tool can promise how a specific employer system reads a file.', 'Les modèles marqués ATS utilisent une seule colonne et des titres standards. Aucun outil ne peut garantir la façon dont le logiciel d’un employeur lira un fichier.')],
    [tr('Can I use a photo?', 'Puis-je mettre une photo\u00a0?'), tr('Some templates support one. You can hide it at any time.', 'Certains modèles le permettent. Vous pouvez la masquer à tout moment.')],
    [tr('What happens if I clear my browser?', 'Que se passe-t-il si je vide mon navigateur\u00a0?'), tr('CVs saved only in the browser are removed, so sign in or use Back up all in My CVs.', 'Les CV enregistrés seulement dans le navigateur sont supprimés\u00a0: connectez-vous ou utilisez «\u00a0Tout sauvegarder\u00a0» dans «\u00a0Mes CV\u00a0».')],
  ],
});

export default function Home() {
  const reduce = useReducedMotion();
  const location = useLocation();
  const { headline, reasons, quotes, faq } = content();

  useEffect(() => {
    const id = (location.state as { section?: string } | null)?.section;
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }, [location.state, reduce]);

  const reveal = (node: ReactNode) => (reduce ? node : <AnimatedContent distance={32} duration={0.6}>{node}</AnimatedContent>);
  return (
    <>
      <section className="hero">
        <span className="giant left" aria-hidden="true">{tr('RÉSUMÉ', 'VITAE')}</span>
        <span className="giant right" aria-hidden="true">CV·CRAFT</span>
        <div className="hero-copy">
          <p className="kicker lbl"><ShinyText text={tr('Free, private, no sign-up needed', 'Gratuit, privé, sans inscription')} color="var(--muted)" shineColor="var(--accent)" disabled={reduce} /></p>
          <h1 aria-label={headline}>{reduce ? headline : <span aria-hidden="true"><BlurText text={headline} delay={60} /></span>}</h1>
          <p className="lead">{tr('Create a beautiful, ATS-friendly resume in minutes. Choose a template, customize your information and download your CV.', 'Créez en quelques minutes un beau CV compatible ATS. Choisissez un modèle, saisissez vos informations et téléchargez votre CV.')}</p>
          <div className="row hero-actions">
            <Magnet disabled={reduce} padding={40} magnetStrength={6}>
              <ClickSpark sparkColor="#1f3fb0" disabled={reduce}><Link to="/builder" className="btn primary big">{tr('Create My CV', 'Créer mon CV')} <ArrowRight size={17} /></Link></ClickSpark>
            </Magnet>
            <Link to="/templates" className="btn big">{tr('Explore Templates', 'Voir les modèles')}</Link>
          </div>
        </div>
        <Shelf />
      </section>

      <Folio />
      <HowItWorks />
      <Features />
      {reveal(
        <section className="wrap block">
          <h2>{tr('Why choose CVCraft', 'Pourquoi choisir CVCraft')}</h2>
          <div className="grid three">{reasons.map(([Icon, t, d]) => <div key={t} className="card"><Icon size={20} className="accent" /><h3>{t}</h3><p>{d}</p></div>)}</div>
        </section>,
      )}
      <section className="wrap block">
        <h2>{tr('What using it can look like', 'À quoi ressemble son utilisation')}</h2>
        <p className="muted">{tr('Sample testimonials written for demonstration. They are not from real users.', 'Témoignages fictifs rédigés à titre d’exemple. Ils ne proviennent pas d’utilisateurs réels.')}</p>
        <div className="grid three">{quotes.map(([q, who]) => <figure key={who} className="card"><blockquote>{tr(`“${q}”`, `«\u00a0${q}\u00a0»`)}</blockquote><figcaption className="muted">{who} {tr('(sample)', '(exemple)')}</figcaption></figure>)}</div>
      </section>
      <section className="wrap block faq">
        <h2>{tr('Frequently asked questions', 'Questions fréquentes')}</h2>
        {faq.map(([q, a]) => <details key={q} className="card"><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="wrap block">
        <div className="cta"><h2>{tr('Your next application starts here', 'Votre prochaine candidature commence ici')}</h2><Link to="/builder" className="btn big">{tr('Build My CV', 'Créer mon CV')}</Link></div>
      </section>
      <footer className="footer">
        <div className="wrap row between">
          <span className="foot-brand"><img className="logo" src={logo} alt="" width={28} height={28} /><strong>CVCraft</strong> · {tr('CV and resume builder', 'Créateur de CV')}</span>
          <span className="row"><Link to="/templates">{tr('Templates', 'Modèles')}</Link><Link to="/dashboard">{tr('My CVs', 'Mes CV')}</Link><Link to="/builder">{tr('Builder', 'Éditeur')}</Link><a href="https://cvcraft-plum.vercel.app/privacy.html" target="_blank" rel="noreferrer">{tr('Privacy', 'Confidentialité')}</a></span>
        </div>
      </footer>
    </>
  );
}
