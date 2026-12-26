import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { parseBackup } from '../../services/backup';
import { pullCVs, pushCVs, supabase } from '../../services/supabase';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToast';

const schema = z.object({ email: z.email('Enter a valid email'), password: z.string().min(8, 'Use at least 8 characters') });
type Values = z.infer<typeof schema>;

export default function Auth({ mode }: { mode: 'login' | 'signup' }) {
  const [email, setEmail] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });
  const title = mode === 'login' ? 'Log in' : 'Sign up';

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
        <p>Cloud accounts are not set up on this copy of CVCraft, so there is nothing to {title.toLowerCase()} to yet. You can use every editing and export feature without one; your CVs are saved in this browser.</p>
        <p className="muted">Site owner: add the Supabase keys described in the README to turn accounts on.</p>
        <Link to="/builder" className="btn primary">Continue without an account</Link>
      </div></div>
    );

  const submit = async ({ email: e, password }: Values) => {
    const { error, data } = mode === 'login'
      ? await supabase!.auth.signInWithPassword({ email: e, password })
      : await supabase!.auth.signUp({ email: e, password });
    if (error) return toast(error.message, 'error');
    toast(data.session ? 'You are logged in' : 'Check your email to confirm your account');
  };
  const sync = async (direction: 'up' | 'down') => {
    try {
      if (direction === 'up') await pushCVs(useStore.getState().cvs);
      else {
        const cvs = await pullCVs();
        if (!cvs.length) return toast('No cloud backup found.', 'error');
        useStore.getState().addCVs(parseBackup(JSON.stringify({ app: 'cvcraft', cvs })));
      }
      toast(direction === 'up' ? 'Backed up to the cloud' : 'Cloud CVs added');
    } catch (err) { toast((err as Error).message, 'error'); }
  };

  return (
    <div className="wrap narrow block"><div className="card stack">
      {email ? (
        <>
          <h1>Your account</h1><p>Signed in as {email}</p>
          <button className="btn primary" onClick={() => sync('up')}>Back up my CVs</button>
          <button className="btn" onClick={() => sync('down')}>Restore from cloud</button>
          <button className="btn" onClick={() => supabase!.auth.signOut()}>Log out</button>
        </>
      ) : (
        <form className="stack" onSubmit={handleSubmit(submit)} noValidate>
          <h1>{title}</h1>
          <label className="field">Email<input type="email" autoComplete="email" {...register('email')} />{errors.email && <span className="error">{errors.email.message}</span>}</label>
          <label className="field">Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} {...register('password')} />{errors.password && <span className="error">{errors.password.message}</span>}</label>
          <button className="btn primary" disabled={isSubmitting}>{title}</button>
          <Link to={mode === 'login' ? '/signup' : '/login'}>{mode === 'login' ? 'Create an account' : 'I already have an account'}</Link>
        </form>
      )}
    </div></div>
  );
}
