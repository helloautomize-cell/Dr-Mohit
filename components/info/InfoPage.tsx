// Renders a page from content-review/*.md (via lib/review-pages). Server
// component; only the form, BMI tool and FAQ accordion carry client code.
// Built from the site's own pieces: .ph.ph-c sky hero, .sec bands, WaveDivider,
// duotone icons, .acc accordion, .callout band and the .form field styles.
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from '@/i18n/routing';
import { SITE } from '@/lib/site-config';
import { bookingHref } from '@/lib/booking-context';
import { type RBlock, type RPage, type RSection, rLang, plainR, REVIEWED_ON } from '@/lib/review-pages';
import { FORMS } from '@/lib/form-defs';
import altText from '../../public/images/alt-text.json';
import { Icon, type IconName } from '../icons';
import { WaveDivider } from '../WaveDivider';
import { Accordion } from '../sections/bands';
import { WaForm } from '../forms/WaForm';
import { BmiCalc } from './BmiCalc';
import { InsuranceGrid } from './InsuranceGrid';
import { RInline } from './RInline';
import './info.css';

const ICON_RE = /\s*\{([a-z]+)\}\s*$/;
const splitIcon = (h: string): [string, IconName | null] => {
  const m = h.match(ICON_RE);
  return m ? [h.replace(ICON_RE, ''), m[1] as IconName] : [h, null];
};

export const sectionId = (h: string, i: number) =>
  `s${i + 1}-${plainR(h)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)}`.replace(/-$/, '');

