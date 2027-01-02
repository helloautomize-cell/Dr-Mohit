import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';
import { ORTHO_SUBPAGES } from '@/lib/copy';
import { orthoMeta, orthoMedicalWebPageLd } from '@/lib/ortho-seo';
import { breadcrumbLd, conditionLd, ldGraph, procedureLd } from '@/lib/seo';
import { crumbTrail } from '@/lib/crumbs';
import { JsonLd } from '@/components/JsonLd';
import { KneeHipPage } from '@/components/pages/KneeHipPage';

const ROUTE = '/orthopaedics/knee-and-hip-replacement/';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return orthoMeta(ORTHO_SUBPAGES.kneeHip, ROUTE, 'Knee and Hip Replacement', 'When arthritis has worn', locale as Locale);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const l = locale as Locale;
  return (
    <>
      <KneeHipPage locale={l} />
      <JsonLd
        data={ldGraph(
          breadcrumbLd(crumbTrail(ROUTE, l), l),
          procedureLd({ route: ROUTE, name: 'Knee replacement', alternateName: ['Total knee replacement'], procedureType: 'SurgicalProcedure', bodyLocation: 'Knee', specialty: 'Orthopedic' }),
          procedureLd({ route: ROUTE, name: 'Hip replacement', procedureType: 'SurgicalProcedure', bodyLocation: 'Hip', specialty: 'Orthopedic' }),
          orthoMedicalWebPageLd(ORTHO_SUBPAGES.kneeHip, ROUTE, 'Knee and Hip Replacement', 'When arthritis has worn', l),
          conditionLd({
            id: 'osteoarthritis',
            name: 'Osteoarthritis',
            alternateName: ['gathiya', 'ਗਠੀਯਾ', 'घुटनों का दर्द'],
          }),
        )}
      />
    </>
  );
}
