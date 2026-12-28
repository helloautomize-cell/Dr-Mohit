// Central SEO helpers (phase 9): locale-aware canonical/hreflang alternates,
// JSON-LD builders (Hospital, WebSite, Physician, MedicalWebPage, FAQPage,
// ItemList) and per-route generateMetadata helpers. Facts come from
// site-config (verified only); anything unconfirmed stays out of schema.
import type { Metadata } from 'next';
import { copy } from './copy';
import type { Locale } from '@/i18n/routing';
import { SITE } from './site-config';

export const SITE_BASE = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://guptahospitalbathinda.com'
).replace(/\/$/, '');

export const stripTags = (s: string) => s.replace(/<[^>]+>/g, '');

/** Canonical + hreflang pair for a route. Each locale self-canonicalizes and
    English is the x-default so unprefixed SERPs land on English. */
export function alternates(route: string, locale: Locale) {
  return {
    canonical: locale === 'pa' ? `/pa${route}` : route,
    languages: { en: route, pa: `/pa${route}`, 'x-default': route },
  };
}

/** Wrap a page's schema nodes in a single @graph: one script per page, every
    entity cross-linked through the shared @ids below. Node-level @context
    keys are dropped — the graph carries one. */
export function ldGraph(...nodes: Record<string, unknown>[]) {
  const graph = nodes.map((n) => {
    const rest = { ...n };
    delete rest['@context'];
    return rest;
  });
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** BreadcrumbList JSON-LD for a resolved crumb trail (see lib/crumbs). */
export function breadcrumbLd(trail: { name: string; href: string }[], locale: Locale) {
  const last = trail[trail.length - 1];
  const base = `${SITE_BASE}${locale === 'pa' ? '/pa' : ''}`;
  return {
    '@type': 'BreadcrumbList',
    '@id': `${base}${last?.href ?? '/'}#breadcrumb`,
    itemListElement: trail.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${base}${it.href}`,
    })),
  };
}

/** MedicalCondition node with the local-language name patients actually search
    (gathiya for arthritis, motiya for cataract). Emitted only where the
    condition is visibly treated on the page. */
export function conditionLd({ id, name, alternateName }: { id: string; name: string; alternateName: string[] }) {
  return {
    '@type': 'MedicalCondition',
    '@id': `${SITE_BASE}/#${id}`,
    name,
    alternateName,
  };
}

/** Search snippets cut off near 160 characters: end at the last full
    sentence that fits, else at a word boundary. */
export function metaDesc(s: string, max = 160): string {
  const t = stripTags(s).replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '));
  if (end > 80) return cut.slice(0, end + 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\s]+$/, '') + '…';
}

/** English search titles that lead with what patients search for (ortho first,
    then eye care) and the town. Visible H1s are unchanged. */
export const EN_TITLES: Record<string, string> = {
  '/': 'Orthopaedic and Eye Hospital in Bathinda | Gupta Hospital',
  '/orthopaedics/': 'Orthopaedics and Joint Replacement, Bathinda · Gupta Hospital',
  '/eye-care/': 'Eye Hospital in Bathinda: Cataract and LASIK · Gupta Hospital',
  '/doctors/': 'Doctors in Bathinda: Orthopaedics and Eye Care · Gupta Hospital',
  '/about/': 'About Gupta Hospital, Bathinda (Since 1980)',
  '/doctors/dr-mohit-gupta/': 'Dr. Mohit Gupta, Orthopaedic Surgeon, Bathinda · Gupta Hospital',
  '/doctors/dr-parul-gupta/': 'Dr. Parul Gupta, Eye Surgeon, Bathinda · Gupta Hospital',
};

