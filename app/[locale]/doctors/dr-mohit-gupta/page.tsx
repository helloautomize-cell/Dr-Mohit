import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';
import { DoctorProfile, type DoctorFacts } from '@/components/DoctorProfile';
import { alternates, breadcrumbLd, ldGraph, physicianLd, profilePageLd, SITE_BASE, metaDesc, EN_TITLES, enMeta, doctorOg } from '@/lib/seo';
import { crumbTrail } from '@/lib/crumbs';
import { JsonLd } from '@/components/JsonLd';
import { ReviewedAnswers } from '@/components/answers/PatientAnswers';
import { slot, DOCTOR_PHOTO } from '@/lib/image-slots';
import { SITE } from '@/lib/site-config';

const D: DoctorFacts = {
  "name": "Dr. Mohit Gupta",
  "dept": "Orthopaedics & joint replacement",
  "slot": "doctors.mohit",
  "caption": "Dr. Mohit Gupta, orthopaedic and joint replacement surgeon",
  "captionPa": "ਡਾ. ਮੋਹਿਤ ਗੁਪਤਾ, ਹੱਡੀਆਂ ਤੇ ਜੋੜ ਬਦਲਣ ਦੇ ਸਰਜਨ",
  "qualifications": [
    {
      "text": "D.Ortho, MS Ortho, MCh Ortho"
    },
    {
      "text": "Punjab Medical Council reg. no. 43354"
    },
    {
      "text": "Fellowships: Asklepios Klinik Lindenlohe (Germany), Fribourg cantonal hospital (Switzerland)"
    }
  ],
  "namePa": "ਡਾ. ਮੋਹਿਤ ਗੁਪਤਾ",
  "deptPa": "ਹੱਡੀਆਂ ਤੇ ਜੋੜ ਬਦਲੀ",
  "languages": "English, Hindi, Punjabi",
  "languagesPa": "ਅੰਗਰੇਜ਼ੀ, ਹਿੰਦੀ, ਪੰਜਾਬੀ",
  "about": [
    "I am Dr. Mohit Gupta, and I lead the orthopaedics department at Gupta Hospital, Bathinda. The department began as an orthopaedic clinic in 1980. Today I offer joint replacement, fracture care, sports injury treatment and a back pain clinic, including robotic-assisted knee replacement with the Johnson & Johnson VELYS system."
  ],
  "aboutPa": [
    "ਮੈਂ ਡਾ. ਮੋਹਿਤ ਗੁਪਤਾ ਹਾਂ ਅਤੇ ਗੁਪਤਾ ਹਸਪਤਾਲ, ਬਠਿੰਡਾ ਦਾ ਹੱਡੀਆਂ ਦਾ ਵਿਭਾਗ ਚਲਾਉਂਦਾ ਹਾਂ। ਇਹ ਵਿਭਾਗ 1980 ਵਿੱਚ ਹੱਡੀਆਂ ਦੇ ਕਲੀਨਿਕ ਵਜੋਂ ਸ਼ੁਰੂ ਹੋਇਆ ਸੀ। ਅੱਜ ਮੈਂ ਜੋੜ ਬਦਲੀ, ਫਰੈਕਚਰ ਦੇਖਭਾਲ, ਸਪੋਰਟਸ ਸੱਟਾਂ ਅਤੇ ਬੈਕ ਪੇਨ ਕਲੀਨਿਕ ਦੀ ਸੇਵਾ ਦਿੰਦਾ ਹਾਂ, ਜਿਸ ਵਿੱਚ Johnson & Johnson VELYS ਸਿਸਟਮ ਨਾਲ ਰੋਬੋਟਿਕ-ਅਸਿਸਟਿਡ ਗੋਡਾ ਬਦਲੀ ਵੀ ਸ਼ਾਮਲ ਹੈ।"
  ],
  "howWorks": [
    "I listen first, then examine the joint and read the imaging myself.",
    "I explain every option, from exercise and medicines to surgery, in plain words.",
    "I perform the surgery myself and follow you through recovery."
  ],
  "howWorksPa": [
    "ਮੈਂ ਪਹਿਲਾਂ ਸੁਣਦਾ ਹਾਂ, ਫਿਰ ਜੋੜ ਦੀ ਜਾਂਚ ਕਰਦਾ ਹਾਂ ਅਤੇ ਇਮੇਜਿੰਗ ਖ਼ੁਦ ਪੜ੍ਹਦਾ ਹਾਂ।",
    "ਕਸਰਤ ਅਤੇ ਦਵਾਈਆਂ ਤੋਂ ਲੈ ਕੇ ਸਰਜਰੀ ਤੱਕ, ਹਰ ਵਿਕਲਪ ਸਾਦੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਸਮਝਾਉਂਦਾ ਹਾਂ।",
    "ਸਰਜਰੀ ਮੈਂ ਖ਼ੁਦ ਕਰਦਾ ਹਾਂ ਅਤੇ ਠੀਕ ਹੋਣ ਤੱਕ ਤੁਹਾਨੂੰ ਆਪ ਦੇਖਦਾ ਹਾਂ।"
  ],
  "chips": [
    "Robotic knee replacement",
    "Knee & hip replacement",
    "Fractures & trauma",
    "Arthroscopy & sports injuries",
    "Back pain clinic",
    "Orthopaedics department"
  ],
  "chipsPa": [
    "ਰੋਬੋਟਿਕ ਗੋਡਾ ਬਦਲੀ",
    "ਗੋਡਾ ਤੇ ਹਿੱਪ ਬਦਲੀ",
    "ਫਰੈਕਚਰ ਤੇ ਟ੍ਰਾਮਾ",
    "ਆਰਥਰੋਸਕੋਪੀ ਤੇ ਸਪੋਰਟਸ ਸੱਟਾਂ",
    "ਬੈਕ ਪੇਨ ਕਲੀਨਿਕ",
    "ਹੱਡੀਆਂ ਦਾ ਵਿਭਾਗ"
  ]
};

