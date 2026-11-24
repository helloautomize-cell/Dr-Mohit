// Homepage band: schemes, insurers and TPAs + "Speak to TPA". Text comes from
// content-review/insurance-and-tpa.md (the "grid" and "form" sections).
import Link from 'next/link';
import type { Locale } from '@/i18n/routing';
import { reviewPage, rLang } from '@/lib/review-pages';
import { InsuranceGrid } from '../info/InsuranceGrid';
import { RBlocks } from '../info/InfoPage';
import { RInline } from '../info/RInline';
import '../info/info.css';

export function HomeInsurance({ locale }: { locale: Locale }) {
  const L = rLang(reviewPage('tpa'), locale);
  const grid = L.sections.find((s) => s.kind === 'grid');
  const form = L.sections.find((s) => s.kind === 'form');
  if (!grid) return null;
  const href = locale === 'pa' ? '/pa/insurance-and-tpa/' : '/insurance-and-tpa/';
  return (
    <section className="sec info" style={{ background: 'var(--sky)' }} aria-labelledby="home-ins-h">
      <div className="wrap">
        <div className="info-head">
          <span className="label">{L.label}</span>
          <h2 id="home-ins-h" style={{ marginTop: 18 }}>
            <RInline text={grid.h} />
          </h2>
          <RBlocks blocks={grid.blocks} />
        </div>
        <InsuranceGrid locale={locale} />
        <div className="info-cta-btns" style={{ marginTop: 32 }}>
          <Link className="btn btn-brand" href={`${href}#speak-to-tpa`} prefetch={false}>
            <span>{form?.form['cta.speak'] ?? 'Speak to TPA'}</span>
            <span className="ar" aria-hidden="true">
              →
            </span>
          </Link>
          <Link className="btn btn-line" href={href} prefetch={false}>
            {form?.form['cta.page'] ?? 'Insurance and TPA'}
          </Link>
        </div>
      </div>
    </section>
  );
}
