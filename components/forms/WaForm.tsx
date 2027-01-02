'use client';

// One form component for the WhatsApp forms (Speak to TPA, Careers, Patient
// Feedback, International enquiry). Fields are declared by the page; every
// label comes from the page's review file (content-review/*.md, "Form"
// section), so the wording is reviewed with the rest of the page.
//
// On submit: validate, then open WhatsApp to WHATSAPP_NUMBER with a formatted
// message. The message uses the English labels (waDict) so the hospital team
// always reads the same field names, whichever language the visitor used.
import { useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { pushHook } from '@/lib/analytics';
import { formWhatsappUrl, validEmail, validPhone } from '@/lib/wa-form';

export type WaField = {
  key: string;
  type: 'text' | 'tel' | 'email' | 'textarea' | 'select' | 'date' | 'month' | 'rating' | 'number';
  required?: boolean;
  full?: boolean;
  /** option values for select (labels come from dict `<key>.options`, " | " separated) */
  options?: string[];
  autoComplete?: string;
};

type Dict = Record<string, string>;

const opts = (d: Dict, key: string) => (d[`${key}.options`] ?? '').split('|').map((s) => s.trim()).filter(Boolean);

export function WaForm({
  id,
  fields,
  dict,
  waDict,
}: {
  id: string;
  fields: WaField[];
  dict: Dict;
  waDict: Dict;
}) {
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const t = (k: string) => dict[k] ?? waDict[k] ?? k;
  const locale = useLocale();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    const rows: [string, string][] = [];
    for (const f of fields) {
      const v = String(fd.get(f.key) ?? '').trim();
      if (f.required && !v) next[f.key] = t('error.required');
      else if (v && f.type === 'tel' && !validPhone(v)) next[f.key] = t('error.phone');
      else if (v && f.type === 'email' && !validEmail(v)) next[f.key] = t('error.email');
      // WhatsApp row: English label; option values map to the English option label
      let shown = v;
      if (v && (f.type === 'select' || f.type === 'rating')) {
        const i = Number(v);
        const enOpts = f.type === 'rating' ? opts(waDict, 'rating') : (f.options ?? opts(waDict, f.key));
        shown = f.type === 'rating' ? `${v}/5 (${enOpts[i - 1] ?? ''})` : (enOpts[i] ?? v);
      }
      rows.push([waDict[f.key] ?? f.key, shown]);
    }
    setErrs(next);
    if (Object.keys(next).length) {
      const first = fields.find((f) => next[f.key]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first.key}"]`)?.focus();
      return;
    }
    const url = formWhatsappUrl(waDict.heading ?? 'Gupta Hospital website', rows, waDict.note);
    setSent(url);
    pushHook('form_submit', { form_type: 'whatsapp_form' });
    window.open(url, '_blank', 'noopener');
  };

  if (sent) {
    return (
      <div className="waf-done" role="status" aria-live="polite">
        <b>{t('success.title')}</b>
        <p>{t('success.text')}</p>
        <div className="waf-btns">
          <a className="btn btn-brand" href={sent} target="_blank" rel="noopener">
            <span>{t('success.again')}</span>
          </a>
          <button className="btn btn-line" type="button" onClick={() => setSent(null)}>
            {t('success.reset')}
          </button>
        </div>
      </div>
    );
  }

  const aria = (k: string) =>
    errs[k] ? { 'aria-invalid': true as const, 'aria-describedby': `${id}-${k}-err` } : {};

  return (
    <form className="form waf" ref={formRef} noValidate onSubmit={onSubmit}>
      {fields.map((f) => {
        const fid = `${id}-${f.key}`;
        const label = (
          <span>
            {t(f.key)}
            {f.required ? <i aria-hidden="true"> *</i> : null}
          </span>
        );
        const err = errs[f.key] ? (
          <span className="ferr" id={`${fid}-err`}>
            {errs[f.key]}
          </span>
        ) : null;
        const hint = dict[`${f.key}.hint`] ? <span className="fnote">{dict[`${f.key}.hint`]}</span> : null;
        const cls = `fl${f.full || f.type === 'textarea' || f.type === 'rating' ? ' full' : ''}`;
        if (f.type === 'rating') {
          const scale = opts(dict, 'rating');
          return (
            <fieldset className={`${cls} waf-rate`} key={f.key} {...aria(f.key)}>
              <legend>{label}</legend>
              <div className="chipset">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label className="chip" key={n}>
                    <input type="radio" name={f.key} value={n} required={f.required} />
                    <span>
                      {n} · {scale[n - 1] ?? ''}
                    </span>
                  </label>
                ))}
              </div>
              {err}
            </fieldset>
          );
        }
        return (
          <label className={cls} htmlFor={fid} key={f.key}>
            {label}
            {f.type === 'textarea' ? (
              <textarea id={fid} name={f.key} rows={4} required={f.required} maxLength={600} {...aria(f.key)} />
            ) : f.type === 'select' ? (
              <select id={fid} name={f.key} defaultValue="" required={f.required} {...aria(f.key)}>
                <option value="" disabled>
                  {t('select.placeholder')}
                </option>
                {(f.options ?? opts(dict, f.key)).map((o, i) => (
                  <option key={o} value={i}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={fid}
                name={f.key}
                type={f.type}
                inputMode={f.type === 'tel' ? 'tel' : f.type === 'number' ? 'numeric' : undefined}
                autoComplete={f.autoComplete}
                required={f.required}
                maxLength={f.type === 'number' ? undefined : 120}
                {...aria(f.key)}
              />
            )}
            {hint}
            {err}
          </label>
        );
      })}
      <p className="fnote full">
        {t('privacy')}{' '}
        <Link href="/privacy-policy/" prefetch={false}>{locale === 'pa' ? 'ਗੋਪਨੀਯਤਾ ਨੀਤੀ' : 'Privacy policy'}</Link>
      </p>
      <div className="full">
        <button className="btn btn-brand" type="submit">
          <span>{t('submit')}</span>
          <span className="ar" aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </form>
  );
}
