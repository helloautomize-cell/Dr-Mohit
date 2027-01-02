import { setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';
import { DoctorProfile, type DoctorFacts } from '@/components/DoctorProfile';
import { alternates, breadcrumbLd, ldGraph, physicianLd, profilePageLd, SITE_BASE, metaDesc, enMeta, doctorOg } from '@/lib/seo';
import { crumbTrail } from '@/lib/crumbs';
import { JsonLd } from '@/components/JsonLd';
import { slot, DOCTOR_PHOTO } from '@/lib/image-slots';

const D: DoctorFacts = {
  "name": "Dr. Amit Gupta",
  "namePa": "ਡਾ. ਅਮਿਤ ਗੁਪਤਾ",
  "dept": "Psychiatry & de-addiction",
  "deptPa": "ਮਾਨਸਿਕ ਸਿਹਤ ਤੇ ਨਸ਼ਾ-ਛੁਡ਼ਾਉ",
  "slot": "doctors.amit",
  "caption": "Dr. Amit Gupta, psychiatrist and de-addiction specialist",
  "captionPa": "ਡਾ. ਅਮਿਤ ਗੁਪਤਾ, ਮਨੋਰੋਗ ਤੇ ਨਸ਼ਾ-ਛੁਡਾਊ ਮਾਹਰ",
  "qualifications": [
    {
      "text": "MD Psychiatry",
      "confirmId": "amit-md"
    },
    {
      "text": "Psychiatry consultant & de-addiction specialist since 2000"
    },
    {
      "text": "Runs the licensed de-addiction centre"
    }
  ],
  "languages": "English, Hindi, Punjabi",
  "languagesPa": "ਅੰਗਰੇਜ਼ੀ, ਹਿੰਦੀ, ਪੰਜਾਬੀ",
  "about": [
    "I am Dr. Amit Gupta. Since 2000 I have worked with families across Malwa on stress, anxiety, low mood, sleep and addiction. I head the mental health department and the licensed de-addiction centre at Gupta Hospital."
  ],
  "aboutPa": [
    "ਮੈਂ ਡਾ. ਅਮਿਤ ਗੁਪਤਾ ਹਾਂ। 2000 ਤੋਂ ਮੈਂ ਮਾਲਵਾ ਦੇ ਪਰਿਵਾਰਾਂ ਨਾਲ ਤਣਾਅ, ਚਿੰਤਾ, ਉਦਾਸੀ, ਨੀਂਦ ਅਤੇ ਨਸ਼ੇ ਬਾਰੇ ਕੰਮ ਕਰ ਰਿਹਾ ਹਾਂ। ਮੈਂ ਮਾਨਸਿਕ ਸਿਹਤ ਵਿਭਾਗ ਅਤੇ ਗੁਪਤਾ ਹਸਪਤਾਲ ਦੇ ਲਾਇਸੈਂਸਸ਼ੁਦਾ ਨਸ਼ਾ-ਛੁਡਾਊ ਕੇਂਦਰ ਦੀ ਅਗਵਾਈ ਕਰਦਾ ਹਾਂ।"
  ],
  "howWorks": [
    "I talk with you privately and without hurry; your family is welcome when it helps.",
    "My treatment plans combine medicines, therapy and follow-up visits.",
    "I run de-addiction care at the centre with licensed protocols."
  ],
  "howWorksPa": [
    "ਮੈਂ ਤੁਹਾਡੇ ਨਾਲ ਨਿੱਜੀ ਤੌਰ ਤੇ, ਬਿਨਾਂ ਜਲਦਬਾਜ਼ੀ ਗੱਲ ਕਰਦਾ ਹਾਂ; ਲੋੜ ਪਏ ਤਾਂ ਪਰਿਵਾਰ ਵੀ ਨਾਲ ਆ ਸਕਦਾ ਹੈ।",
    "ਮੇਰੀ ਇਲਾਜ ਯੋਜਨਾ ਵਿੱਚ ਦਵਾਈਆਂ, ਥੈਰੇਪੀ ਤੇ ਫਾਲੋ-ਅੱਪ ਮੁਲਾਕਾਤਾਂ ਮਿਲ ਕੇ ਚੱਲਦੀਆਂ ਹਨ।",
    "ਕੇਂਦਰ ਵਿੱਚ ਨਸ਼ਾ-ਛੁਡਾਊ ਇਲਾਜ ਮੈਂ ਲਾਇਸੈਂਸਸ਼ੁਦਾ ਪ੍ਰੋਟੋਕੌਲ ਨਾਲ ਕਰਦਾ ਹਾਂ।"
  ],
  "chips": [
    "Stress & anxiety",
    "Depression",
    "Sleep problems",
    "De-addiction",
    "Licensed de-addiction centre",
    "Mental health department"
  ],
  "chipsPa": [
    "ਤਣਾਅ ਤੇ ਚਿੰਤਾ",
    "ਡਿਪਰੈਸ਼ਨ",
    "ਨੀਂਦ ਦੀਆਂ ਸਮੱਸਿਆਵਾਂ",
    "ਨਸ਼ਾ-ਛੁਡ਼ਾਉ",
    "ਲਾਇਸੈਂਸਸ਼ੁਦਾ ਨਸ਼ਾ-ਛੁਡ਼ਾਉ ਕੇਂਦਰ",
    "ਮਾਨਸਿਕ ਸਿਹਤ ਵਿਭਾਗ"
  ]
};

const ROUTE = '/doctors/dr-amit-gupta/';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const pa = locale === 'pa';
  const meta: Metadata = {
    title: `${pa && D.namePa ? D.namePa : D.name} · ${pa && D.deptPa ? D.deptPa : D.dept}`,
    description: metaDesc((pa && D.aboutPa ? D.aboutPa[0] : D.about[0]) ?? ''),
    alternates: alternates(ROUTE, locale as Locale),
    ...enMeta(ROUTE, locale as Locale),
  };
  const t = typeof meta.title === 'object' && meta.title && 'absolute' in meta.title ? meta.title.absolute : String(meta.title ?? D.name);
  return {
    ...meta,
    ...doctorOg(DOCTOR_PHOTO['dr-amit-gupta'], slot('doctors.amit').alt[pa ? 'pa' : 'en'], { title: t, description: String(meta.description ?? ''), route: ROUTE, locale: locale as Locale }),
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
          profilePageLd({ id: 'dr-amit-gupta', route: ROUTE, name: D.name, locale: locale as Locale }),
          physicianLd({
            id: 'dr-amit-gupta',
            name: D.name,
            dept: 'Psychiatric',
            route: ROUTE,
            image: { url: `${SITE_BASE}${DOCTOR_PHOTO['dr-amit-gupta'].src}`, width: DOCTOR_PHOTO['dr-amit-gupta'].width, height: DOCTOR_PHOTO['dr-amit-gupta'].height, caption: D.caption! },
            credentials: D.qualifications.filter((q) => !q.confirmId).map((q) => q.text),
            jobTitle: 'Psychiatrist and de-addiction specialist',
            description: 'Psychiatrist and de-addiction specialist at Gupta Hospital, Bathinda, since 2000. Heads the mental health department and the licensed de-addiction centre.',
            knowsAbout: ['Depression', 'Anxiety', 'Sleep problems', 'Alcohol addiction', 'Drug addiction', 'De-addiction', 'OCD', 'Schizophrenia'],
          }),
        )}
      />
    </>
  );
}
