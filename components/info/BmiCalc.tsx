'use client';

// BMI calculator: metric (cm, kg) or imperial (ft/in, lb). All labels come
// from content-review/bmi-calculator.md ("Calculator" section).
import { useState } from 'react';

type Dict = Record<string, string>;

export function bmiOf(kg: number, cm: number): number {
  const m = cm / 100;
  return kg / (m * m);
}

/** Cut-offs for Indian (Asian) adults: healthy 18.5 to 22.9, overweight
    23 to 24.9, obese 25 and above (hospital's choice, 25 Nov 2026). */
export function bmiBand(b: number): 'under' | 'normal' | 'over' | 'obese' {
  if (b < 18.5) return 'under';
  if (b < 23) return 'normal';
  if (b < 25) return 'over';
  return 'obese';
}

export function BmiCalc({ dict }: { dict: Dict }) {
  const t = (k: string) => dict[k] ?? k;
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [v, setV] = useState({ cm: '', kg: '', ft: '', inch: '', lb: '' });
  const [err, setErr] = useState('');
  const [res, setRes] = useState<number | null>(null);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setV({ ...v, [k]: e.target.value });
    setRes(null);
  };

  const calc = (e: React.FormEvent) => {
    e.preventDefault();
    let cm: number;
    let kg: number;
    if (unit === 'metric') {
      cm = Number(v.cm);
      kg = Number(v.kg);
    } else {
      cm = (Number(v.ft || 0) * 12 + Number(v.inch || 0)) * 2.54;
      kg = Number(v.lb) * 0.45359237;
    }
    if (!(cm >= 90 && cm <= 250) || !(kg >= 20 && kg <= 300)) {
      setErr(t('error'));
      setRes(null);
      return;
    }
    setErr('');
    setRes(Math.round(bmiOf(kg, cm) * 10) / 10);
  };

  const band = res === null ? null : bmiBand(res);
  const pos = res === null ? 0 : Math.max(0, Math.min(100, ((res - 14) / (40 - 14)) * 100));

  return (
    <form className="form bmi" noValidate onSubmit={calc}>
      <div className="fl full">
        <span id="bmi-unit">{t('unit')}</span>
        <div className="chipset" role="radiogroup" aria-labelledby="bmi-unit">
          {(['metric', 'imperial'] as const).map((u) => (
            <button
              type="button"
              key={u}
              role="radio"
              aria-checked={unit === u}
              aria-pressed={unit === u}
              onClick={() => {
                setUnit(u);
                setRes(null);
                setErr('');
              }}
            >
              {t(`unit.${u}`)}
            </button>
          ))}
        </div>
      </div>
      {unit === 'metric' ? (
        <>
          <label className="fl" htmlFor="bmi-cm">
            <span>{t('height.cm')}</span>
            <input id="bmi-cm" type="number" inputMode="decimal" min={90} max={250} value={v.cm} onChange={set('cm')} />
          </label>
          <label className="fl" htmlFor="bmi-kg">
            <span>{t('weight.kg')}</span>
            <input id="bmi-kg" type="number" inputMode="decimal" min={20} max={300} value={v.kg} onChange={set('kg')} />
          </label>
        </>
      ) : (
        <>
          <div className="fl bmi-ftin">
            <span id="bmi-h">{t('height.ftin')}</span>
            <div role="group" aria-labelledby="bmi-h">
              <input aria-label={t('feet')} type="number" inputMode="numeric" min={3} max={8} value={v.ft} onChange={set('ft')} placeholder={t('feet')} />
              <input aria-label={t('inches')} type="number" inputMode="numeric" min={0} max={11} value={v.inch} onChange={set('inch')} placeholder={t('inches')} />
            </div>
          </div>
          <label className="fl" htmlFor="bmi-lb">
            <span>{t('weight.lb')}</span>
            <input id="bmi-lb" type="number" inputMode="decimal" min={44} max={660} value={v.lb} onChange={set('lb')} />
          </label>
        </>
      )}
      <div className="full">
        <button className="btn btn-brand" type="submit">
          <span>{t('submit')}</span>
        </button>
      </div>
      {err ? (
        <p className="ferr full" role="alert">
          {err}
        </p>
      ) : null}
      <div className="full bmi-out" aria-live="polite">
        {res !== null && band ? (
          <>
            <p className="bmi-num">
              <b>{res.toFixed(1)}</b> <span>{t('result')}</span>
            </p>
            <p className={`bmi-band bmi-${band}`}>{t(`band.${band}`)}</p>
            <div className="bmi-bar" aria-hidden="true">
              <i style={{ left: `${pos}%` }} />
            </div>
            <div className="bmi-scale" aria-hidden="true">
              <span>18.5</span>
              <span>23</span>
              <span>25</span>
            </div>
            <p className="fnote">{t(`advice.${band}`)}</p>
          </>
        ) : null}
      </div>
    </form>
  );
}
