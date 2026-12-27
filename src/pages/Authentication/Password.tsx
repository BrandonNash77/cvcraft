import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { tr } from '../../i18n';
import { siteUrl, supabase } from '../../services/supabase';
import { useAuth } from '../../store/useAuth';
import { toast } from '../../store/useToast';
import { NotSetUp, Panel, PasswordField, serviceError } from './shared';

export function Forgot() {
  const [sent, setSent] = useState(false);
  const schema = z.object({ email: z.email(tr('Enter a valid email', 'Saisissez une adresse e-mail valide')) });
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const title = tr('Reset your password', 'Réinitialiser le mot de passe');
  if (!supabase) return <NotSetUp title={title} />;
  const submit = async ({ email }: z.infer<typeof schema>) => {
    const { error } = await supabase!.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}?reset=1` });
    if (error) return toast(serviceError(error.message), 'error');
    setSent(true);
  };
  return (
    <Panel>
      <h1>{title}</h1>
      {sent ? <p role="status">{tr('If that address has an account, a reset link is on its way. Open it in this same browser.', 'Si cette adresse a un compte, un lien de réinitialisation est en route. Ouvrez-le dans ce même navigateur.')}</p> : (
        <form className="stack" onSubmit={handleSubmit(submit)} noValidate>
          <label className="field">{tr('Email', 'E-mail')}<input type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />{errors.email && <span className="error">{errors.email.message}</span>}</label>
          <button className="btn primary" disabled={isSubmitting}>{tr('Send reset link', 'Envoyer le lien')}</button>
        </form>
      )}
      <Link to="/login">{tr('Back to log in', 'Retour à la connexion')}</Link>
    </Panel>
  );
}

export function Reset() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const schema = z.object({
    password: z.string().min(8, tr('Use at least 8 characters', 'Utilisez au moins 8 caractères')).max(72, tr('Use at most 72 characters', '72 caractères au maximum')),
    confirm: z.string(),
  }).refine((v) => v.password === v.confirm, { path: ['confirm'], message: tr('The passwords do not match', 'Les mots de passe ne correspondent pas') });
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const title = tr('Choose a new password', 'Choisir un nouveau mot de passe');
  if (!supabase) return <NotSetUp title={title} />;
  if (!ready) return <div className="center"><span className="spinner" aria-label={tr('Loading', 'Chargement')} /></div>;
  if (!user)
    return <Panel><h1>{title}</h1><p>{tr('This link has expired or was opened in another browser.', 'Ce lien a expiré ou a été ouvert dans un autre navigateur.')}</p><Link to="/forgot" className="btn primary">{tr('Send a new link', 'Envoyer un nouveau lien')}</Link></Panel>;
  const submit = async ({ password }: z.infer<typeof schema>) => {
    const { error } = await supabase!.auth.updateUser({ password });
    if (error) return toast(serviceError(error.message), 'error');
    toast(tr('Password changed', 'Mot de passe modifié'));
    navigate('/login');
  };
  return (
    <Panel>
      <h1>{title}</h1>
      <form className="stack" onSubmit={handleSubmit(submit)} noValidate>
        <PasswordField label={tr('New password', 'Nouveau mot de passe')} autoComplete="new-password" error={errors.password?.message} {...register('password')} />
        <PasswordField label={tr('Confirm password', 'Confirmer le mot de passe')} autoComplete="new-password" error={errors.confirm?.message} {...register('confirm')} />
        <button className="btn primary" disabled={isSubmitting}>{tr('Save password', 'Enregistrer')}</button>
      </form>
    </Panel>
  );
}
