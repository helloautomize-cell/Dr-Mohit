import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { GUIDES, guideLd, guideRoute, getGuide } from '@/lib/guide';
import { breadcrumbLd, ldGraph, metaDesc } from '@/lib/seo';
import { crumbTrail } from '@/lib/crumbs';
import { JsonLd } from '@/components/JsonLd';
import { GuidePage } from '@/components/guide/GuidePage';

// Patient guides are English-only. The /pa/ copy of each URL exists so the
// language switch never 404s, but it points its canonical at the English page
// and stays out of the index.
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const g = getGuide(slug);
  if (!g) return {};
  const route = guideRoute(slug);
  // Long titles get cut in results: drop the town, then the brand, from the suffix.
  let title = g.title;
  if (title.length > 65) title = title.replace(/ \| Gupta Hospital, Bathinda$/, ' | Gupta Hospital');
  if (title.length > 65) title = title.replace(/ \| Gupta Hospital$/, '');
  const description = metaDesc(g.description);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: route, languages: { en: route, 'x-default': route } },
    openGraph: {
      type: 'article',
      siteName: 'Gupta Hospital Bathinda',
      locale: 'en_IN',
      title,
      description,
      url: route,
      publishedTime: g.published,
      modifiedTime: g.reviewed,
    },
    ...(locale === 'pa' ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page({ params }: Params) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const g = getGuide(slug);
  if (!g) notFound();
  const route = guideRoute(slug);
  return (
    <>
      <GuidePage g={g} />
      <JsonLd data={ldGraph(breadcrumbLd(crumbTrail(route, 'en'), 'en'), ...guideLd(g))} />
    </>
  );
}
