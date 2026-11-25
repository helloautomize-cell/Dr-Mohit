// Homepage "Check your BMI" band. Uses the calculator and wording from
// content-review/bmi-calculator.md (the "tool" section), Indian cut-offs.
import Link from 'next/link';
import type { Locale } from '@/i18n/routing';
import { reviewPage, rLang } from '@/lib/review-pages';
import { BmiCalc } from '../info/BmiCalc';
import { RBlocks } from '../info/InfoPage';
import { RInline } from '../info/RInline';
import '../info/info.css';

export function HomeBmi({ locale }: { locale: Locale }) {
  const L = rLang(reviewPage('bmi'), locale);
  const tool = L.sections.find((s) => s.kind === 'tool');
  if (!tool) return null;
  const href = locale === 'pa' ? '/pa/bmi-calculator/' : '/bmi-calculator/';
  return (
    <section className="sec info" aria-labelledby="home-bmi-h">
      <div className="wrap g12" style={{ alignItems: 'start' }}>
        <div className="c-5">
          <span className="label">{L.label}</span>
          <h2 id="home-bmi-h" style={{ marginTop: 18 }}>
            <RInline text={tool.h} />
          </h2>
          <RBlocks blocks={L.lede.slice(0, 1)} />
          <p style={{ marginTop: 20 }}>
            <Link className="lnk" href={href} prefetch={false}>
              {locale === 'pa' ? 'ਨਤੀਜਾ ਕਿਵੇਂ ਸਮਝੀਏ →' : 'How to read your result →'}
            </Link>
          </p>
        </div>
        <div className="s-6">
          <div className="info-formcard">
            <BmiCalc dict={tool.form} />
          </div>
        </div>
      </div>
    </section>
  );
}
