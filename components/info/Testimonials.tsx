// Media page: patient testimonials. Text from content-review/testimonials.md;
// each "###" entry (name, town) with the patient's words becomes a card.
// Until entries are added, the section shows its intro line.
import type { Locale } from '@/i18n/routing';
import { reviewPage, rLang } from '@/lib/review-pages';
import { RBlocks } from './InfoPage';
import { RInline } from './RInline';
import './info.css';

export function Testimonials({ locale }: { locale: Locale }) {
  const L = rLang(reviewPage('testimonials'), locale);
  const s = L.sections.find((x) => x.kind === 'testimonials');
  if (!s) return null;
  return (
    <section className="sec info" id="testimonials" aria-labelledby="testi-h">
      <div className="wrap">
        <div className="info-head">
          <span className="label">{L.label}</span>
          <h2 id="testi-h" style={{ marginTop: 18 }}>
            <RInline text={s.h} />
          </h2>
          {s.items.length === 0 ? <RBlocks blocks={s.blocks} /> : null}
        </div>
        {s.items.length ? (
          <ul className="testi-grid">
            {s.items.map((it, i) => (
              <li key={i}>
                <blockquote>
                  <RBlocks blocks={it.blocks} />
                </blockquote>
                <p className="testi-who">
                  <RInline text={it.h} />
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
