// Continuously scrolling strip of facilities and schemes under the home hero.
// Reuses the site's .mq marquee (seamless loop: the list is rendered twice;
// pauses on hover and on keyboard focus; stops under reduced motion).
import { useTranslations } from 'next-intl';

export function UspStrip() {
  const t = useTranslations('home.usp');
  const items = t.raw('items') as string[];
  return (
    <section className="usp-strip" aria-label={t('aria')}>
      <div className="wrap">
        <div className="mq" tabIndex={0}>
          <ul className="sr-only">
            {items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
          <div className="mq-t" aria-hidden="true">
            {[...items, ...items].map((n, i) => (
              <span key={i} style={{ display: 'contents' }}>
                <span>{n}</span>
                <i>●</i>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
