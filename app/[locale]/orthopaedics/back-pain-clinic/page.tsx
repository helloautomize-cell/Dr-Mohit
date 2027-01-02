import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';
import { ORTHO_SUBPAGES } from '@/lib/copy';
import { orthoMeta, orthoMedicalWebPageLd } from '@/lib/ortho-seo';
import { breadcrumbLd, ldGraph, procedureLd } from '@/lib/seo';
import { crumbTrail } from '@/lib/crumbs';
import { JsonLd } from '@/components/JsonLd';
import { BackPainPage } from '@/components/pages/BackPainPage';

const ROUTE = '/orthopaedics/back-pain-clinic/';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return orthoMeta(ORTHO_SUBPAGES.backPain, ROUTE, 'Back Pain Clinic', 'Low back pain, sciatica', locale as Locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const l = locale as Locale;
  return (
    <>
      <BackPainPage locale={l} />
      <JsonLd
        data={ldGraph(
          breadcrumbLd(crumbTrail(ROUTE, l), l),
          procedureLd({ route: ROUTE, name: 'Back pain treatment', type: 'MedicalTherapy', bodyLocation: 'Spine', specialty: 'Orthopedic' }),
          orthoMedicalWebPageLd(ORTHO_SUBPAGES.backPain, ROUTE, 'Back Pain Clinic', 'Low back pain, sciatica', l),
        )}
      />
    </>
  );
}
