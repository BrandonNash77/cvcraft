import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { tr } from '../../i18n';
import { parseBackup } from '../../services/backup';
import { pullCVs, pushCVs, supabase } from '../../services/supabase';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';

const schema = () => z.object({
  email: z.email(tr('Enter a valid email', 'Saisissez une adresse e-mail valide')),
  password: z.string().min(8, tr('Use at least 8 characters', 'Utilisez au moins 8 caractères')),
});
type Values = z.infer<ReturnType<typeof schema>>;

/** The account service answers in English, so its messages are translated or replaced. */
const KNOWN: Record<string, string> = {
  'Invalid login credentials': 'E-mail ou mot de passe incorrect',
  'Email not confirmed': 'Adresse e-mail non confirmée',
  'User already registered': 'Un compte existe déjà avec cet e-mail',
  'Failed to fetch': 'Connexion au serveur impossible',
};
const serviceError = (message: string) =>
  tr(message, KNOWN[message] ?? (/[àâçéèêîôûœ’]/i.test(message) ? message : 'Une erreur est survenue. Veuillez réessayer.'));

export default function Auth({ mode }: { mode: 'login' | 'signup' }) {
  const [email, setEmail] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema()) });
  const title = mode === 'login' ? tr('Log in', 'Se connecter') : tr('Sign up', 'S’inscrire');

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabase)
    return (
      <div className="wrap narrow block"><div className="card stack">
        <h1>{title}</h1>
        <p>{tr('Cloud accounts are not set up on this copy of CVCraft, so there is no account to use yet. You can use every editing and export feature without one; your CVs are saved in this browser.', 'Les comptes en ligne ne sont pas activés sur cette version de CVCraft. Toutes les fonctions d’édition et d’export sont disponibles sans compte\u00a0; vos CV sont enregistrés dans ce navigateur.')}</p>
        <p className="muted">{tr('Site owner: add the Supabase keys described in the README to turn accounts on.', 'Propriétaire du site\u00a0: ajoutez les clés Supabase décrites dans le README pour activer les comptes.')}</p>
        <Link to="/builder" className="btn primary">{tr('Continue without an account', 'Continuer sans compte')}</Link>
      </div></div>
    );

  const submit = async ({ email: e, password }: Values) => {
    const { error, data } = mode === 'login'
      ? await supabase!.auth.signInWithPassword({ email: e, password })
      : await supabase!.auth.signUp({ email: e, password });
    if (error) return toast(serviceError(error.message), 'error');
    toast(data.session ? tr('You are logged in', 'Vous êtes connecté') : tr('Check your email to confirm your account', 'Consultez vos e-mails pour confirmer votre compte'));
  };
  const sync = async (direction: 'up' | 'down') => {
    try {
      if (direction === 'up') await pushCVs(useStore.getState().cvs);
      else {
        const cvs = await pullCVs();
        if (!cvs.length) return toast(tr('No cloud backup found.', 'Aucune sauvegarde en ligne trouvée.'), 'error');
        useStore.getState().addCVs(parseBackup(JSON.stringify({ app: 'cvcraft', cvs })));
      }
      toast(direction === 'up' ? tr('Backed up to the cloud', 'Sauvegarde en ligne effectuée') : tr('Cloud CVs added', 'CV en ligne ajoutés'));
    } catch (err) { toast(serviceError((err as Error).message), 'error'); }
  };

  return (
    <div className="wrap narrow block"><div className="card stack">
      {email ? (
        <>
          <h1>{tr('Your account', 'Votre compte')}</h1><p>{tr('Signed in as', 'Connecté en tant que')} {email}</p>
          <button className="btn primary" onClick={() => sync('up')}>{tr('Back up my CVs', 'Sauvegarder mes CV')}</button>
          <button className="btn" onClick={() => sync('down')}>{tr('Restore from cloud', 'Restaurer depuis le cloud')}</button>
          <button className="btn" onClick={() => supabase!.auth.signOut()}>{tr('Log out', 'Se déconnecter')}</button>
        </>
      ) : (
        <form className="stack" onSubmit={handleSubmit(submit)} noValidate>
          <h1>{title}</h1>
          <label className="field">{tr('Email', 'E-mail')}<input type="email" autoComplete="email" {...register('email')} />{errors.email && <span className="error">{errors.email.message}</span>}</label>
          <label className="field">{tr('Password', 'Mot de passe')}<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} {...register('password')} />{errors.password && <span className="error">{errors.password.message}</span>}</label>
          <button className="btn primary" disabled={isSubmitting}>{title}</button>
          <Link to={mode === 'login' ? '/signup' : '/login'}>{mode === 'login' ? tr('Create an account', 'Créer un compte') : tr('I already have an account', 'J’ai déjà un compte')}</Link>
        </form>
      )}
    </div></div>
  );
}
