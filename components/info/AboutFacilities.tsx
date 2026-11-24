// About page: "Inside the hospital" facility cards. Text from
// content-review/about-facilities.md (cards section).
import type { Locale } from '@/i18n/routing';
import { reviewPage, rLang } from '@/lib/review-pages';
import { Icon, type IconName } from '../icons';
import { RBlocks } from './InfoPage';
import { RInline } from './RInline';
import './info.css';

export function AboutFacilities({ locale }: { locale: Locale }) {
  const L = rLang(reviewPage('about-facilities'), locale);
  const s = L.sections.find((x) => x.kind === 'cards');
  if (!s) return null;
  return (
    <section className="sec info" aria-labelledby="about-fac-h">
      <div className="wrap">
        <div className="info-head">
          <span className="label">{L.label}</span>
          <h2 id="about-fac-h" style={{ marginTop: 18 }}>
            <RInline text={L.h1} />
          </h2>
          <RBlocks blocks={L.lede} />
        </div>
        <ol className="info-cards">
          {s.items.map((it, i) => {
            const m = it.h.match(/\s*\{([a-z]+)\}\s*$/);
            return (
              <li key={i}>
                {m ? (
                  <span className="sic">
                    <Icon name={m[1] as IconName} />
                  </span>
                ) : null}
                <h3>
                  <RInline text={it.h.replace(/\s*\{[a-z]+\}\s*$/, '')} />
                </h3>
                <RBlocks blocks={it.blocks} />
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
