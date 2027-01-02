import { setRequestLocale, getTranslations } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { copy } from '@/lib/copy';
import { WaveDivider } from '@/components/WaveDivider';
import { SecHead, Lnk } from '@/components/home/sections';
import HomeFx from '@/components/home/HomeFx';
import { FirstVisit } from '@/components/home/FirstVisit';
import { DoctorFinder } from '@/components/home/DoctorFinder';
import { PressBoard, HOME_CLIPS } from '@/components/PressBoard';
import { alternates, EN_TITLES, ldGraph, metaDesc, websiteLd, enMeta, webPageLd } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { V2Hero } from '@/components/home-v2/V2Hero';
import { V2Statement } from '@/components/home-v2/V2Statement';
import { V2Treatments } from '@/components/home-v2/V2Treatments';
import { V2Robotic } from '@/components/home-v2/V2Robotic';
import { V2Bento } from '@/components/home-v2/V2Bento';
import { V2Inside } from '@/components/home-v2/V2Inside';
import { V2Waterfall } from '@/components/home-v2/V2Waterfall';
import { V2Story } from '@/components/home-v2/V2Story';
import { V2Faq } from '@/components/home-v2/V2Faq';
import { V2Visit } from '@/components/home-v2/V2Visit';
import { V2Fx } from '@/components/home-v2/V2Fx';
import { UspStrip } from '@/components/home-v2/UspStrip';
import { HomeInsurance } from '@/components/home-v2/HomeInsurance';
import { HomeBmi } from '@/components/home-v2/HomeBmi';
import '@/components/home-v2/home-v2.css';
import type { Metadata } from 'next';

const NEWSPAPERS = [
  'Hindustan Times',
  'Dainik Bhaskar',
  'Sach Kahoon',
  'Jagmarg',
  'Bathinda Bhaskar',
  'Dabwali Bhaskar',
  'Punjabi press',
  'Hindi press',
];

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = locale as Locale;
  return {
    // Home sits beside the layout, so the title template never applies:
    // name the hospital here.
    title: {
      absolute:
        l === 'pa'
          ? 'ਬਠਿੰਡਾ ਵਿੱਚ ਹੱਡੀਆਂ ਅਤੇ ਅੱਖਾਂ ਦਾ ਹਸਪਤਾਲ | ਗੁਪਤਾ ਹਸਪਤਾਲ'
          : EN_TITLES['/']!,
    },
    description:
      l === 'pa'
        ? metaDesc(copy('home', 'One family of doctors on Power House Road', l))
        : 'Orthopaedic and eye hospital in Bathinda since 1980: robotic knee replacement with Dr. Mohit Gupta, cataract and LASIK with Dr. Parul Gupta.',
    alternates: alternates('/', l),
    ...enMeta('/', l),
  };
}

// FAQPage JSON-LD mirrors exactly the visible accordion items (homeV2.faq).
async function faqJsonLd(l: Locale) {
  const t = await getTranslations({ locale: l, namespace: 'homeV2' });
  const items = t.raw('faq.items') as { q: string; a: string }[];
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: it.a,
      },
    })),
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const l = locale as Locale;
  const c = (en: string) => copy('home', en, l);
  const t = await getTranslations({ locale: l, namespace: 'home' });

  return (
    <div id="p-home">
      {/* 1. Hero — three doctor panels (white + sky panel) */}
      <V2Hero />

      {/* 1b. Facilities and schemes strip (white) */}
      <UspStrip />

      {/* 2. Who we are statement (white) */}
      <V2Statement locale={l} />
      <WaveDivider from="white" to="navy" />

      {/* 3. Treatments, "Six ways we help." (navy, pinned horizontal) */}
      <V2Treatments />
      <WaveDivider from="navy" to="sky" />

      {/* 4. Find the right doctor (sky) */}
      <section className="sec" style={{ background: 'var(--sky)' }} id="finderSec">
        <div className="wrap">
          <SecHead
            label={c('Find the right doctor')}
            h2={c('Find the Right Doctor')}
            lede={c('Tap a point on the body. We will show you which Gupta Hospital doctor')}
          />
          <DoctorFinder />
        </div>
      </section>
      <WaveDivider from="sky" to="navy" />

      {/* 5. A plan made for your own knee (navy, pinned horizontal) */}
      <V2Robotic locale={l} />
      <WaveDivider from="navy" to="mint" />

      {/* 6. Four decades, one address (mint) — years is computed, not typed */}
      <V2Bento locale={l} />
      <WaveDivider from="mint" to="sky" />

      {/* 6b. Insurance, schemes and TPA (sky) */}
      <HomeInsurance locale={l} />
      <WaveDivider from="sky" to="white" />

      {/* 6c. Check your BMI (white) */}
      <HomeBmi locale={l} />

      {/* 7. Inside the hospital (white, pinned shrink into grid) */}
      <V2Inside />

      {/* 8. Every treatment starts with listening (white, sticky stage) */}
      <FirstVisit locale={l} />

      {/* 9. Under one roof (white, waterfall) */}
      <V2Waterfall locale={l} />
      <WaveDivider from="white" to="brand100" />

      {/* 10. Our story timeline (soft blue) */}
      <V2Story locale={l} />
      <WaveDivider from="brand100" to="white" />

      {/* 11. Out in the community — press board (white) */}
      <section className="sec">
        <div className="wrap">
          <div className="g12 rv" style={{ marginBottom: 40, alignItems: 'end' }}>
            <div className="c-6">
              <span className="label">{c('In the news')}</span>
              <h2 style={{ marginTop: 18 }}>{c('Hospital in the News')}</h2>
            </div>
            <p className="lede s-8">
              {c('Free camps, health talks and new services, as reported by local papers')}
            </p>
          </div>
          <div className="mq" aria-label={t('newsAria')}>
            <div className="mq-t">
              {[...NEWSPAPERS, ...NEWSPAPERS].map((n, i) => (
                <span key={i} style={{ display: 'contents' }}>
                  <span>{n}</span>
                  <i aria-hidden="true">●</i>
                </span>
              ))}
            </div>
          </div>
          <PressBoard
            clips={HOME_CLIPS}
            hint={l === 'pa' ? 'ਖਿੱਚੋ · ਪੜ੍ਹਨ ਲਈ ਕਲਿੱਕ ਕਰੋ' : 'Drag · Click to read'}
            label={c('In the news')}
          />
          <div style={{ marginTop: 28 }}>
            <Lnk href="/media/">{c('All press coverage')}</Lnk>
          </div>
        </div>
      </section>
      <WaveDivider from="white" to="sky" />

      {/* 12. Families often ask (sky) + FAQPage JSON-LD */}
      <V2Faq />
      <WaveDivider from="sky" to="navy" />

      {/* 13. Visit us — 24-hour weekly chart (navy) */}
      <V2Visit />
      <HomeFx />
      <V2Fx />
      <JsonLd data={ldGraph(websiteLd(l), webPageLd({ route: '/', locale: l, name: l === 'pa' ? 'ਬਠਿੰਡਾ ਵਿੱਚ ਹੱਡੀਆਂ ਅਤੇ ਅੱਖਾਂ ਦਾ ਹਸਪਤਾਲ | ਗੁਪਤਾ ਹਸਪਤਾਲ' : EN_TITLES['/']! }), await faqJsonLd(l))} />
    </div>
  );
}
