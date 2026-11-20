import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { ANSWERS_ROUTE, hubLd } from '@/lib/answers';
import { breadcrumbLd, ldGraph } from '@/lib/seo';
import { crumbTrail } from '@/lib/crumbs';
import { JsonLd } from '@/components/JsonLd';
import { AnswersHub } from '@/components/answers/AnswersHub';

const TITLE = 'Patient Answers: Knee, Hip, Fracture and Back Pain';
const DESC =
  'Plain answers to common questions on knee pain, joint replacement, robotic knee surgery, fractures, sports injuries and back pain, reviewed by Dr. Mohit Gupta.';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: { absolute: TITLE },
    description: DESC,
    alternates: { canonical: ANSWERS_ROUTE, languages: { en: ANSWERS_ROUTE, 'x-default': ANSWERS_ROUTE } },
    openGraph: { type: 'website', siteName: 'Gupta Hospital Bathinda', locale: 'en_IN', title: TITLE, description: DESC, url: ANSWERS_ROUTE },
    ...(locale === 'pa' ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <>
      <AnswersHub />
      <JsonLd data={ldGraph(breadcrumbLd(crumbTrail(ANSWERS_ROUTE, 'en'), 'en'), hubLd())} />
    </>
  );
}
