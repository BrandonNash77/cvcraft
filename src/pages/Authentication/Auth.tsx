import type { Provider } from '@supabase/supabase-js';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { tr } from '../../i18n';
import { authSettings, siteUrl, supabase } from '../../services/supabase';
import { syncNow, useSync } from '../../services/sync';
import { deleteAccount, signOut, useAuth } from '../../store/useAuth';
import { toast } from '../../store/useToast';
import { NEXT } from './AccountSession';
import { Avatar, NotSetUp, Panel, PasswordField, serviceError } from './shared';

const schema = (signup: boolean) => {
  const short = tr('Use at least 8 characters', 'Utilisez au moins 8 caractères');
  return z.object({
    name: z.string().trim().max(80).optional(),
    email: z.email(tr('Enter a valid email', 'Saisissez une adresse e-mail valide')),
    password: z.string().min(signup ? 8 : 1, signup ? short : tr('Enter your password', 'Saisissez votre mot de passe')).max(72, tr('Use at most 72 characters', '72 caractères au maximum')),
    confirm: z.string().optional(),
  }).refine((v) => !signup || v.password === v.confirm, { path: ['confirm'], message: tr('The passwords do not match', 'Les mots de passe ne correspondent pas') });
};
type Values = z.infer<ReturnType<typeof schema>>;

const remember = () => { try { sessionStorage.setItem(NEXT, '/dashboard'); } catch { /* storage unavailable */ } };

function Account() {
  const user = useAuth((s) => s.user)!;
  const state = useSync((s) => s.state);
  const [leaving, setLeaving] = useState(false);
  const leave = async () => {
    setLeaving(true);
    const done = await signOut(() => window.confirm(tr('Your latest changes could not be saved to your account. Sign out and lose them?', 'Vos dernières modifications n’ont pas pu être enregistrées dans votre compte. Vous déconnecter et les perdre\u00a0?')));
    if (done) toast(tr('You are signed out', 'Vous êtes déconnecté'));
    else setLeaving(false);
  };
  const erase = async () => {
    if (!window.confirm(tr('Delete your account and every CV saved in it? This cannot be undone.', 'Supprimer votre compte et tous les CV enregistrés\u00a0? Cette action est irréversible.'))) return;
    setLeaving(true);
    if (await deleteAccount()) toast(tr('Your account was deleted', 'Votre compte a été supprimé'));
    else { setLeaving(false); toast(tr('Could not delete the account. Try again.', 'Impossible de supprimer le compte. Réessayez.'), 'error'); }
  };
  return (
    <Panel>
      <h1>{tr('My account', 'Mon compte')}</h1>
      <div className="who"><Avatar src={user.avatar} name={user.name || user.email} /><p>{user.name && <><strong>{user.name}</strong><br /></>}{user.email}</p></div>
      <p className="muted" role="status">{state === 'syncing' ? tr('Saving your CVs…', 'Enregistrement de vos CV…') : state === 'error' ? tr('Your CVs could not be saved to your account. Check your connection.', 'Vos CV n’ont pas pu être enregistrés dans votre compte. Vérifiez votre connexion.') : tr('Your CVs are saved to your account. PDFs you download can also be emailed to you.', 'Vos CV sont enregistrés dans votre compte. Les PDF téléchargés peuvent aussi vous être envoyés par e-mail.')}</p>
      <Link to="/builder" className="btn primary">{tr('Go to the editor', 'Aller à l’éditeur')}</Link>
      <Link to="/dashboard" className="btn">{tr('My CVs', 'Mes CV')}</Link>
      <button className="btn" disabled={state === 'syncing'} onClick={() => void syncNow()}>{tr('Sync now', 'Synchroniser')}</button>
      <button className="btn danger-text" disabled={leaving} onClick={() => void leave()}>{tr('Sign out', 'Se déconnecter')}</button>
      <button className="link danger-text" disabled={leaving} onClick={() => void erase()}>{tr('Delete my account', 'Supprimer mon compte')}</button>
    </Panel>
  );
}

