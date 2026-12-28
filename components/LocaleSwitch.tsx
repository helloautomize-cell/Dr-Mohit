'use client';

// Language switch that keeps the current path (/about <-> /pa/about).
import { Link, usePathname } from '@/i18n/navigation';
import { useLocale } from 'next-intl';

export default function LocaleSwitch() {
  const pathname = usePathname();
  const locale = useLocale();

  return (
    <div className="lang" role="group" aria-label="Language">
      {/* Plain link to the unprefixed path: next-intl's locale="en" emits /en/...,
          which only redirects (an extra hop on every page for crawlers). */}
      <a href={pathname} aria-current={locale === 'en' ? 'true' : undefined}>
        EN
      </a>
      <Link
        href={pathname}
        locale="pa"
        prefetch={false}
        className="pa"
        aria-current={locale === 'pa' ? 'true' : undefined}
      >
        ਪੰਜਾਬੀ
      </Link>
    </div>
  );
}