export function RBlocks({ blocks }: { blocks: RBlock[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.t === 'p')
          return (
            <p key={i}>
              <RInline text={b.x} />
            </p>
          );
        if (b.t === 'h3')
          return (
            <h3 key={i}>
              <RInline text={b.x} />
            </h3>
          );
        if (b.t === 'ul' || b.t === 'ol') {
          const L = b.t;
          return (
            <L key={i}>
              {b.items.map((it, j) => (
                <li key={j}>
                  <RInline text={it} />
                </li>
              ))}
            </L>
          );
        }
        return (
          <div className="info-tbl" key={i} role="region" tabIndex={0} aria-label={plainR(b.head.join(', '))}>
            <table>
              <thead>
                <tr>
                  {b.head.map((h, j) => (
                    <th key={j} scope="col">
                      <RInline text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, j) => (
                  <tr key={j}>
                    {r.map((c, k) =>
                      k === 0 ? (
                        <th key={k} scope="row">
                          <RInline text={c} />
                        </th>
                      ) : (
                        <td key={k}>
                          <RInline text={c} />
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </>
  );
}

function Section({
  s,
  i,
  page,
  locale,
  bg,
}: {
  s: RSection;
  i: number;
  page: RPage;
  locale: Locale;
  bg: 'white' | 'sky' | 'mint';
}) {
  const id = page.en.sections[i]?.form?.anchor || sectionId(page.en.sections[i]?.h ?? s.h, i);
  const style = bg === 'white' ? undefined : { background: `var(--${bg})` };
  const head = (
    <h2 id={`${id}-h`}>
      <RInline text={splitIcon(s.h)[0]} />
    </h2>
  );

  if (s.kind === 'urgent' || s.kind === 'note') {
    return (
      <section className="sec info-sec" id={id} aria-labelledby={`${id}-h`} style={style}>
        <div className="wrap">
          <div className={s.kind === 'urgent' ? 'info-urgent' : 'info-note'}>
            <span className="sic">
              <Icon name={s.kind === 'urgent' ? 'shield' : 'bulb'} />
            </span>
            <div>
              {head}
              <RBlocks blocks={s.blocks} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (s.kind === 'faq') {
    const items = s.items.map((it) => ({
      q: plainR(it.h),
      a: it.blocks
        .map((b) => (b.t === 'p' || b.t === 'h3' ? plainR(b.x) : 'items' in b ? b.items.map(plainR).join('; ') : ''))
        .join(' '),
    }));
    return (
      <section className="sec info-sec info-faq" id={id} aria-labelledby={`${id}-h`} style={style}>
        <div className="wrap g12">
          <div className="c-4">{head}</div>
          <div className="s-7">
            <RBlocks blocks={s.blocks} />
            <Accordion items={items} />
          </div>
        </div>
      </section>
    );
  }

  if (s.kind === 'cards' || s.kind === 'steps') {
    return (
      <section className="sec info-sec" id={id} aria-labelledby={`${id}-h`} style={style}>
        <div className="wrap">
          <div className="info-head">
            {head}
            <RBlocks blocks={s.blocks} />
          </div>
          <ol className={s.kind === 'steps' ? 'info-steps' : 'info-cards'}>
            {s.items.map((it, j) => {
              const [h, icon] = splitIcon(it.h);
              return (
                <li key={j}>
                  {s.kind === 'steps' ? (
                    <span className="info-n" aria-hidden="true">
                      {String(j + 1).padStart(2, '0')}
                    </span>
                  ) : icon ? (
                    <span className="sic">
                      <Icon name={icon} />
                    </span>
                  ) : null}
                  <h3>
                    <RInline text={h} />
                  </h3>
                  <RBlocks blocks={it.blocks} />
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    );
  }

  if (s.kind === 'form' || s.kind === 'tool') {
    const en = page.en.sections[i]?.form ?? {};
    return (
      <section className="sec info-sec info-formsec" id={id} aria-labelledby={`${id}-h`} style={style}>
        <div className="wrap g12">
          <div className="c-4">
            {head}
            <RBlocks blocks={s.blocks} />
          </div>
          <div className="s-7 info-formcard">
            {s.kind === 'tool' ? (
              <BmiCalc dict={s.form} />
            ) : (
              <WaForm id={`f-${page.id}`} fields={FORMS[page.form ?? ''] ?? []} dict={s.form} waDict={en} />
            )}
          </div>
        </div>
      </section>
    );
  }

  if (s.kind === 'grid') {
    return (
      <section className="sec info-sec" id={id} aria-labelledby={`${id}-h`} style={style}>
        <div className="wrap">
          <div className="info-head">
            {head}
            <RBlocks blocks={s.blocks} />
          </div>
          <InsuranceGrid locale={locale} />
        </div>
      </section>
    );
  }

  if (s.kind === 'cta') {
    return (
      <section className="sec info-sec" id={id} style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="callout info-cta">
            <div>
              <h2>
                <RInline text={s.h} />
              </h2>
              <RBlocks blocks={s.blocks} />
            </div>
            <div className="info-cta-btns">
              <a className="btn btn-brand" href={bookingHref(page.kind === 'eye' ? { dept: 'Eye care', doctor: 'parul' } : {})}>
                <span>{locale === 'pa' ? 'ਅਪੌਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ' : 'Book an appointment'}</span>
                <span className="ar" aria-hidden="true">
                  →
                </span>
              </a>
              <a className="btn btn-line" href={SITE.whatsapp} target="_blank" rel="noopener">
                WhatsApp {SITE.phoneMain}
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // text / list
  return (
    <section className="sec info-sec" id={id} aria-labelledby={`${id}-h`} style={style}>
      <div className="wrap g12">
        <div className="c-4">{head}</div>
        <div className="s-7 info-prose">
          <RBlocks blocks={s.blocks} />
        </div>
      </div>
    </section>
  );
}

export function InfoPage({
  page,
  locale,
  aside,
  after,
}: {
  page: RPage;
  locale: Locale;
  /** shown under the hero copy (e.g. doctor card) */
  aside?: ReactNode;
  /** rendered after the last section (e.g. related pages) */
  after?: ReactNode;
}) {
  const L = rLang(page, locale);
  const alts = altText as Record<string, { en: string; pa: string }>;
  const stem = page.image?.replace(/^\/images\//, '').replace(/\.[a-z]+$/, '');
  const alt = stem ? alts[stem]?.[locale] ?? '' : '';
  const book = bookingHref(page.kind === 'eye' ? { dept: 'Eye care', doctor: 'parul' } : {});
  const cycle: ('white' | 'sky' | 'mint')[] = [];
  let prev: 'white' | 'sky' | 'mint' = 'white';
  L.sections.forEach((s) => {
    let bg: 'white' | 'sky' | 'mint' = 'white';
    if (s.kind === 'faq' || s.kind === 'form' || s.kind === 'tool') bg = 'mint';
    else if (s.kind === 'cards' || s.kind === 'steps' || s.kind === 'grid') bg = prev === 'sky' ? 'white' : 'sky';
    else if (s.kind === 'cta') bg = 'white';
    cycle.push(bg);
    prev = bg;
  });

  return (
    <div className={`info info-${page.kind}`}>
      <section className="ph ph-c info-hero">
        <div className="wrap g12">
          <div className={page.image ? 'c-7' : 'c-8'}>
            {L.label ? <span className="label">{L.label}</span> : null}
            <h1>
              <RInline text={L.h1} />
            </h1>
            <div className="lede info-lede">
              <RBlocks blocks={L.lede} />
            </div>
            <div className="ctas">
              <a className="btn btn-brand" href={book}>
                <span>{locale === 'pa' ? 'ਅਪੌਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ' : 'Book an appointment'}</span>
                <span className="ar" aria-hidden="true">
                  →
                </span>
              </a>
              <a
                className="btn btn-line"
                style={{ background: '#fff', boxShadow: 'none' }}
                href={page.kind === 'eye' ? SITE.phoneEyeHref : SITE.phoneMainHref}
              >
                {page.kind === 'eye' ? SITE.phoneEye : SITE.phoneMain}
              </a>
            </div>
            {aside}
          </div>
          {page.image ? (
            <div className="c-5 info-im">
              <Image
                src={page.image}
                alt={alt}
                width={1200}
                height={900}
                priority
                sizes="(max-width:900px) 92vw, 40vw"
                style={{ width: '100%', height: 'auto', aspectRatio: '4 / 3', objectFit: 'cover' }}
              />
            </div>
          ) : null}
        </div>
      </section>
      {L.sections.map((s, i) => {
        const bg = cycle[i] ?? 'white';
        const before = i === 0 ? 'sky' : (cycle[i - 1] ?? 'white');
        return (
          <div key={i}>
            {before !== bg ? <WaveDivider from={before} to={bg} /> : null}
            <Section s={s} i={i} page={page} locale={locale} bg={bg} />
          </div>
        );
      })}
      {after}
      {page.reviewer && page.approved === 'yes' ? (
        <div className="wrap">
          <p className="reviewer">
            {page.reviewer.startsWith('Dr.')
              ? locale === 'pa'
                ? 'ਡਾਕਟਰੀ ਸਮੀਖਿਆ: '
                : 'Medically reviewed by '
              : locale === 'pa'
                ? 'ਪ੍ਰਵਾਨਗੀ: '
                : 'Approved by '}
            {page.reviewerHref ? (
              <Link href={page.reviewerHref} prefetch={false}>
                {page.reviewer}
              </Link>
            ) : (
              page.reviewer
            )}
            {' · '}
            <time dateTime={REVIEWED_ON}>{locale === 'pa' ? '25 ਨਵੰਬਰ 2026' : '25 November 2026'}</time>
          </p>
        </div>
      ) : null}
    </div>
  );
}
