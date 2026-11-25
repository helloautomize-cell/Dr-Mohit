// Pages written for the doctor's review: text lives in content-review/*.md,
// compiled to resources/content/review-pages.json by
// scripts/gen-review-pages.mjs (prebuild). Server-only.
import raw from '../resources/content/review-pages.json';
import type { Locale } from '@/i18n/routing';

export type RBlock =
  | { t: 'p'; x: string }
  | { t: 'h3'; x: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] };

export type RSection = {
  h: string;
  kind: 'text' | 'cards' | 'steps' | 'urgent' | 'faq' | 'form' | 'note' | 'grid' | 'tool' | 'cta' | 'list' | 'testimonials';
  blocks: RBlock[];
  items: { h: string; blocks: RBlock[] }[];
  form: Record<string, string>;
};

export type RLang = {
  metaTitle: string;
  metaDescription: string;
  label: string;
  h1: string;
  lede: RBlock[];
  sections: RSection[];
};

export type RPage = {
  id: string;
  slug: string;
  kind: string;
  icon?: string;
  image?: string;
  reviewer?: string;
  reviewerHref?: string;
  approved?: string;
  form?: string;
  file: string;
  en: RLang;
  pa: RLang;
};

export const REVIEW_PAGES = raw as unknown as Record<string, RPage>;

export function reviewPage(id: string): RPage {
  const p = REVIEW_PAGES[id];
  if (!p) throw new Error(`review page "${id}" missing: add content-review/<slug>.md`);
  return p;
}

export const rLang = (p: RPage, l: Locale): RLang => (l === 'pa' ? p.pa : p.en);

/** Eye care sub-pages, in menu order. */
export const EYE_PAGES = [
  'eye-cataract',
  'eye-lasik',
  'eye-diabetic-retinopathy',
  'eye-glaucoma',
  'eye-cornea',
  'eye-paediatric',
] as const;

/** Text of a string with review markers removed (meta, schema). */
export const plainR = (s: string) =>
  s
    .replace(/\s*\[(?:CONFIRM|TODO):[^\]]*\]/g, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\[(.+?)\]\((.+?)\)/g, '$1')
    .trim();

/** Date the hospital approved the content-review pages (shown and in schema). */
export const REVIEWED_ON = '2026-11-25';
