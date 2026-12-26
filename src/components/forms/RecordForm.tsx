import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { getLang, tr, word } from '../../i18n';
import { useCurrentCV } from '../../store/useStore';
import { toast } from '../../store/useToast';
import { actionVerbs, aiEndpoint, improveLocally, improveWithAI } from '../../services/assistant';

export interface Field {
  name: string; label: string; wide?: boolean; assist?: boolean; placeholder?: string;
  type?: 'text' | 'email' | 'tel' | 'url' | 'month' | 'textarea' | 'select' | 'checkbox';
  options?: string[];
}
type Values = Record<string, string | boolean>;

const link = () => z.string().refine((v) => !v || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v), tr('Enter a web address such as https://example.com', 'Saisissez une adresse web, par exemple https://example.com'));

/** Validation shows messages but never blocks autosave, so half-typed work is not lost. */
function schemaFor(fields: Field[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const f of fields)
    shape[f.name] = f.type === 'checkbox' ? z.boolean()
      : f.type === 'url' ? link()
      : f.type === 'email' ? z.union([z.literal(''), z.email(tr('Enter a valid email address', 'Saisissez une adresse e-mail valide'))])
      : f.type === 'tel' ? z.string().regex(/^[+\d\s().-]*$/, tr('Use digits, spaces and + only', 'Utilisez uniquement des chiffres, des espaces et +'))
      : z.string().max(4000, tr('Keep this under 4000 characters', 'Limitez ce texte à 4000 caractères'));
  const dated = z.object(shape);
  return dated.superRefine((v, ctx) => {
    const r = v as Values;
    for (const [from, to] of [['start', 'end'], ['issued', 'expires']])
      if (r[from] && r[to] && !r.current && r[to] < r[from]) ctx.addIssue({ code: 'custom', path: [to], message: tr('This is before the start date', 'Cette date précède la date de début') });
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
                : f.type === 'select' ? <select {...common}><option value="">{tr('Not set', 'Non précisé')}</option>{f.options!.map((o) => <option key={o} value={o}>{word(o)}</option>)}</select>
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
  const lang = useCurrentCV()?.design.lang ?? getLang();
  const suggest = async (ai: boolean) => {
    const text = read();
    if (!text.trim()) return toast(tr('Write a draft first, then ask for help.', 'Rédigez d’abord un brouillon, puis demandez de l’aide.'), 'error');
    setBusy(true);
    try {
      const next = ai ? await improveWithAI(text) : improveLocally(text, lang);
      if (next === text) toast(tr('No wording fixes found.', 'Aucune correction à proposer.')); else setSuggestion(next);
    } catch (e) { toast((e as Error).message, 'error'); }
    finally { setBusy(false); }
  };
  return (
    <div className="assist">
      <div className="row tight">
        <button type="button" className="link" onClick={() => suggest(false)}>{tr('Fix wording', 'Corriger la formulation')}</button>
        {aiEndpoint && <button type="button" className="link" disabled={busy} onClick={() => suggest(true)}>{busy ? tr('Improving…', 'Amélioration…') : tr('Improve with AI', 'Améliorer avec l’IA')}</button>}
        <details><summary>{tr('Action verbs', 'Verbes d’action')}</summary><p className="muted">{actionVerbs(lang).join(', ')}</p></details>
      </div>
      {suggestion !== null && (
        <div className="suggestion">
          <p>{suggestion}</p>
          <p className="muted">{tr('Check that it is still true before using it.', 'Vérifiez que c’est toujours exact avant de l’utiliser.')}</p>
          <div className="row tight"><button type="button" className="btn primary" onClick={() => { apply(suggestion); setSuggestion(null); }}>{tr('Use this', 'Utiliser')}</button><button type="button" className="btn" onClick={() => setSuggestion(null)}>{tr('Dismiss', 'Ignorer')}</button></div>
        </div>
      )}
    </div>
  );
}
