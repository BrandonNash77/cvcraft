import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tr } from '../../i18n';
import { startAuth, useAuth } from '../../store/useAuth';
import { toast } from '../../store/useToast';

export const NEXT = 'cvcraft-next';

// Read once, before the sign-in library tidies the address.
const arrived = new URLSearchParams(window.location.search);

/** Starts sign-in tracking and finishes visits that come back from Google or an email link. */
export default function AccountSession() {
  const navigate = useNavigate();
  const { user, ready } = useAuth();

  useEffect(() => {
    startAuth(() => navigate('/reset'));
    if (arrived.has('error_description')) {
      const why = arrived.get('error_description') ?? '';
      toast(/email/i.test(why)
        ? tr('Your account did not share an email address. Use Google or email instead.', 'Votre compte n’a pas communiqué d’adresse e-mail. Utilisez Google ou votre e-mail.')
        : tr('Sign-in did not finish. Please try again.', 'La connexion n’a pas abouti. Veuillez réessayer.'), 'error');
      arrived.delete('error_description');
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    let next: string | null = null;
    try { next = sessionStorage.getItem(NEXT); sessionStorage.removeItem(NEXT); } catch { /* storage unavailable */ }
    if (arrived.has('reset')) { arrived.delete('reset'); next = '/reset'; }
    if (next) { window.history.replaceState(null, '', window.location.pathname + window.location.hash); navigate(next); }
  }, [user, navigate]);

  // A return from Google or Facebook that did not produce a session must not fail silently.
  useEffect(() => {
    if (!ready || user || !arrived.has('code')) return;
    arrived.delete('code');
    toast(tr('Sign-in did not finish. Please try again in this same browser.', 'La connexion n’a pas abouti. Réessayez dans ce même navigateur.'), 'error');
  }, [ready, user]);

  return !ready && arrived.has('code')
    ? <div className="signing-in" role="status"><span className="spinner" />{tr('Signing you in…', 'Connexion en cours…')}</div>
    : null;
}
