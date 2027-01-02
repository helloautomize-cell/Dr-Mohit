import type { Locale } from '@/i18n/routing';
import NAV_LABELS from './nav-labels.json';

// Single source of truth for all navigation structure (header, mobile menu,
// footer columns, breadcrumbs, legal pages). Copy resolves through lib/copy
// (site-content.en-pa.json) for page strings and messages/*.json for chrome.

export interface NavItem {
  /** copy lookup key in `global` page (exact English source string) */
  key: string;
  /** path under the locale root, e.g. "/orthopaedics/" */
  href: string;
  /** dropdown shown for this item in the header and mobile menu */
  menu?: 'ortho' | 'eye' | 'answers';
}

// Main navigation: 8 items at most. Careers, Feedback, BMI and Insurance/TPA
// live in the footer (FOOTER_EXTRA).
export const NAV_MAIN: NavItem[] = [
  { key: 'Orthopaedics', href: '/orthopaedics/', menu: 'ortho' },
  { key: 'Eye care', href: '/eye-care/', menu: 'eye' },
  { key: 'Mental health', href: '/mental-health/' },
  { key: 'Doctors', href: '/doctors/' },
  { key: 'Patient Answers', href: '/answers/', menu: 'answers' },
  { key: 'Patient Guide', href: '/patient-guide/' },
  { key: 'International patients', href: '/international-patients/' },
  { key: 'About', href: '/about/' },
  { key: 'Media', href: '/media/' },
];

// Eye care dropdown entries.
export const EYE_MENU: NavItem[] = [
  { key: 'Eye care overview', href: '/eye-care/' },
  { key: 'Cataract', href: '/eye-care/cataract/' },
  { key: 'LASIK surgery', href: '/eye-care/lasik-surgery/' },
  { key: 'Diabetic retinopathy', href: '/eye-care/diabetic-retinopathy/' },
  { key: 'Glaucoma', href: '/eye-care/glaucoma/' },
  { key: 'Cornea', href: '/eye-care/cornea/' },
  { key: 'Paediatric ophthalmology', href: '/eye-care/paediatric-ophthalmology/' },
];

// Less-used pages, linked from the footer.
export const FOOTER_EXTRA: NavItem[] = [
  { key: 'Plan your visit', href: '/plan-your-visit/' },
  { key: 'Insurance and TPA', href: '/insurance-and-tpa/' },
  { key: 'Careers', href: '/careers/' },
  { key: 'Patient feedback', href: '/patient-feedback/' },
  { key: 'BMI calculator', href: '/bmi-calculator/' },
];

// Orthopaedics dropdown entries (compact grid).
export const ORTHO_MENU: NavItem[] = [
  { key: 'Orthopaedics overview', href: '/orthopaedics/' },
  { key: 'Robotic knee replacement', href: '/orthopaedics/robotic-knee-replacement/' },
  { key: 'Knee and hip replacement', href: '/orthopaedics/knee-and-hip-replacement/' },
  { key: 'Fractures and trauma', href: '/orthopaedics/fractures-and-trauma/' },
  { key: 'Arthroscopy and sports injuries', href: '/orthopaedics/arthroscopy-and-sports-injuries/' },
  { key: 'Back pain clinic', href: '/orthopaedics/back-pain-clinic/' },
];

// Patient answers hub ("View all answers" in the Patient Answers dropdown).
export const ANSWERS_ITEM: NavItem = { key: 'Patient answers', href: '/answers/' };

export const LEGAL_PAGES: NavItem[] = [
  { key: 'Privacy policy', href: '/privacy-policy/' },
  { key: 'Terms of use', href: '/terms-of-use/' },
  { key: 'Medical disclaimer', href: '/medical-disclaimer/' },
  { key: 'Editorial & medical review', href: '/editorial-and-medical-review-policy/' },
  { key: 'Patient rights', href: '/patient-rights-and-responsibilities/' },
  { key: 'Cancellation & refund', href: '/appointment-cancellation-and-refund/' },
  { key: 'Accessibility', href: '/accessibility-statement/' },
];

/** Breadcrumb: path segment -> page key in the content JSON. */
const SEGMENT_PAGE: Record<string, string> = {
  'orthopaedics': 'orthopaedics',
  'robotic-knee': 'robotic-knee',
  'eye-care': 'eye-care',
  'mental-health': 'mental-health',
  'doctors': 'doctors',
  'about': 'about',
  'media': 'media',
  'contact': 'contact',
  'styleguide': 'styleguide',
  'thank-you': 'thank-you',
  'legal': 'legal',
};

export function pageForSegment(seg: string): string | undefined {
  return SEGMENT_PAGE[seg];
}

/** Resolve a chrome label from the build-generated map (gen-nav-labels.mjs).
    Client-safe: no content-JSON import, so nav chrome never bundles copy(). */
export function navLabel(key: string, l: Locale): string {
  const hit = (NAV_LABELS as Record<string, Record<string, string>>)[l]?.[key];
  if (!hit && process.env.NODE_ENV !== 'production') {
    console.warn(`navLabel: "${key}" not in lib/nav-labels.json — add it in scripts/gen-nav-labels.mjs`);
  }
  return hit ?? key;
}