/** Route metadata: localized h1 title + lede description + alternates. */
export function pageMeta(
  page: string,
  route: string,
  h1Key: string,
  ledeKey: string,
  locale: Locale,
): Metadata {
  const override = locale === 'en' ? EN_TITLES[route.endsWith('/') ? route : `${route}/`] : undefined;
  return {
    // An H1 that already names the hospital skips the " · Gupta Hospital" template.
    title: override
      ? { absolute: override }
      : /Gupta Hospital/.test(stripTags(copy(page, h1Key, locale)))
      ? { absolute: stripTags(copy(page, h1Key, locale)) }
      : stripTags(copy(page, h1Key, locale)),
    description: metaDesc(copy(page, ledeKey, locale)),
    alternates: alternates(route, locale),
  };
}

/** Date shown in the visible "Last reviewed November 2026" lines. */
export const LAST_REVIEWED = '2026-11-20';

const address = {
  '@type': 'PostalAddress' as const,
  streetAddress: 'Power House Road',
  addressLocality: 'Bathinda',
  addressRegion: 'Punjab',
  postalCode: '151001',
  addressCountry: 'IN',
};

const DOCTOR_IDS = ['dr-mohit-gupta', 'dr-parul-gupta', 'dr-amit-gupta'] as const;

/** Stable @id for a doctor by display name ("Dr. Mohit Gupta" -> #dr-mohit-gupta). */
export const doctorId = (name: string) =>
  `${SITE_BASE}/#${name.toLowerCase().replace(/\./g, '').trim().replace(/\s+/g, '-')}`;

/** Sitewide Hospital entity — emitted once in the root layout. No
    aggregateRating (hospital review schema is intentionally omitted
    site-wide). `geo` carries the pin resolved from the Google Business
    Profile URL; `hasMap` carries the query URL. */
const PRICE_FIELDS = {
  priceRange: 'Estimate given after consultation',
  currenciesAccepted: 'INR',
  paymentAccepted: 'Cash, Cashless insurance, ECHS, CAPF, Ayushman Bharat PM-JAY',
} as const;

export function hospitalLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Hospital',
    '@id': `${SITE_BASE}/#hospital`,
    name: `${SITE.name}, ${SITE.city}`,
    alternateName: 'Gupta Hospital Bathinda',
    url: SITE_BASE,
    logo: `${SITE_BASE}/images/brand/logo-2x.png`,
    image: `${SITE_BASE}/images/brand/logo-2x.png`,
    description: stripTags(
      `${SITE.tagline} One family of doctors on Power House Road since ${SITE.founded}: orthopaedics and joint replacement (Dr. Mohit Gupta), eye care (Dr. Parul Gupta), and psychiatry with a licensed de-addiction centre (Dr. Amit Gupta). Open 24 hours. NABH Entry Level Certified. Empanelled under Ayushman Bharat PM-JAY since ${SITE.pmjaySince}; ECHS and CAPF facility.`,
    ),
    telephone: SITE.phoneMain,
    email: SITE.email,
    // No prices are published (Dr. Mohit's decision, 25 Nov). priceRange is
    // still set, as text, so local-business validators do not flag it missing.
    ...PRICE_FIELDS,
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'Accreditation',
      name: 'NABH Entry Level Certification (SHCO)',
      identifier: 'PESHCO-2018-0614',
      validFrom: '2026-07-21',
      expires: '2028-07-20',
      recognizedBy: {
        '@type': 'Organization',
        name: 'National Accreditation Board for Hospitals & Healthcare Providers',
        url: 'https://www.nabh.co',
      },
    },
    address,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: SITE.geo.latitude,
      longitude: SITE.geo.longitude,
    },
    hasMap: SITE.googleBusiness,
    foundingDate: String(SITE.founded),
    founder: { '@type': 'Person', name: 'Dr. Amrit Gupta', honorificPrefix: 'Dr.', jobTitle: 'Orthopaedic surgeon' },
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'HFR ID',
      value: SITE.hfrId,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '00:00',
      closes: '23:59',
    },
    slogan: SITE.tagline,
    isAcceptingNewPatients: true,
    award: SITE.award,
    // Doctors are linked by @id; their full Physician nodes live on their
    // profile pages.
    employee: DOCTOR_IDS.map((id) => ({ '@id': `${SITE_BASE}/#${id}` })),
    knowsAbout: [
      'Robotic-assisted knee replacement',
      'Knee replacement',
      'Hip replacement',
      'Fracture care',
      'Arthroscopy',
      'Sports injuries',
      'Back pain',
      'Cataract surgery',
      'Glaucoma',
      'Retina',
      "Children's eye care",
      'Depression',
      'Anxiety',
      'Sleep problems',
      'De-addiction',
      'Alcohol and drug addiction',
    ],
    knowsLanguage: ['en-IN', 'pa-IN', 'hi-IN'],
    // Ayushman Bharat PM-JAY empanelment, as published on the site.
    healthPlanNetworkId: 'Ayushman Bharat PM-JAY',
    medicalSpecialty: ['Orthopedic', 'Ophthalmologic', 'Psychiatric'],
    availableService: [
      { '@type': 'MedicalProcedure', name: 'Robotic-assisted knee replacement' },
      { '@type': 'MedicalProcedure', name: 'Knee and hip replacement' },
      { '@type': 'MedicalProcedure', name: 'Fracture and trauma care' },
      {
        '@type': 'MedicalProcedure',
        name: 'Arthroscopy and sports injury treatment',
      },
      { '@type': 'MedicalTherapy', name: 'Back pain clinic' },
      { '@type': 'MedicalProcedure', name: 'Cataract surgery (phacoemulsification)' },
      { '@type': 'MedicalTherapy', name: 'Psychiatry and de-addiction treatment' },
    ],
    areaServed: SITE.serviceTowns.map((t) => ({
      '@type': 'City',
      name: t,
    })),
    sameAs: [SITE.social.youtube, SITE.social.instagram, SITE.social.facebook, SITE.googleBusiness],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: SITE.phoneMain,
        contactType: 'appointments',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi', 'Punjabi'],
      },
      {
        '@type': 'ContactPoint',
        telephone: SITE.phoneEye,
        contactType: 'customer support',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi', 'Punjabi'],
      },
    ],
  };
}

