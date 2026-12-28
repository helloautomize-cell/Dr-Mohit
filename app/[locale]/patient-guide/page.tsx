import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { GUIDE_ROUTE, guideHubLd } from '@/lib/guide';
import { breadcrumbLd, ldGraph } from '@/lib/seo';
import { crumbTrail } from '@/lib/crumbs';
import { JsonLd } from '@/components/JsonLd';
import { GuideHub } from '@/components/guide/GuideHub';

// Search title: short enough not to be cut, ortho and eye first.
const SEO_TITLE = 'Patient Guides: Orthopaedic and Eye Conditions · Gupta Hospital';
const DESC =
  'Plain-language patient guides on shoulder pain, bone health, foot, ankle and hand problems, arthritis, joint replacement preparation, cataract surgery, glaucoma and diabetic eye disease, LASIK and cornea care, eye care for children, depression and anxiety, de-addiction, reviewed by Dr. Mohit Gupta, Dr. Parul Gupta and Dr. Amit Gupta.';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: { absolute: SEO_TITLE },
    description: DESC,
    alternates: { canonical: GUIDE_ROUTE, languages: { en: GUIDE_ROUTE, 'x-default': GUIDE_ROUTE } },
    openGraph: { type: 'website', siteName: 'Gupta Hospital Bathinda', locale: 'en_IN', title: SEO_TITLE, description: DESC, url: GUIDE_ROUTE },
    ...(locale === 'pa' ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <>
      <GuideHub />
      <JsonLd data={ldGraph(breadcrumbLd(crumbTrail(GUIDE_ROUTE, 'en'), 'en'), guideHubLd())} />
    </>
  );
}
