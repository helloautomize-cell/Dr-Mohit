import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';
import { EYE_PAGES, reviewPage } from '@/lib/review-pages';
import { reviewLd, reviewMeta } from '@/lib/review-route';
import { JsonLd } from '@/components/JsonLd';
import { InfoPage } from '@/components/info/InfoPage';
import { EyeDoctorCard, EyeRelated } from '@/components/info/EyeExtras';

// Eye care sub-pages (cataract, LASIK, ...). Text: content-review/<slug>.md.
export const dynamicParams = false;

const leaf = (slug: string) => slug.replace(/^\/eye-care\//, '').replace(/\/$/, '');
const bySlug = (slug: string) => EYE_PAGES.map((id) => reviewPage(id)).find((p) => leaf(p.slug) === slug);

export function generateStaticParams() {
  return EYE_PAGES.map((id) => ({ slug: leaf(reviewPage(id).slug) }));
}

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = bySlug(slug);
  if (!p) return {};
  return reviewMeta(p, p.slug, locale as Locale);
}

export default async function Page({ params }: Params) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const p = bySlug(slug);
  if (!p) notFound();
  const l = locale as Locale;
  return (
    <>
      <InfoPage
        page={p}
        locale={l}
        aside={<EyeDoctorCard locale={l} />}
        after={<EyeRelated current={p.id} locale={l} />}
      />
      <JsonLd data={reviewLd(p, p.slug, l)} />
    </>
  );
}