/** WebSite entity — emitted on the home page. */
export function websiteLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_BASE}/#website`,
    name: `${SITE.name} ${SITE.city}`,
    url: `${SITE_BASE}${locale === 'pa' ? '/pa' : ''}/`,
    inLanguage: locale === 'pa' ? 'pa-IN' : 'en-IN',
    publisher: { '@id': `${SITE_BASE}/#hospital` },
  };
}

/** Physician JSON-LD for a doctor profile page. `credentials` are the
    confirmed qualification strings only (unconfirmed ones stay as
    [CONFIRM] chips in the UI, never in schema). */
export function physicianLd({
  id,
  name,
  dept,
  route,
  image,
  credentials,
  award,
  jobTitle,
  description,
  knowsAbout = [],
  identifier,
  alumniOf = [],
}: {
  /** stable entity slug, e.g. 'dr-mohit-gupta' -> SITE_BASE/#dr-mohit-gupta */
  id: string;
  name: string;
  dept: string;
  route: string;
  image: string;
  credentials: string[];
  award?: string;
  jobTitle?: string;
  description?: string;
  knowsAbout?: string[];
  /** Medical council registration, only when confirmed. */
  identifier?: { council: string; number: string };
  /** Institutions where the doctor trained (fellowships). */
  alumniOf?: { name: string; country: string }[];
}) {
  const physician = {
    '@type': 'Physician',
    '@id': `${SITE_BASE}/#${id}`,
    name,
    honorificPrefix: 'Dr.',
    ...(jobTitle ? { jobTitle } : {}),
    ...(description ? { description } : {}),
    medicalSpecialty: dept,
    url: `${SITE_BASE}${route}`,
    image,
    mainEntityOfPage: { '@id': `${SITE_BASE}${route}#profile` },
    worksFor: { '@id': `${SITE_BASE}/#hospital` },
    hospitalAffiliation: { '@id': `${SITE_BASE}/#hospital` },
    // Physician is a local business type: it carries the hospital's address,
    // phone and hours so profile results never show as incomplete.
    address,
    telephone: SITE.phoneMain,
    ...PRICE_FIELDS,
    geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.latitude, longitude: SITE.geo.longitude },
    hasMap: SITE.googleBusiness,
    isAcceptingNewPatients: true,
    availableLanguage: ['English', 'Hindi', 'Punjabi'],
    knowsLanguage: ['en-IN', 'hi-IN', 'pa-IN'],
    ...(knowsAbout.length ? { knowsAbout } : {}),
    ...(id === 'dr-mohit-gupta' ? { sameAs: Object.values(SITE.socialMohit) } : {}),
    ...(identifier
      ? {
          identifier: {
            '@type': 'PropertyValue',
            propertyID: `${identifier.council} registration number`,
            value: identifier.number,
          },
        }
      : {}),
    ...(alumniOf.length
      ? {
          alumniOf: alumniOf.map((o) => ({
            '@type': 'Hospital',
            name: o.name,
            address: { '@type': 'PostalAddress', addressCountry: o.country },
          })),
        }
      : {}),
    hasCredential: credentials.map((c) => ({
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'degree or certification',
      name: c,
    })),
    ...(award ? { award } : {}),
  };
  return physician;
}

