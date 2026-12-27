import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { tr } from '../../i18n';
import { googleEnabled, siteUrl, supabase } from '../../services/supabase';
import { syncNow, useSync } from '../../services/sync';
import { signOut, useAuth } from '../../store/useAuth';
import { toast } from '../../store/useToast';
import { NEXT } from './AccountSession';
import { NotSetUp, Panel, PasswordField, serviceError } from './shared';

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

const remember = () => { try { sessionStorage.setItem(NEXT, '/builder'); } catch { /* storage unavailable */ } };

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
  return (
    <Panel>
      <h1>{tr('My account', 'Mon compte')}</h1>
      <p>{user.name && <><strong>{user.name}</strong><br /></>}{user.email}</p>
      <p className="muted" role="status">{state === 'syncing' ? tr('Saving your CVs…', 'Enregistrement de vos CV…') : state === 'error' ? tr('Your CVs could not be saved to your account. Check your connection.', 'Vos CV n’ont pas pu être enregistrés dans votre compte. Vérifiez votre connexion.') : tr('Your CVs are saved to your account. PDFs you download can also be emailed to you.', 'Vos CV sont enregistrés dans votre compte. Les PDF téléchargés peuvent aussi vous être envoyés par e-mail.')}</p>
      <Link to="/builder" className="btn primary">{tr('Go to the editor', 'Aller à l’éditeur')}</Link>
      <Link to="/dashboard" className="btn">{tr('My CVs', 'Mes CV')}</Link>
      <button className="btn" disabled={state === 'syncing'} onClick={() => void syncNow()}>{tr('Sync now', 'Synchroniser')}</button>
      <button className="btn danger-text" disabled={leaving} onClick={() => void leave()}>{tr('Sign out', 'Se déconnecter')}</button>
    </Panel>
  );
}

function Form({ signup }: { signup: boolean }) {
  const [google, setGoogle] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema(signup)) });
  const title = signup ? tr('Sign up', 'S’inscrire') : tr('Log in', 'Se connecter');
  useEffect(() => { void googleEnabled().then(setGoogle); }, []);

  const withGoogle = async () => {
    remember();
    const { error } = await supabase!.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: siteUrl(), queryParams: { prompt: 'select_account' } } });
    if (error) toast(serviceError(error.message), 'error');
  };

  const submit = async ({ name, email, password }: Values) => {
    remember();
    const { data, error } = signup
      ? await supabase!.auth.signUp({ email, password, options: { data: { full_name: name ?? '' }, emailRedirectTo: siteUrl() } })
      : await supabase!.auth.signInWithPassword({ email, password });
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
      {google && <>
        <button type="button" className="btn big google" onClick={() => void withGoogle()}><span aria-hidden="true">G</span>{tr('Continue with Google', 'Continuer avec Google')}</button>
        <p className="or">{tr('or', 'ou')}</p>
      </>}
      <form className="stack" onSubmit={handleSubmit(submit)} noValidate>
        {signup && <label className="field">{tr('Full name', 'Nom complet')}<input autoComplete="name" {...register('name')} /></label>}
        <label className="field">{tr('Email', 'E-mail')}<input type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />{errors.email && <span className="error">{errors.email.message}</span>}</label>
        <PasswordField label={tr('Password', 'Mot de passe')} autoComplete={signup ? 'new-password' : 'current-password'} error={errors.password?.message} {...register('password')} />
        {signup && <PasswordField label={tr('Confirm password', 'Confirmer le mot de passe')} autoComplete="new-password" error={errors.confirm?.message} {...register('confirm')} />}
        {!signup && <Link to="/forgot">{tr('Forgot your password?', 'Mot de passe oublié\u00a0?')}</Link>}
        <button className="btn primary" disabled={isSubmitting}>{title}</button>
      </form>
      <Link to={signup ? '/login' : '/signup'}>{signup ? tr('I already have an account', 'J’ai déjà un compte') : tr('Create an account', 'Créer un compte')}</Link>
    </Panel>
  );
}

export default function Auth({ mode }: { mode: 'login' | 'signup' }) {
  const { user, ready } = useAuth();
  if (!supabase) return <NotSetUp title={mode === 'login' ? tr('Log in', 'Se connecter') : tr('Sign up', 'S’inscrire')} />;
  if (!ready) return <div className="center"><span className="spinner" aria-label={tr('Loading', 'Chargement')} /></div>;
  return user ? <Account /> : <Form key={mode} signup={mode === 'signup'} />;
}
