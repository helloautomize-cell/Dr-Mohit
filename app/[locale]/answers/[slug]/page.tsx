import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { ANSWERS, ANSWERS_PUBLISHED, answerLd, answerRoute, getAnswer } from '@/lib/answers';
import { breadcrumbLd, ldGraph } from '@/lib/seo';
import { crumbTrail } from '@/lib/crumbs';
import { JsonLd } from '@/components/JsonLd';
import { AnswerPage } from '@/components/answers/AnswerPage';

// Patient answers are English-only. The /pa/ copy of each URL exists so the
// language switch never 404s, but it points its canonical at the English page
// and stays out of the index.
export const dynamicParams = false;

export function generateStaticParams() {
  return ANSWERS.map((a) => ({ slug: a.slug }));
}

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const a = getAnswer(slug);
  if (!a) return {};
  const route = answerRoute(slug);
  return {
    title: { absolute: a.title },
    description: a.description,
    alternates: { canonical: route, languages: { en: route, 'x-default': route } },
    openGraph: {
      type: 'article',
      siteName: 'Gupta Hospital Bathinda',
      locale: 'en_IN',
      title: a.title,
      description: a.description,
      url: route,
      publishedTime: ANSWERS_PUBLISHED,
      modifiedTime: a.reviewed,
    },
    ...(locale === 'pa' ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page({ params }: Params) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const a = getAnswer(slug);
  if (!a) notFound();
  const route = answerRoute(slug);
  return (
    <>
      <AnswerPage a={a} />
      <JsonLd data={ldGraph(breadcrumbLd(crumbTrail(route, 'en'), 'en'), ...answerLd(a))} />
    </>
  );
}

