// Vercel function: emails a signed-in user their own CV. The address always comes from their
// verified account, never from the request, so this cannot be used to mail other people.
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

const MAX_PDF = 3_000_000;
const reply = (status: number, error?: string) => Response.json(error ? { error } : { ok: true }, { status });

export async function POST(request: Request): Promise<Response> {
  const env = process.env;
  const url = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const anon = env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anon || !env.SMTP_USER || !env.SMTP_PASS) return reply(503, 'not_configured');

  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return reply(401, 'signed_out');
  const supabase = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data, error } = await supabase.auth.getUser(token);
  const user = data?.user;
  if (error || !user?.email) return reply(401, 'signed_out');
  if (!user.email_confirmed_at) return reply(403, 'unconfirmed');

  if (Number(request.headers.get('content-length') ?? 0) > MAX_PDF * 1.4) return reply(413, 'too_large');
  let body: { pdf?: unknown; filename?: unknown; lang?: unknown };
  try { body = (await request.json()) as typeof body; } catch { return reply(400, 'bad_request'); }
  if (typeof body?.pdf !== 'string' || body.pdf.length > MAX_PDF * 1.4) return reply(413, 'too_large');
  const pdf = Buffer.from(body.pdf, 'base64');
  if (pdf.length > MAX_PDF) return reply(413, 'too_large');
  if (pdf.subarray(0, 5).toString() !== '%PDF-') return reply(400, 'bad_request');
  const base = String(body.filename ?? '').replace(/\.pdf$/i, '').replace(/[^\p{L}\p{N} ._-]+/gu, '').trim().slice(0, 80) || 'CV';
  const fr = body.lang === 'fr';

  const claim = await supabase.rpc('claim_email_send');
  if (claim.error) { console.error(claim.error.message); return reply(502, 'database'); }
  if (claim.data !== true) return reply(429, 'limit');

  const port = Number(env.SMTP_PORT || 465);
  try {
    await nodemailer.createTransport({ host: env.SMTP_HOST || 'smtp.gmail.com', port, secure: port === 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } }).sendMail({
      from: { name: 'CVCraft', address: env.SMTP_USER },
      to: user.email,
      subject: fr ? 'Votre CV est prêt' : 'Your CV is ready',
      text: fr
        ? 'Bonjour,\n\nVotre CV est joint à cet e-mail au format PDF.\n\nBonne chance pour vos candidatures !\nCVCraft'
        : 'Hello,\n\nYour CV is attached to this email as a PDF.\n\nGood luck with your applications!\nCVCraft',
      attachments: [{ filename: `${base}.pdf`, content: pdf, contentType: 'application/pdf' }],
    });
  } catch (e) {
    console.error(e);
    return reply(502, 'send_failed');
  }
  return reply(200);
}
