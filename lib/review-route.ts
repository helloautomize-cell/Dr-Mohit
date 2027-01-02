// Metadata and JSON-LD for pages built from content-review/*.md.
// "Medically reviewed" facts (reviewedBy, lastReviewed) are emitted only once
// the file is marked approved: yes, matching the visible reviewer line.
import type { Metadata } from 'next';
import type { Locale } from '@/i18n/routing';
import { alternates, enMeta, metaDesc, breadcrumbLd, procedureLd, conditionLd, doctorId, faqLd, ldGraph, SITE_BASE } from './seo';
import { crumbTrail } from './crumbs';
import { plainR, rLang, REVIEWED_ON, type RBlock, type RPage } from './review-pages';

export function reviewMeta(page: RPage, route: string, locale: Locale): Metadata {
  const L = rLang(page, locale);
  const en = enMeta(route, locale);
  const title = en.title?.absolute ?? plainR(L.metaTitle || L.h1);
  const description = en.description ?? metaDesc(plainR(L.metaDescription));
  return {
    title: { absolute: title },
    description,
    alternates: alternates(route, locale),
    openGraph: {
      type: 'website',
      siteName: 'Gupta Hospital Bathinda',
      locale: locale === 'pa' ? 'pa_IN' : 'en_IN',
      title,
      description,
      url: locale === 'pa' ? `/pa${route}` : route,
      ...(page.image ? { images: [{ url: page.image }] } : {}),
    },
  };
}

const blockText = (b: RBlock): string =>
  b.t === 'p' || b.t === 'h3'
    ? b.x
    : b.t === 'ul' || b.t === 'ol'
      ? b.items.join('. ')
      : [b.head.join(', '), ...b.rows.map((r) => r.join(', '))].join('. ');

export function reviewLd(page: RPage, route: string, locale: Locale) {
  const L = rLang(page, locale);
  const url = `${SITE_BASE}${locale === 'pa' ? '/pa' : ''}${route}`;
  const approved = page.approved === 'yes';
  const isDoctor = !!page.reviewer?.startsWith('Dr.');
  const eye = page.kind === 'eye';
  const node: Record<string, unknown> = {
    '@type': eye ? 'MedicalWebPage' : 'WebPage',
    '@id': `${url}#webpage`,
    name: plainR(L.h1),
    description: plainR(L.metaDescription),
    url,
    inLanguage: locale === 'pa' ? 'pa-IN' : 'en-IN',
    isPartOf: { '@id': `${SITE_BASE}/#website` },
    about: { '@id': `${SITE_BASE}/#hospital` },
    publisher: { '@id': `${SITE_BASE}/#hospital` },
    ...(eye ? { specialty: 'Ophthalmologic', audience: { '@type': 'Patient' } } : {}),
    ...(approved && isDoctor
      ? {
          lastReviewed: REVIEWED_ON,
          reviewedBy: { '@type': 'Physician', '@id': doctorId(page.reviewer!), name: page.reviewer },
        }
      : {}),
  };
  const faq = L.sections.find((s) => s.kind === 'faq');
  const faqItems = (faq?.items ?? [])
    .map((it) => ({ q: plainR(it.h), a: plainR(it.blocks.map(blockText).join(' ')) }))
    .filter((x) => x.q && x.a);
  const extra = TREATMENT_LD[route] ?? [];
  if (extra.length) node.mainEntity = extra.map((n) => ({ '@id': n['@id'] }));
  return ldGraph(
    breadcrumbLd(crumbTrail(route, locale), locale),
    node,
    ...extra,
    ...(faqItems.length ? [faqLd(faqItems)] : []),
  );
}

/** What each eye treatment page covers, as named in its own headings. */
const TREATMENT_LD: Record<string, Record<string, unknown>[]> = {
  '/eye-care/cataract/': [
    procedureLd({ route: '/eye-care/cataract/', name: 'Cataract surgery', alternateName: ['Phaco cataract surgery', 'Phacoemulsification'], procedureType: 'SurgicalProcedure', bodyLocation: 'Eye', specialty: 'Ophthalmologic' }),
    conditionLd({ id: 'cataract', name: 'Cataract', alternateName: ['motiya', 'ਮੋਤੀਆ', 'मोतियाबिंद'] }),
  ],
  '/eye-care/lasik-surgery/': [
    procedureLd({ route: '/eye-care/lasik-surgery/', name: 'LASIK surgery', alternateName: ['LASIK'], procedureType: 'SurgicalProcedure', bodyLocation: 'Eye', specialty: 'Ophthalmologic' }),
  ],
  '/eye-care/glaucoma/': [conditionLd({ id: 'glaucoma', name: 'Glaucoma', alternateName: ['Kala motia'] })],
  '/eye-care/diabetic-retinopathy/': [conditionLd({ id: 'diabetic-retinopathy', name: 'Diabetic retinopathy', alternateName: [] })],
  '/eye-care/cornea/': [conditionLd({ id: 'keratoconus', name: 'Keratoconus', alternateName: [] }), conditionLd({ id: 'corneal-ulcer', name: 'Corneal ulcer', alternateName: [] })],
  '/eye-care/paediatric-ophthalmology/': [conditionLd({ id: 'squint', name: 'Squint', alternateName: [] }), conditionLd({ id: 'lazy-eye', name: 'Lazy eye', alternateName: [] })],
};
