import { Eye, EyeOff } from 'lucide-react';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { tr } from '../../i18n';

/** The account service answers in English, so its messages are translated or replaced. */
export function serviceError(message: string) {
  const known: [RegExp, string, string][] = [
    [/invalid login credentials/i, 'Wrong email or password.', 'E-mail ou mot de passe incorrect.'],
    [/email not confirmed/i, 'Confirm your email address first. Check your inbox.', 'Confirmez d’abord votre adresse e-mail. Consultez votre boîte de réception.'],
    [/already registered/i, 'An account already exists with this email.', 'Un compte existe déjà avec cet e-mail.'],
    [/rate limit|too many|security purposes/i, 'Too many attempts. Wait a minute and try again.', 'Trop de tentatives. Patientez une minute puis réessayez.'],
    [/different from the old/i, 'Choose a password you have not used here.', 'Choisissez un mot de passe différent de l’ancien.'],
    [/password/i, 'Choose a stronger password.', 'Choisissez un mot de passe plus sûr.'],
    [/fetch|network/i, 'Cannot reach the server. Check your connection.', 'Connexion au serveur impossible. Vérifiez votre réseau.'],
  ];
  const hit = known.find(([re]) => re.test(message));
  return hit ? tr(hit[1], hit[2]) : tr('Something went wrong. Please try again.', 'Une erreur est survenue. Veuillez réessayer.');
}

export function PasswordField({ label, error, ...input }: { label: string; error?: string } & ComponentProps<'input'>) {
  const [show, setShow] = useState(false);
  return (
    <div className="password">
      <label className="field">{label}<input {...input} type={show ? 'text' : 'password'} aria-invalid={!!error} />{error && <span className="error">{error}</span>}</label>
      <button type="button" className="icon-btn" aria-pressed={show} aria-label={tr('Show password', 'Afficher le mot de passe')} onClick={() => setShow(!show)}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
    </div>
  );
}

export const Panel = ({ children }: { children: ReactNode }) => <div className="wrap narrow block"><div className="card stack">{children}</div></div>;

export const NotSetUp = ({ title }: { title: string }) => (
  <Panel>
    <h1>{title}</h1>
    <p>{tr('Cloud accounts are not set up on this copy of CVCraft, so there is no account to use yet. You can use every editing and export feature without one; your CVs are saved in this browser.', 'Les comptes en ligne ne sont pas activés sur cette version de CVCraft. Toutes les fonctions d’édition et d’export sont disponibles sans compte\u00a0; vos CV sont enregistrés dans ce navigateur.')}</p>
    <p className="muted">{tr('Site owner: add the Supabase keys described in the README to turn accounts on.', 'Propriétaire du site\u00a0: ajoutez les clés Supabase décrites dans le README pour activer les comptes.')}</p>
    <Link to="/builder" className="btn primary">{tr('Continue without an account', 'Continuer sans compte')}</Link>
  </Panel>
);

export const Avatar = ({ src, name }: { src: string; name: string }) => (
  <span className="avatar" aria-hidden="true">
    {(name.trim()[0] ?? '?').toUpperCase()}
    {src && <img src={src} alt="" referrerPolicy="no-referrer" onError={(e) => e.currentTarget.remove()} />}
  </span>
);
