import type { Metadata } from 'next';
import { Geist, Geist_Mono, Noto_Sans_Gurmukhi } from 'next/font/google';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing, localeToHtmlLang, type Locale } from '@/i18n/routing';
import SiteEffects from '@/components/SiteEffects';
import Shell from '@/components/shell/Shell';
import { AnalyticsGate } from '@/components/shell/AnalyticsGate';
import { SITE_INDEXABLE } from '@/lib/site-config';
import { CONSENT_DEFAULT_SNIPPET } from '@/lib/analytics';
import { hospitalLd, ldGraph } from '@/lib/seo';
import '../globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  preload: true,
});
// next/font preloads every face declared with preload: true in this module,
// on every locale, so Gurmukhi is never preloaded. Punjabi pages request it as
// soon as the stylesheet is parsed and swap it in; English pages show it in
// one short locale-switch label only, so they use 'optional' (no swap, no
// header shift; later pages use the cached face).
const gurmukhi = Noto_Sans_Gurmukhi({
  subsets: ['gurmukhi'],
  variable: '--font-pa',
  preload: false,
});
const gurmukhiLazy = Noto_Sans_Gurmukhi({
  subsets: ['gurmukhi'],
  variable: '--font-pa',
  preload: false,
  display: 'optional',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const pa = locale === 'pa';
  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.guptahospitalbathinda.com',
    ),
    title: {
      default: 'Gupta Hospital Bathinda',
      template: '%s · Gupta Hospital',
    },
    description:
      'Bone, eye and mental health care for Bathinda. One family of doctors on Power House Road since 1980.',
    openGraph: {
      siteName: 'Gupta Hospital Bathinda',
      type: 'website',
      // og:image comes from app/opengraph-image.tsx (generated at build).
      locale: pa ? 'pa_IN' : 'en_IN',
      alternateLocale: pa ? 'en_IN' : 'pa_IN',
    },
    twitter: { card: 'summary_large_image' },
    // Until launch approval every host is noindex.
    ...(SITE_INDEXABLE ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html
      lang={localeToHtmlLang[locale as Locale]}
      className={`${geist.variable} ${geistMono.variable} ${locale === 'pa' ? gurmukhi.variable : gurmukhiLazy.variable}`}
    >
      <body>
        {/* GA4 Consent Mode v2 defaults: all storage denied until the cookie
            banner grants analytics_storage. No network requests. */}
        <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT_SNIPPET }} />
        <NextIntlClientProvider>
          <div id="prog" aria-hidden="true" />
          <Shell>{children}</Shell>
          <SiteEffects />
          <AnalyticsGate />
          {/* Sitewide Hospital entity — verified facts from site-config only. */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(ldGraph(hospitalLd())) }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
