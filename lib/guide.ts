// Patient guide: 36 doctor-approved articles under /patient-guide/ in six
// clusters (shoulder pain and injuries; osteoporosis and bone health; foot,
// ankle and hand problems; arthritis and joint health; cataract; glaucoma
// and diabetic eye care). Text lives in resources/content/patient-guide.en.json
// (batch 1 approved 12 Dec 2026, batch 2 approved 15 Dec 2026) and
// resources/content/patient-guide-eye/ (batch 3, the eye guides by Dr. Parul
// Gupta, approved 19 Dec 2026) and is rendered unchanged. Server-only: this
// module is imported by server components and the sitemap; breadcrumb labels
// come from the small lib/guide-crumbs.json instead.
import raw from '../resources/content/patient-guide.en.json';
import eye25 from '../resources/content/patient-guide-eye/25-cataract-surgery-guide.json';
import eye26 from '../resources/content/patient-guide-eye/26-early-signs-of-cataract.json';
import eye27 from '../resources/content/patient-guide-eye/27-cataract-lens-options.json';
import eye28 from '../resources/content/patient-guide-eye/28-phaco-vs-msics-cataract-surgery.json';
import eye29 from '../resources/content/patient-guide-eye/29-dos-and-donts-after-cataract-surgery.json';
import eye30 from '../resources/content/patient-guide-eye/30-cataract-surgery-diabetes.json';
import eye31 from '../resources/content/patient-guide-eye/31-glaucoma-diabetic-retinopathy-screening-treatment.json';
import eye32 from '../resources/content/patient-guide-eye/32-eye-pressure-iop-test-normal-range.json';
import eye33 from '../resources/content/patient-guide-eye/33-glaucoma-eye-drops-how-to-use.json';
import eye34 from '../resources/content/patient-guide-eye/34-glaucoma-risk-factors.json';
import eye35 from '../resources/content/patient-guide-eye/35-diabetic-macular-oedema-symptoms-treatment.json';
import eye36 from '../resources/content/patient-guide-eye/36-diabetic-retinopathy-laser-what-to-expect.json';
import type { IconName } from '@/components/icons';
import { SITE_BASE, doctorId } from './seo';

export type GuideBlock =
  | { t: 'p'; x: string }
  | { t: 'h3'; x: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] };

export interface GuideSection {
  h: string;
  kind: 'body' | 'when';
  blocks: GuideBlock[];
}

export type GuideClusterId = 'shoulder' | 'bone' | 'foot-hand' | 'arthritis' | 'cataract' | 'eye-screening';

export interface Guide {
  n: number;
  slug: string;
  title: string;
  description: string;
  h1: string;
  primaryKeyword: string;
  cluster: GuideClusterId;
  pillar: boolean;
  icon: IconName;
  readMin: number;
  /** Reviewing doctor. Omitted = Dr. Mohit Gupta (orthopaedics). */
  doctor?: 'parul';
  published: string;
  reviewed: string;
  crumb: string;
  about?: { '@type': string; name: string };
  intro: GuideBlock[];
  quick: string;
  body: GuideSection[];
  keyPoints: string[];
  finalThoughts: GuideBlock[];
  faqs: { q: string; a: string }[];
  consult: string;
  related: { text: string; href: string }[];
  disclaimer: string;
}

// Batch 3 (eye guides, Dr. Parul Gupta): one JSON file per article.
const EYE_GUIDES = [eye25, eye26, eye27, eye28, eye29, eye30, eye31, eye32, eye33, eye34, eye35, eye36] as unknown as Guide[];

export const GUIDES = [...(raw as unknown as Guide[]), ...EYE_GUIDES];

export const GUIDE_ROUTE = '/patient-guide/';
export const guideRoute = (slug: string) => `/patient-guide/${slug}/`;

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export interface GuideCluster {
  id: GuideClusterId;
  name: string;
  icon: IconName;
}

// Hub order: pillar article first, then its supporting articles in order.
export const GUIDE_CLUSTERS: GuideCluster[] = [
  { id: 'shoulder', name: 'Shoulder Pain and Injuries', icon: 'arm' },
  { id: 'bone', name: 'Osteoporosis and Bone Health', icon: 'bone' },
  { id: 'foot-hand', name: 'Foot, Ankle and Hand Problems', icon: 'walk' },
  { id: 'arthritis', name: 'Arthritis Beyond the Knee and Joint Health', icon: 'body' },
  { id: 'cataract', name: 'Cataract Surgery and Eye Care', icon: 'cataract' },
  { id: 'eye-screening', name: 'Glaucoma and Diabetic Eye Disease', icon: 'lens' },
];

