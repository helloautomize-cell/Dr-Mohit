import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';
import { EyeCarePage } from '@/components/pages/EyeCarePage';
import { pageMeta, medicalWebPageLd, breadcrumbLd, conditionLd, ldGraph } from '@/lib/seo';
import { crumbTrail } from '@/lib/crumbs';
import { JsonLd } from '@/components/JsonLd';

const ROUTE = '/eye-care/';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta('eye-care', ROUTE, 'Eye Care at Gupta Hospital', 'I am Dr. Parul Gupta, specially trained', locale as Locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const l = locale as Locale;
  return (
    <>
      <EyeCarePage locale={l} />
      <JsonLd
        data={ldGraph(
          breadcrumbLd(crumbTrail(ROUTE, l), l),
          medicalWebPageLd({
            page: 'eye-care',
            route: ROUTE,
            h1Key: 'Eye Care at Gupta Hospital',
            ledeKey: 'I am Dr. Parul Gupta, specially trained',
            locale: l,
            reviewer: { name: 'Dr. Parul Gupta', specialty: 'Ophthalmologic' },
          }),
          conditionLd({
            id: 'cataract',
            name: 'Cataract',
            alternateName: ['motiya', 'ਮੋਤੀਆ', 'मोतियाबिंद'],
          }),
        )}
      />
    </>
  );
}