function Form({ signup }: { signup: boolean }) {
  const [settings, setSettings] = useState<Awaited<ReturnType<typeof authSettings>>>();
  const [opening, setOpening] = useState<Provider | null>(null);
  const [byEmail, setByEmail] = useState(false);
  const { google = false, facebook = false, instant = false } = settings ?? {};
  const social = google || facebook;
  const [sentTo, setSentTo] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema(signup)) });
  const title = signup ? tr('Sign up', 'S’inscrire') : tr('Log in', 'Se connecter');
  useEffect(() => { void authSettings().then(setSettings); }, []);
  // Coming back with the browser's Back button must not leave the buttons spinning.
  useEffect(() => {
    const reset = () => setOpening(null);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const withProvider = async (provider: Provider) => {
    remember();
    setOpening(provider);
    const { error } = await supabase!.auth.signInWithOAuth({ provider, options: { redirectTo: siteUrl(), queryParams: provider === 'google' ? { prompt: 'select_account' } : undefined } });
    if (error) { setOpening(null); toast(serviceError(error.message), 'error'); }
  };
  const providerButton = (provider: Provider, label: string) => (
    <button type="button" className={`btn big social ${provider}`} disabled={!!opening} aria-busy={opening === provider} onClick={() => void withProvider(provider)}>
      {opening === provider ? <span className="spinner small" aria-hidden="true" /> : <span className="mark" aria-hidden="true">{provider === 'google' ? 'G' : 'f'}</span>}
      {label}
    </button>
  );

  const submit = async ({ name, email, password }: Values) => {
    remember();
    const create = () => supabase!.auth.signUp({ email, password, options: { data: { full_name: name ?? '' }, emailRedirectTo: siteUrl() } });
    let { data, error } = signup ? await create() : await supabase!.auth.signInWithPassword({ email, password });
    // Where no confirmation is needed, logging in with a new address opens the account straight away.
    if (!signup && instant && password.length >= 8 && /invalid login credentials/i.test(error?.message ?? '')) {
      const made = await create();
      if (!made.error && made.data.session) {
        toast(tr(`New account created for ${email}`, `Nouveau compte créé pour ${email}`));
        return;
      }
      if (made.error && !/already registered/i.test(made.error.message)) error = made.error;
    }
    if (error) return toast(serviceError(error.message), 'error');
    if (!data.session) setSentTo(email);
  };

  if (sentTo)
    return (
      <Panel>
        <h1>{tr('Check your email', 'Consultez vos e-mails')}</h1>
        <p>{tr(`If ${sentTo} is new here, we have sent it a confirmation link. Open it to finish signing up.`, `Si ${sentTo} n’a pas encore de compte, nous lui avons envoyé un lien de confirmation. Ouvrez-le pour terminer l’inscription.`)}</p>
        <p className="muted">{tr('Look in spam too. Already have an account? Log in instead.', 'Regardez aussi dans les indésirables. Vous avez déjà un compte\u00a0? Connectez-vous.')}</p>
        <Link to="/login" className="btn primary" onClick={() => setSentTo('')}>{tr('Log in', 'Se connecter')}</Link>
      </Panel>
    );

  return (
    <Panel>
      <h1>{title}</h1>
      <p className="muted">{tr('Save your CVs to your account and receive them by email.', 'Enregistrez vos CV dans votre compte et recevez-les par e-mail.')}</p>
      {!signup && instant && <p>{tr('New here? Enter your email and choose a password of 8 characters or more. We create your account straight away.', 'Nouveau ici\u00a0? Saisissez votre e-mail et choisissez un mot de passe d’au moins 8 caractères. Votre compte est créé immédiatement.')}</p>}
      {!settings ? <div className="center"><span className="spinner" aria-label={tr('Loading', 'Chargement')} /></div> : social && <>
        {google && providerButton('google', tr('Continue with Google', 'Continuer avec Google'))}
        {facebook && providerButton('facebook', tr('Continue with Facebook', 'Continuer avec Facebook'))}
        {!byEmail && <button type="button" className="btn big social" disabled={!!opening} onClick={() => setByEmail(true)}><span className="mark" aria-hidden="true">@</span>{tr('Continue with email', 'Continuer avec un e-mail')}</button>}
        {byEmail && <p className="or">{tr('or', 'ou')}</p>}
      </>}
      {settings && (!social || byEmail) && <>
      <form className="stack" onSubmit={handleSubmit(submit)} noValidate>
        {signup && <label className="field">{tr('Full name', 'Nom complet')}<input autoComplete="name" {...register('name')} /></label>}
        <label className="field">{tr('Email', 'E-mail')}<input type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />{errors.email && <span className="error">{errors.email.message}</span>}</label>
        <PasswordField label={tr('Password', 'Mot de passe')} autoComplete={signup ? 'new-password' : 'current-password'} error={errors.password?.message} {...register('password')} />
        {signup && <PasswordField label={tr('Confirm password', 'Confirmer le mot de passe')} autoComplete="new-password" error={errors.confirm?.message} {...register('confirm')} />}
        {!signup && <Link to="/forgot">{tr('Forgot your password?', 'Mot de passe oublié\u00a0?')}</Link>}
        <button className="btn primary" disabled={isSubmitting} aria-busy={isSubmitting}>{isSubmitting && <span className="spinner small" aria-hidden="true" />}{title}</button>
      </form>
      </>}
      <Link to={signup ? '/login' : '/signup'}>{signup ? tr('I already have an account', 'J’ai déjà un compte') : tr('Create an account', 'Créer un compte')}</Link>
      <small className="muted">{tr('By continuing you accept how we handle your data:', 'En continuant, vous acceptez notre traitement des données :')} <a href="https://cvcraft-plum.vercel.app/privacy.html" target="_blank" rel="noreferrer">{tr('Privacy', 'Confidentialité')}</a></small>
    </Panel>
  );
}

export default function Auth({ mode }: { mode: 'login' | 'signup' }) {
  const { user, ready } = useAuth();
  if (!supabase) return <NotSetUp title={mode === 'login' ? tr('Log in', 'Se connecter') : tr('Sign up', 'S’inscrire')} />;
  if (!ready) return <div className="center"><span className="spinner" aria-label={tr('Loading', 'Chargement')} /></div>;
  return user ? <Account /> : <Form key={mode} signup={mode === 'signup'} />;
}
