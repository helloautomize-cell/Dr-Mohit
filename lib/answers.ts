// Patient answers: 30 doctor-approved question pages under /answers/.
// Text lives in resources/content/answers.en.json (approved by Dr. Mohit
// Gupta, 19 Nov 2026) and is rendered unchanged. Server-only: this module is
// imported by server components and the sitemap, never by client chrome
// (breadcrumb labels come from the small lib/answers-crumbs.json instead).
import raw from '../resources/content/answers.en.json';
import type { IconName } from '@/components/icons';
import { SITE_BASE, doctorId, stripTags } from './seo';

export type Block =
  | { t: 'p'; x: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] };

export interface AnswerSection {
  h: string;
  kind: 'body' | 'case' | 'when' | 'note';
  blocks: Block[];
}

export interface Answer {
  n: number;
  slug: string;
  title: string;
  description: string;
  h1: string;
  primaryKeyword: string;
  cluster: string;
  level: string;
  pillar: string;
  linksOut: string[];
  linksIn: string[];
  reviewed: string;
  crumb: string;
  about?: { '@type': string; name: string };
  quick: string;
  keyPoints: string[];
  body: AnswerSection[];
  faqs: { q: string; a: string }[];
  consult: string;
  related: { text: string; href: string }[];
  refs: string[];
  disclaimer: string;
}

export const ANSWERS = raw as unknown as Answer[];

export const ANSWERS_ROUTE = '/answers/';
export const answerRoute = (slug: string) => `/answers/${slug}/`;

/** Doctor's approval date of the file; used as published and reviewed date. */
export const ANSWERS_PUBLISHED = '2026-11-19';

export function getAnswer(slug: string): Answer | undefined {
  return ANSWERS.find((a) => a.slug === slug);
}

export interface Cluster {
  name: string;
  pillar: string;
  pillarTitle: string;
  icon: IconName;
}

// Topic groups, in hub order. Pillar = the existing service page each group
// supports ("Main page on this topic").
export const CLUSTERS: Cluster[] = [
  { name: 'Knee pain and arthritis', pillar: '/orthopaedics/', pillarTitle: 'Orthopaedics at Gupta Hospital', icon: 'bone' },
  { name: 'Knee replacement', pillar: '/orthopaedics/knee-and-hip-replacement/', pillarTitle: 'Knee and hip replacement', icon: 'balance' },
  { name: 'Robotic knee replacement', pillar: '/orthopaedics/robotic-knee-replacement/', pillarTitle: 'Robotic knee replacement', icon: 'assess' },
  { name: 'Hip replacement', pillar: '/orthopaedics/knee-and-hip-replacement/', pillarTitle: 'Knee and hip replacement', icon: 'ot' },
  { name: 'Fractures and trauma', pillar: '/orthopaedics/fractures-and-trauma/', pillarTitle: 'Fractures and trauma', icon: 'xray' },
  { name: 'Arthroscopy and sports injuries', pillar: '/orthopaedics/arthroscopy-and-sports-injuries/', pillarTitle: 'Arthroscopy and sports injuries', icon: 'walk' },
  { name: 'Back pain, slip disc and sciatica', pillar: '/orthopaedics/back-pain-clinic/', pillarTitle: 'Back pain clinic', icon: 'body' },
];

export const clusterOf = (a: Answer) => CLUSTERS.find((c) => c.name === a.cluster) ?? CLUSTERS[0]!;

export const answersIn = (cluster: string) => ANSWERS.filter((a) => a.cluster === cluster);

/** Related answers for one page: the file's own answer links first, then the
    rest of its topic group, de-duplicated, without the page itself. */
export function relatedAnswers(a: Answer, max = 6): Answer[] {
  const slugs = [
    ...a.linksOut.filter((s) => !s.startsWith('/')),
    ...a.linksIn.filter((s) => !s.startsWith('/')),
    ...answersIn(a.cluster).map((x) => x.slug),
  ];
  const seen = new Set<string>([a.slug]);
  const out: Answer[] = [];
  for (const s of slugs) {
    if (seen.has(s)) continue;
    seen.add(s);
    const hit = getAnswer(s);
    if (hit) out.push(hit);
  }
  return out.slice(0, max);
}

// Answer pages listed on each existing service page ("Patient answers" block):
// every answer whose main page it is, plus the extra links set out in the
// approved file's reverse-link table.
const EXTRA_ON_PAGE: Record<string, string[]> = {
  '/orthopaedics/': ['walking-after-knee-replacement'],
};

export function answersForPage(route: string): Answer[] {
  const list = ANSWERS.filter((a) => a.pillar === route);
  for (const s of EXTRA_ON_PAGE[route] ?? []) {
    const hit = getAnswer(s);
    if (hit && !list.includes(hit)) list.push(hit);
  }
  return list;
}

