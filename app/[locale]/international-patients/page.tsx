import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';
import { reviewPage } from '@/lib/review-pages';
import { reviewLd, reviewMeta } from '@/lib/review-route';
import { JsonLd } from '@/components/JsonLd';
import { InfoPage } from '@/components/info/InfoPage';

// Text: content-review/international-patients.md
const ROUTE = '/international-patients/';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return reviewMeta(reviewPage('international'), ROUTE, locale as Locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const l = locale as Locale;
  const p = reviewPage('international');
  return (
    <>
      <InfoPage page={p} locale={l} />
      <JsonLd data={reviewLd(p, ROUTE, l)} />
    </>
  );
}
