// Eye care sub-pages: Dr. Parul Gupta card under the hero, and links to the
// other eye pages at the foot of the page.
import Link from 'next/link';
import Image from 'next/image';
import type { Locale } from '@/i18n/routing';
import { EYE_PAGES, plainR, reviewPage, rLang } from '@/lib/review-pages';
import './info.css';

const pre = (l: Locale) => (l === 'pa' ? '/pa' : '');

export function EyeDoctorCard({ locale }: { locale: Locale }) {
  return (
    <Link className="info-doc" href={`${pre(locale)}/doctors/dr-parul-gupta/`} prefetch={false}>
      <Image src="/images/photos/dr-parul-gupta-saree-avatar.jpg" alt="" width={96} height={96} />
      <span>
        <b>{locale === 'pa' ? 'ਡਾ. ਪਾਰੁਲ ਗੁਪਤਾ' : 'Dr. Parul Gupta'}</b>
        <small>{locale === 'pa' ? 'ਅੱਖਾਂ ਵਿਭਾਗ ਮੁਖੀ, ਗੁਪਤਾ ਹਸਪਤਾਲ' : 'Eye department lead, Gupta Hospital'}</small>
      </span>
    </Link>
  );
}

export function EyeRelated({
  current,
  locale,
  overview = true,
  title,
}: {
  current: string;
  locale: Locale;
  overview?: boolean;
  title?: string;
}) {
  const others = EYE_PAGES.filter((id) => id !== current).map((id) => reviewPage(id));
  return (
    <section className="info-related" aria-labelledby="eye-rel-h">
      <div className="wrap">
        <h2 id="eye-rel-h">{title ?? (locale === 'pa' ? 'ਅੱਖਾਂ ਦੀ ਦੇਖਭਾਲ ਬਾਰੇ ਹੋਰ' : 'More on eye care')}</h2>
        <ul className="info-rgrid">
          {others.map((p) => {
            const L = rLang(p, locale);
            const name = plainR(L.label.split('·').pop() ?? L.h1).trim();
            return (
              <li key={p.id}>
                <Link className="info-rcard" href={`${pre(locale)}${p.slug}`} prefetch={false}>
                  <b>{name}</b>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            );
          })}
          {overview ? (
          <li>
            <Link className="info-rcard" href={`${pre(locale)}/eye-care/`} prefetch={false}>
              <b>{locale === 'pa' ? 'ਅੱਖਾਂ ਦੀ ਦੇਖਭਾਲ: ਸੰਖੇਪ' : 'Eye care overview'}</b>
              <span aria-hidden="true">→</span>
            </Link>
          </li>
          ) : null}
        </ul>
      </div>
    </section>
  );
}
