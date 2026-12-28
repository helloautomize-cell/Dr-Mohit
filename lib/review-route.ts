// Metadata and JSON-LD for pages built from content-review/*.md.
// "Medically reviewed" facts (reviewedBy, lastReviewed) are emitted only once
// the file is marked approved: yes, matching the visible reviewer line.
import type { Metadata } from 'next';
import type { Locale } from '@/i18n/routing';
import { alternates, metaDesc, breadcrumbLd, doctorId, faqLd, ldGraph, SITE_BASE } from './seo';
import { crumbTrail } from './crumbs';
import { plainR, rLang, REVIEWED_ON, type RBlock, type RPage } from './review-pages';

export function reviewMeta(page: RPage, route: string, locale: Locale): Metadata {
  const L = rLang(page, locale);
  const title = plainR(L.metaTitle || L.h1);
  const description = metaDesc(plainR(L.metaDescription));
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
  return ldGraph(
    breadcrumbLd(crumbTrail(route, locale), locale),
    node,
    ...(faqItems.length ? [faqLd(faqItems)] : []),
  );
}
