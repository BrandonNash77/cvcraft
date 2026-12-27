import { tr, type Lang } from '../i18n';
import { supabase } from './supabase';

const toBase64 = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

/** Sends the PDF to the signed-in user's own address through the site's server. */
export async function emailCV(pdf: Blob, filename: string, lang: Lang) {
  const failed = () => tr('The email could not be sent. Your PDF was still downloaded.', 'L’e-mail n’a pas pu être envoyé. Votre PDF a bien été téléchargé.');
  const { data } = await supabase!.auth.getSession();
  if (!data.session) throw new Error(tr('Sign in again to receive your CV by email.', 'Reconnectez-vous pour recevoir votre CV par e-mail.'));
  let res: Response;
  try {
    res = await fetch('/api/send-cv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session.access_token}` },
      body: JSON.stringify({ pdf: await toBase64(pdf), filename, lang }),
    });
  } catch { throw new Error(failed()); }
  if (res.ok && (await res.json().catch(() => null))?.ok) return;
  if (res.status === 429) throw new Error(tr('Email limit reached. Try again later. Your PDF was still downloaded.', 'Limite d’envoi atteinte. Réessayez plus tard. Votre PDF a bien été téléchargé.'));
  throw new Error(failed());
}