/** ProfilePage wrapper for a doctor page (Google's profile-page format). */
export function profilePageLd({ id, route, name, locale }: { id: string; route: string; name: string; locale: Locale }) {
  return {
    '@type': 'ProfilePage',
    '@id': `${SITE_BASE}${route}#profile`,
    url: `${SITE_BASE}${locale === 'pa' ? '/pa' : ''}${route}`,
    name,
    inLanguage: locale === 'pa' ? 'pa-IN' : 'en-IN',
    isPartOf: { '@id': `${SITE_BASE}/#website` },
    mainEntity: { '@id': `${SITE_BASE}/#${id}` },
    dateModified: LAST_REVIEWED,
  };
}

/** MedicalWebPage for a department/treatment page. `reviewer` is the
    specialist who leads that department. */
export function medicalWebPageLd({
  page,
  route,
  h1Key,
  ledeKey,
  locale,
  reviewer,
  speakable = true,
}: {
  page: string;
  route: string;
  h1Key: string;
  ledeKey: string;
  locale: Locale;
  reviewer: { name: string; specialty: string };
  speakable?: boolean;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    '@id': `${SITE_BASE}${route}#webpage`,
    name: stripTags(copy(page, h1Key, locale)),
    description: stripTags(copy(page, ledeKey, locale)),
    url: `${SITE_BASE}${locale === 'pa' ? '/pa' : ''}${route}`,
    inLanguage: locale === 'pa' ? 'pa-IN' : 'en-IN',
    isPartOf: { '@id': `${SITE_BASE}/#website` },
    about: { '@id': `${SITE_BASE}/#hospital` },
    lastReviewed: LAST_REVIEWED,
    dateModified: LAST_REVIEWED,
    specialty: reviewer.specialty,
    audience: { '@type': 'Patient' },
    publisher: { '@id': `${SITE_BASE}/#hospital` },
    author: { '@type': 'Physician', '@id': doctorId(reviewer.name), name: reviewer.name },
    reviewedBy: {
      '@type': 'Physician',
      '@id': doctorId(reviewer.name),
      name: reviewer.name,
      medicalSpecialty: reviewer.specialty,
      worksFor: { '@id': `${SITE_BASE}/#hospital` },
    },
    ...(speakable
      ? {
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['.ph h1', '.ph .lede', '.hero h1', '.hero .lede'],
          },
        }
      : {}),
  };
}

/** FAQPage JSON-LD mirroring exactly the visible accordion items. */
export function faqLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: stripTags(q),
      acceptedAnswer: { '@type': 'Answer', text: stripTags(a) },
    })),
  };
}

/** ItemList JSON-LD (e.g. the three doctors on /doctors/). */
export function itemListLd(
  items: { name: string; url: string; position?: number }[],
  name: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: it.position ?? i + 1,
      name: it.name,
      url: it.url.startsWith('http') ? it.url : `${SITE_BASE}${it.url}`,
    })),
  };
}
