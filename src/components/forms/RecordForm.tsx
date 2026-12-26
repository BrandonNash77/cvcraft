import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { toast } from '../../store/useToast';
import { ACTION_VERBS, aiEndpoint, improveLocally, improveWithAI } from '../../services/assistant';

export interface Field {
  name: string; label: string; wide?: boolean; assist?: boolean; placeholder?: string;
  type?: 'text' | 'email' | 'tel' | 'url' | 'month' | 'textarea' | 'select' | 'checkbox';
  options?: string[];
}
type Values = Record<string, string | boolean>;

const link = z.string().refine((v) => !v || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v), 'Enter a web address such as https://example.com');

/** Validation shows messages but never blocks autosave, so half-typed work is not lost. */
function schemaFor(fields: Field[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const f of fields)
    shape[f.name] = f.type === 'checkbox' ? z.boolean()
      : f.type === 'url' ? link
      : f.type === 'email' ? z.union([z.literal(''), z.email('Enter a valid email address')])
      : f.type === 'tel' ? z.string().regex(/^[+\d\s().-]*$/, 'Use digits, spaces and + only')
      : z.string().max(4000, 'Keep this under 4000 characters');
  const dated = z.object(shape);
  return dated.superRefine((v, ctx) => {
    const r = v as Values;
    for (const [from, to] of [['start', 'end'], ['issued', 'expires']])
      if (r[from] && r[to] && !r.current && r[to] < r[from]) ctx.addIssue({ code: 'custom', path: [to], message: 'This is before the start date' });
  });
}

export default function RecordForm({ fields, value, onChange }: { fields: Field[]; value: object; onChange: (v: Values) => void }) {
  const { register, watch, setValue, getValues, trigger, formState: { errors } } =
    useForm<Values>({ resolver: zodResolver(schemaFor(fields)) as never, defaultValues: value as Values, mode: 'onChange' });
  const latest = useRef(onChange);
  latest.current = onChange;
  useEffect(() => {
    void trigger();
    const sub = watch((v) => latest.current(v as Values));
    return () => sub.unsubscribe();
  }, [watch, trigger]);

  return (
    <div className="fields">
      {fields.map((f) => {
        const error = errors[f.name]?.message as string | undefined;
        const common = { ...register(f.name), 'aria-invalid': !!error, placeholder: f.placeholder };
        if (f.type === 'checkbox')
          return <label key={f.name} className="check wide"><input type="checkbox" {...register(f.name)} /> {f.label}</label>;
        return (
          <div key={f.name} className={f.wide || f.type === 'textarea' ? 'wide' : ''}>
            <label className="field">{f.label}
              {f.type === 'textarea' ? <textarea rows={4} {...common} />
                : f.type === 'select' ? <select {...common}><option value="">Not set</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
                : <input type={f.type === 'url' ? 'text' : (f.type ?? 'text')} inputMode={f.type === 'url' ? 'url' : undefined} disabled={f.name === 'end' && !!watch('current')} {...common} />}
              {error && <span className="error">{error}</span>}
            </label>
            {f.assist && <Assist read={() => String(getValues(f.name) ?? '')} apply={(t) => setValue(f.name, t, { shouldDirty: true, shouldValidate: true })} />}
          </div>
        );
      })}
    </div>
  );
}

function Assist({ read, apply }: { read: () => string; apply: (t: string) => void }) {
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const suggest = async (ai: boolean) => {
    const text = read();
    if (!text.trim()) return toast('Write a draft first, then ask for help.', 'error');
    setBusy(true);
    try {
      const next = ai ? await improveWithAI(text) : improveLocally(text);
      if (next === text) toast('No wording fixes found.'); else setSuggestion(next);
    } catch (e) { toast((e as Error).message, 'error'); }
    finally { setBusy(false); }
  };
  return (
    <div className="assist">
      <div className="row tight">
        <button type="button" className="link" onClick={() => suggest(false)}>Fix wording</button>
        {aiEndpoint && <button type="button" className="link" disabled={busy} onClick={() => suggest(true)}>{busy ? 'Improving…' : 'Improve with AI'}</button>}
        <details><summary>Action verbs</summary><p className="muted">{ACTION_VERBS.join(', ')}</p></details>
      </div>
      {suggestion !== null && (
        <div className="suggestion">
          <p>{suggestion}</p>
          <p className="muted">Check that it is still true before using it.</p>
          <div className="row tight"><button type="button" className="btn primary" onClick={() => { apply(suggestion); setSuggestion(null); }}>Use this</button><button type="button" className="btn" onClick={() => setSuggestion(null)}>Dismiss</button></div>
        </div>
      )}
    </div>
  );
}