const ROUTE = '/doctors/dr-mohit-gupta/';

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
    ...doctorOg(DOCTOR_PHOTO['dr-mohit-gupta'], slot('doctors.mohit').alt[pa ? 'pa' : 'en'], { title: t, description: String(meta.description ?? ''), route: ROUTE, locale: locale as Locale }),
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <>
      <DoctorProfile d={D} locale={locale as Locale} />
      <ReviewedAnswers />
      <JsonLd
        data={ldGraph(
          breadcrumbLd(crumbTrail(ROUTE, locale as Locale), locale as Locale),
          profilePageLd({ id: 'dr-mohit-gupta', route: ROUTE, name: D.name, locale: locale as Locale }),
          physicianLd({
            id: 'dr-mohit-gupta',
            name: D.name,
            dept: 'Orthopedic',
            route: ROUTE,
            image: { url: `${SITE_BASE}${DOCTOR_PHOTO['dr-mohit-gupta'].src}`, width: DOCTOR_PHOTO['dr-mohit-gupta'].width, height: DOCTOR_PHOTO['dr-mohit-gupta'].height, caption: D.caption! },
            credentials: D.qualifications.filter((q) => !q.confirmId).map((q) => q.text),
            jobTitle: 'Orthopaedic and joint replacement surgeon',
            description: 'Orthopaedic and joint replacement surgeon who leads the orthopaedics department at Gupta Hospital, Bathinda, including robotic-assisted knee replacement with the J&J VELYS system.',
            knowsAbout: ['Robotic-assisted knee replacement', 'Knee replacement', 'Hip replacement', 'Fractures and trauma', 'Arthroscopy', 'ACL reconstruction', 'Sports injuries', 'Back pain'],
            identifier: { council: 'Punjab Medical Council', number: '43354' },
            alumniOf: [
              { name: 'Asklepios Klinik Lindenlohe', country: 'DE' },
              { name: 'Fribourg cantonal hospital (HFR Fribourg)', country: 'CH' },
            ],
            award: SITE.award,
          }),
        )}
      />
    </>
  );
}