/** Heading icon: one per section, chosen from the site's own icon set. */
export function sectionIcon(s: AnswerSection): IconName {
  if (s.kind === 'case') return 'file';
  if (s.kind === 'when') return 'shield';
  if (s.kind === 'note') return 'chat';
  const h = s.h.toLowerCase();
  const rules: [RegExp, IconName][] = [
    [/cost|price|insurance|ayushman|estimate|cheaper|expensive/, 'card'],
    [/myth|bone-setter|bone setter|oil massage|rude/, 'bulb'],
    [/legal/, 'file'],
    [/robot|velys|ct scan/, 'assess'],
    [/physio|exercise|rehabilitation|stage/, 'physio'],
    [/walk|recover|timeline|limp|week/, 'walk'],
    [/diagnos|test|x-ray|mri|know if|tell .* from|consultation|examin/, 'xray'],
    [/surgery|operation|procedure|arthroscopy|repair|trimming|replacement|partial|total|candidate|suitable|eligib/, 'ot'],
    [/injection|medicine|supplement|treat|relief/, 'pill'],
    [/home|family|families|daily|habit|diet|lifestyle|workstation|prevent|prepare/, 'home'],
    [/opinion|question|ask|which doctor|doctor should/, 'talk'],
    [/elderly|older|age/, 'family'],
    [/cause|why|what happens|what is|difference/, 'bulb'],
  ];
  for (const [re, icon] of rules) if (re.test(h)) return icon;
  return 'bone';
}

export const anchorId = (h: string) =>
  h
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Plain text of an inline-markdown string (schema, meta). */
export const plainMd = (s: string) =>
  stripTags(s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[(.+?)\]\((.+?)\)/g, '$1'));

const abs = (href: string) => (href.startsWith('http') ? href : `${SITE_BASE}${href}`);

/** JSON-LD nodes for one answer page (MedicalWebPage + FAQPage). Entities are
    linked by the site's existing @ids: the hospital, the website and
    Dr. Mohit Gupta's Physician node. No duplicate entity nodes. */
export function answerLd(a: Answer) {
  const route = answerRoute(a.slug);
  const url = `${SITE_BASE}${route}`;
  const cluster = clusterOf(a);
  return [
    {
      '@type': 'MedicalWebPage',
      '@id': `${url}#webpage`,
      url,
      name: a.h1,
      headline: a.title,
      description: a.description,
      abstract: plainMd(a.quick),
      inLanguage: 'en-IN',
      isPartOf: { '@id': `${SITE_BASE}/#website` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
      ...(a.about ? { about: { ...a.about }, mainEntity: { ...a.about } } : {}),
      keywords: a.primaryKeyword,
      audience: { '@type': 'Patient' },
      specialty: 'Orthopedic',
      datePublished: ANSWERS_PUBLISHED,
      dateModified: a.reviewed,
      lastReviewed: a.reviewed,
      author: { '@id': `${SITE_BASE}/#hospital` },
      publisher: { '@id': `${SITE_BASE}/#hospital` },
      reviewedBy: { '@type': 'Physician', '@id': doctorId('Dr. Mohit Gupta'), name: 'Dr. Mohit Gupta' },
      relatedLink: [abs(cluster.pillar), ...relatedAnswers(a).map((r) => abs(answerRoute(r.slug)))],
      significantLink: abs('/doctors/dr-mohit-gupta/'),
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.ans-hero h1', '.ans-direct p'] },
      citation: a.refs.map((r) => ({ '@type': 'CreativeWork', name: r })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      inLanguage: 'en-IN',
      isPartOf: { '@id': `${url}#webpage` },
      mainEntity: a.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: plainMd(f.a) },
      })),
    },
  ];
}

export function hubLd() {
  const url = `${SITE_BASE}${ANSWERS_ROUTE}`;
  return {
    '@type': 'CollectionPage',
    '@id': `${url}#webpage`,
    url,
    name: 'Patient answers from Gupta Hospital orthopaedics',
    description:
      'Plain answers to the questions patients ask about knee pain, joint replacement, robotic knee surgery, fractures, sports injuries and back pain, reviewed by Dr. Mohit Gupta.',
    inLanguage: 'en-IN',
    isPartOf: { '@id': `${SITE_BASE}/#website` },
    breadcrumb: { '@id': `${url}#breadcrumb` },
    publisher: { '@id': `${SITE_BASE}/#hospital` },
    reviewedBy: { '@type': 'Physician', '@id': doctorId('Dr. Mohit Gupta'), name: 'Dr. Mohit Gupta' },
    datePublished: ANSWERS_PUBLISHED,
    dateModified: ANSWERS_PUBLISHED,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: ANSWERS.length,
      itemListElement: CLUSTERS.flatMap((c) => answersIn(c.name)).map((a, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: a.h1,
        url: `${SITE_BASE}${answerRoute(a.slug)}`,
      })),
    },
  };
}
