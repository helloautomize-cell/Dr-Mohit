import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'pa'],
  defaultLocale: 'en',
  // English stays unprefixed (/), Punjabi gets /pa/.
  localePrefix: 'as-needed',
  // No cookie/Accept-Language redirects: an unprefixed URL is always English,
  // so crawlers and shared links always land on the page they asked for.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];

export const localeToHtmlLang: Record<Locale, string> = {
  en: 'en-IN',
  pa: 'pa-IN',
};
