import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';
import { DoctorProfile, type DoctorFacts } from '@/components/DoctorProfile';
import { alternates, breadcrumbLd, ldGraph, physicianLd, profilePageLd, SITE_BASE, metaDesc, EN_TITLES, enMeta, doctorOg } from '@/lib/seo';
import { crumbTrail } from '@/lib/crumbs';
import { JsonLd } from '@/components/JsonLd';
import { slot, DOCTOR_PHOTO } from '@/lib/image-slots';

const D: DoctorFacts = {
  "name": "Dr. Parul Gupta",
  "namePa": "ਡਾ. ਪਾਰੁਲ ਗੁਪਤਾ",
  "dept": "Ophthalmology",
  "deptPa": "ਨੇਤਰ ਵਿਗਿਆਨ",
  "slot": "doctors.parul",
  "caption": "Dr. Parul Gupta, eye surgeon (ophthalmologist)",
  "captionPa": "ਡਾ. ਪਾਰੁਲ ਗੁਪਤਾ, ਅੱਖਾਂ ਦੀ ਸਰਜਨ",
  "qualifications": [
    {
      "text": "MBBS, MS (Ophthalmology)"
    },
    {
      "text": "Punjab Medical Council reg. no. 36757"
    },
    {
      "text": "Specialised training in phacoemulsification cataract surgery"
    }
  ],
  "languages": "English, Hindi, Punjabi",
  "languagesPa": "ਅੰਗਰੇਜ਼ੀ, ਹਿੰਦੀ, ਪੰਜਾਬੀ",
  "about": [
    "I am Dr. Parul Gupta, and I lead the eye department at Gupta Hospital, which has its own operation theatre. I am specially trained in phacoemulsification cataract surgery and have several years of dedicated eye-care practice."
  ],
  "aboutPa": [
    "ਮੈਂ ਡਾ. ਪਾਰੁਲ ਗੁਪਤਾ ਹਾਂ ਅਤੇ ਗੁਪਤਾ ਹਸਪਤਾਲ ਦੇ ਅੱਖਾਂ ਵਿਭਾਗ ਦੀ ਅਗਵਾਈ ਕਰਦੀ ਹਾਂ, ਜਿਸ ਦਾ ਆਪਣਾ ਆਪਰੇਸ਼ਨ ਥੀਏਟਰ ਹੈ। ਮੈਂ ਫੇਕੋਇਮਲਸਿਫਿਕੇਸ਼ਨ ਮੋਤੀਆਬਿੰਦ ਸਰਜਰੀ ਵਿੱਚ ਖ਼ਾਸ ਸਿਖਲਾਈ ਪ੍ਰਾਪਤ ਹਾਂ ਅਤੇ ਕਈ ਸਾਲਾਂ ਤੋਂ ਅੱਖਾਂ ਦੀ ਦੇਖਭਾਲ ਕਰ ਰਹੀ ਹਾਂ।"
  ],
  "howWorks": [
    "Where possible, I check your vision and eye health in one visit.",
    "I explain the lens options for cataract surgery in plain words.",
    "I do phaco surgery the same day and see you again the next day."
  ],
  "howWorksPa": [
    "ਜਿੱਥੇ ਸੰਭਵ ਹੋਵੇ, ਮੈਂ ਇੱਕ ਹੀ ਮੁਲਾਕਾਤ ਵਿੱਚ ਤੁਹਾਡੀ ਨਜ਼ਰ ਤੇ ਅੱਖਾਂ ਦੀ ਸਿਹਤ ਜਾਂਚਦੀ ਹਾਂ।",
    "ਮੋਤੀਆਬਿੰਦ ਸਰਜਰੀ ਲਈ ਲੈਂਜ਼ ਦੇ ਵਿਕਲਪ ਸਾਦੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਸਮਝਾਉਂਦੀ ਹਾਂ।",
    "ਫੇਕੋ ਸਰਜਰੀ ਉਸੇ ਦਿਨ ਕਰਦੀ ਹਾਂ ਅਤੇ ਅਗਲੇ ਦਿਨ ਤੁਹਾਨੂੰ ਦੁਬਾਰਾ ਦੇਖਦੀ ਹਾਂ।"
  ],
  "chips": [
    "Phaco cataract surgery",
    "Glaucoma",
    "Retina check",
    "Children's eyes",
    "Eye care department"
  ],
  "chipsPa": [
    "ਫੇਕੋ ਮੋਤੀਆਬਿੰਦ ਸਰਜਰੀ",
    "ਗਲੂਕੋਮਾ",
    "ਰੈਟੀਨਾ ਜਾਂਚ",
    "ਬੱਚਿਆਂ ਦੀਆਂ ਅੱਖਾਂ",
    "ਅੱਖਾਂ ਦਾ ਵਿਭਾਗ"
  ]
};

const ROUTE = '/doctors/dr-parul-gupta/';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const pa = locale === 'pa';
  const meta: Metadata = {
    title: !pa && EN_TITLES[ROUTE] ? { absolute: EN_TITLES[ROUTE] } : `${pa && D.namePa ? D.namePa : D.name} · ${pa && D.deptPa ? D.deptPa : D.dept}`,
    description: metaDesc((pa && D.aboutPa ? D.aboutPa[0] : D.about[0]) ?? ''),
    alternates: alternates(ROUTE, locale as Locale),
    ...enMeta(ROUTE, locale as Locale),
  };
  const t = typeof meta.title === 'object' && meta.title && 'absolute' in meta.title ? meta.title.absolute : String(meta.title ?? D.name);
  return {
    ...meta,
    ...doctorOg(DOCTOR_PHOTO['dr-parul-gupta'], slot('doctors.parul').alt[pa ? 'pa' : 'en'], { title: t, description: String(meta.description ?? ''), route: ROUTE, locale: locale as Locale }),
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <>
      <DoctorProfile d={D} locale={locale as Locale} />
      <JsonLd
        data={ldGraph(
          breadcrumbLd(crumbTrail(ROUTE, locale as Locale), locale as Locale),
          profilePageLd({ id: 'dr-parul-gupta', route: ROUTE, name: D.name, locale: locale as Locale }),
          physicianLd({
            id: 'dr-parul-gupta',
            name: D.name,
            dept: 'Ophthalmologic',
            route: ROUTE,
            image: { url: `${SITE_BASE}${DOCTOR_PHOTO['dr-parul-gupta'].src}`, width: DOCTOR_PHOTO['dr-parul-gupta'].width, height: DOCTOR_PHOTO['dr-parul-gupta'].height, caption: D.caption! },
            credentials: D.qualifications.filter((q) => !q.confirmId).map((q) => q.text),
            jobTitle: 'Eye surgeon (ophthalmologist)',
            description: 'Eye surgeon who leads the eye department at Gupta Hospital, Bathinda, with its own modular operation theatre. Specially trained in phacoemulsification cataract surgery.',
            knowsAbout: ['Cataract surgery', 'Phacoemulsification', 'LASIK', 'Contoura vision', 'SMILE', 'ICL', 'Glaucoma', 'Retina', 'Cornea', 'Keratoconus cross-linking', "Children's eye problems", 'Refraction'],
            identifier: { council: 'Punjab Medical Council', number: '36757' },
          }),
        )}
      />
    </>
  );
}
