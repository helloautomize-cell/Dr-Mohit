import type { MetadataRoute } from 'next';
import { ANSWERS, ANSWERS_PUBLISHED, answerRoute } from '@/lib/answers';
import { GUIDES, GUIDE_ROUTE, guideRoute } from '@/lib/guide';
import { DOCTOR_PHOTO } from '@/lib/image-slots';

// image:image entries: each doctor's official portrait on their page, and key
// hospital photos on the pages that show them.
const IMAGES: Record<string, string[]> = {
  '': ['/images/photos/home-hero-mohit.jpg', '/images/photos/building-front-2026.jpg'],
  '/doctors/dr-mohit-gupta': [DOCTOR_PHOTO['dr-mohit-gupta'].src],
  '/doctors/dr-parul-gupta': [DOCTOR_PHOTO['dr-parul-gupta'].src],
  '/doctors/dr-amit-gupta': [DOCTOR_PHOTO['dr-amit-gupta'].src],
  '/doctors': [DOCTOR_PHOTO['dr-mohit-gupta'].src, DOCTOR_PHOTO['dr-parul-gupta'].src, DOCTOR_PHOTO['dr-amit-gupta'].src],
  '/about': ['/images/photos/building-front-2026.jpg', '/images/photos/reception-front-desk-2026.jpg', '/images/photos/operation-theatre-2026.jpg'],
  '/orthopaedics/robotic-knee-replacement': ['/images/photos/robotic-hero-mohit-velys.jpg'],
};

// Styleguide, thank-you and legal pages are intentionally excluded (legal
// pages carry noindex). Every entry ships xhtml:link hreflang alternates for
// en + pa + x-default so both locales index as a pair.
const ROUTES: { path: string; priority: number }[] = [
  { path: '', priority: 1 },
  { path: '/orthopaedics', priority: 0.9 },
  { path: '/eye-care', priority: 0.9 },
  { path: '/mental-health', priority: 0.9 },
  { path: '/orthopaedics/robotic-knee-replacement', priority: 0.8 },
  { path: '/orthopaedics/knee-and-hip-replacement', priority: 0.8 },
  { path: '/orthopaedics/fractures-and-trauma', priority: 0.8 },
  { path: '/orthopaedics/arthroscopy-and-sports-injuries', priority: 0.8 },
  { path: '/orthopaedics/back-pain-clinic', priority: 0.8 },
  { path: '/doctors', priority: 0.8 },
  { path: '/doctors/dr-mohit-gupta', priority: 0.7 },
  { path: '/doctors/dr-parul-gupta', priority: 0.7 },
  { path: '/doctors/dr-amit-gupta', priority: 0.7 },
  { path: '/about', priority: 0.6 },
  { path: '/media', priority: 0.5 },
  { path: '/contact', priority: 0.8 },
  { path: '/plan-your-visit', priority: 0.6 },
  { path: '/eye-care/cataract', priority: 0.8 },
  { path: '/eye-care/lasik-surgery', priority: 0.8 },
  { path: '/eye-care/diabetic-retinopathy', priority: 0.7 },
  { path: '/eye-care/glaucoma', priority: 0.7 },
  { path: '/eye-care/cornea', priority: 0.7 },
  { path: '/eye-care/paediatric-ophthalmology', priority: 0.7 },
  { path: '/international-patients', priority: 0.7 },
  { path: '/insurance-and-tpa', priority: 0.7 },
  { path: '/careers', priority: 0.4 },
  { path: '/patient-feedback', priority: 0.3 },
  { path: '/bmi-calculator', priority: 0.5 },
];

// When the main pages last changed. Bump with real content edits; a lastmod
// that is always "now" teaches Google to ignore it.
const PAGES_UPDATED = '2027-01-02';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.guptahospitalbathinda.com').replace(
    /\/$/,
    '',
  );
  const out: MetadataRoute.Sitemap = [];
  for (const { path, priority } of ROUTES) {
    const en = `${base}${path}/`;
    const pa = `${base}/pa${path}/`;
    const images = (IMAGES[path] ?? []).map((src) => `${base}${src}`);
    for (const url of [en, pa]) {
      out.push({
        url,
        lastModified: new Date(`${PAGES_UPDATED}T00:00:00Z`),
        changeFrequency: 'monthly',
        priority,
        alternates: { languages: { en, pa, 'x-default': en } },
        ...(images.length ? { images } : {}),
      });
    }
  }
  // Patient answers: English only (the /pa/ copies are noindex).
  for (const path of ['/answers/', ...ANSWERS.map((a) => answerRoute(a.slug))]) {
    const url = `${base}${path}`;
    out.push({
      url,
      lastModified: new Date(`${ANSWERS_PUBLISHED}T00:00:00Z`),
      changeFrequency: 'monthly',
      priority: path === '/answers/' ? 0.7 : 0.6,
    });
  }
  // Patient guide: English only (the /pa/ copies are noindex). Each article
  // carries its own publish date.
  const latestGuide = GUIDES.reduce((latest, g) => (g.published > latest ? g.published : latest), GUIDES[0]?.published ?? '2026-12-01');
  out.push({
    url: `${base}${GUIDE_ROUTE}`,
    lastModified: new Date(`${latestGuide}T00:00:00Z`),
    changeFrequency: 'monthly',
    priority: 0.7,
  });
  for (const g of GUIDES) {
    out.push({
      url: `${base}${guideRoute(g.slug)}`,
      lastModified: new Date(`${g.published}T00:00:00Z`),
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }
  return out;
}