export const guidesIn = (id: GuideClusterId) => GUIDES.filter((g) => g.cluster === id).sort((a, b) => a.n - b.n);

export const pillarOf = (g: Guide) => GUIDES.find((x) => x.cluster === g.cluster && x.pillar);

const CROSS_CLUSTER: Record<GuideClusterId, GuideClusterId> = {
  shoulder: 'bone',
  bone: 'shoulder',
  'foot-hand': 'arthritis',
  arthritis: 'foot-hand',
  cataract: 'eye-screening',
  'eye-screening': 'cataract',
};

/** Related guides for one page: the rest of its cluster, pillar first, then
    the closest related cluster's pillar. */
export function relatedGuides(g: Guide, max = 6): Guide[] {
  const own = guidesIn(g.cluster).filter((x) => x.slug !== g.slug);
  const other = GUIDES.find((x) => x.cluster === CROSS_CLUSTER[g.cluster] && x.pillar);
  return [...own, ...(other ? [other] : [])].slice(0, max);
}

export const anchorId = (h: string) =>
  h
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Plain text of an inline-markdown string (schema, meta). */
export const plainMd = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[(.+?)\]\((.+?)\)/g, '$1');

const abs = (href: string) => (href.startsWith('http') ? href : `${SITE_BASE}${href}`);

/** JSON-LD nodes for one guide page (MedicalWebPage + FAQPage). Entities are
    linked by the site's existing @ids: the hospital, the website and
    Dr. Mohit Gupta's Physician node. No duplicate entity nodes. */
export function guideLd(g: Guide) {
  const route = guideRoute(g.slug);
  const url = `${SITE_BASE}${route}`;
  const pillar = pillarOf(g);
  const reviewer = g.doctor === 'parul' ? 'Dr. Parul Gupta' : 'Dr. Mohit Gupta';
  return [
    {
      '@type': 'MedicalWebPage',
      '@id': `${url}#webpage`,
      url,
      name: g.h1,
      headline: g.title,
      description: g.description,
      abstract: plainMd(g.quick),
      inLanguage: 'en-IN',
      isPartOf: { '@id': `${SITE_BASE}/#website` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
      ...(g.about ? { about: { ...g.about }, mainEntity: { ...g.about } } : {}),
      keywords: g.primaryKeyword,
      audience: { '@type': 'Patient' },
      specialty: g.doctor === 'parul' ? 'Ophthalmic' : 'Orthopedic',
      timeRequired: `PT${g.readMin}M`,
      datePublished: g.published,
      dateModified: g.reviewed,
      lastReviewed: g.reviewed,
      author: { '@id': `${SITE_BASE}/#hospital` },
      publisher: { '@id': `${SITE_BASE}/#hospital` },
      reviewedBy: { '@type': 'Physician', '@id': doctorId(reviewer), name: reviewer },
      relatedLink: [
        ...(pillar && pillar.slug !== g.slug ? [abs(guideRoute(pillar.slug))] : []),
        ...relatedGuides(g).map((r) => abs(guideRoute(r.slug))),
      ],
      significantLink: abs(g.doctor === 'parul' ? '/doctors/dr-parul-gupta/' : '/doctors/dr-mohit-gupta/'),
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.ans-hero h1', '.ans-direct p'] },
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      inLanguage: 'en-IN',
      isPartOf: { '@id': `${url}#webpage` },
      mainEntity: g.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: plainMd(f.a) },
      })),
    },
  ];
}

export function guideHubLd() {
  const url = `${SITE_BASE}${GUIDE_ROUTE}`;
  return {
    '@type': 'CollectionPage',
    '@id': `${url}#webpage`,
    url,
    name: 'Patient guides from Gupta Hospital',
    description:
      'Plain-language guides on shoulder pain, bone health, foot, ankle and hand problems, arthritis, joint replacement preparation, cataract surgery, glaucoma and diabetic eye disease, reviewed by Dr. Mohit Gupta and Dr. Parul Gupta.',
    inLanguage: 'en-IN',
    isPartOf: { '@id': `${SITE_BASE}/#website` },
    breadcrumb: { '@id': `${url}#breadcrumb` },
    publisher: { '@id': `${SITE_BASE}/#hospital` },
    reviewedBy: { '@type': 'Physician', '@id': doctorId('Dr. Mohit Gupta'), name: 'Dr. Mohit Gupta' },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: GUIDES.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE_BASE}${guideRoute(g.slug)}`,
        name: g.h1,
      })),
    },
  };
}
