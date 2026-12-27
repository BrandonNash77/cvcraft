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
  const user = useAuth((s) => s.user);

  useEffect(() => {
    startAuth(() => navigate('/reset'));
    if (arrived.has('error_description')) {
      toast(tr('Sign-in did not finish. Please try again.', 'La connexion n’a pas abouti. Veuillez réessayer.'), 'error');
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

  return null;
}
