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
import { SportsInjuriesPage } from '@/components/pages/SportsInjuriesPage';

const ROUTE = '/orthopaedics/arthroscopy-and-sports-injuries/';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return orthoMeta(ORTHO_SUBPAGES.sports, ROUTE, 'Arthroscopy and Sports Injuries', 'Twisted knees, torn ligaments', locale as Locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const l = locale as Locale;
  return (
    <>
      <SportsInjuriesPage locale={l} />
      <JsonLd
        data={ldGraph(
          breadcrumbLd(crumbTrail(ROUTE, l), l),
          procedureLd({ route: ROUTE, name: 'Arthroscopy', alternateName: ['Keyhole joint surgery'], procedureType: 'SurgicalProcedure', specialty: 'Orthopedic' }),
          orthoMedicalWebPageLd(ORTHO_SUBPAGES.sports, ROUTE, 'Arthroscopy and Sports Injuries', 'Twisted knees, torn ligaments', l),
        )}
      />
    </>
  );
}
