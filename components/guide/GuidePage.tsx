// One patient-guide page (/patient-guide/<slug>/). Server component: static
// HTML, no images, no client JavaScript of its own. Layout reuses the site's
// pieces: .ph.ph-c sky hero, the legal-doc TOC rail pattern, .acc FAQ
// accordion, .olink cards, .callout booking band and the duotone icon set.
import Link from 'next/link';
import { SITE } from '@/lib/site-config';
import { bookingHref } from '@/lib/booking-context';
import { Icon } from '../icons';
import { Accordion } from '../sections/bands';
import { Inline } from '../answers/Inline';
import {
  type Guide,
  type GuideBlock,
  GUIDE_CLUSTERS,
  anchorId,
  guideRoute,
  pillarOf,
  plainMd,
  relatedGuides,
} from '@/lib/guide';
import '../answers/answers.css';
import './guide.css';

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

function Blocks({ blocks, caption }: { blocks: GuideBlock[]; caption: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.t === 'p') {
          return (
            <p key={i}>
              <Inline text={b.x} />
            </p>
          );
        }
        if (b.t === 'h3') return <h3 key={i}>{b.x}</h3>;
        if (b.t === 'ul')
          return (
            <ul key={i}>
              {b.items.map((it, j) => (
                <li key={j}>
                  <Inline text={it} />
                </li>
              ))}
            </ul>
          );
        if (b.t === 'ol')
          return (
            <ol key={i}>
              {b.items.map((it, j) => (
                <li key={j}>
                  <Inline text={it} />
                </li>
              ))}
            </ol>
          );
        return (
          <div className="ans-tbl" key={i} role="region" aria-label={caption} tabIndex={0}>
            <table>
              <thead>
                <tr>
                  {b.head.map((h, j) => (
                    <th key={j} scope="col">
                      <Inline text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, j) => (
                  <tr key={j}>
                    {r.map((cell, k) =>
                      k === 0 ? (
                        <th key={k} scope="row">
                          <Inline text={cell} />
                        </th>
                      ) : (
                        <td key={k}>
                          <Inline text={cell} />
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

/** Treatment page for each guide cluster. Guides that do not already link
    to their treatment page get one "Related treatment" line. */
const CLUSTER_TREATMENT: Record<string, { text: string; href: string }> = {
  shoulder: { text: 'Shoulder and sports injury treatment at Gupta Hospital', href: '/orthopaedics/arthroscopy-and-sports-injuries/' },
  bone: { text: 'Fracture and trauma care at Gupta Hospital', href: '/orthopaedics/fractures-and-trauma/' },
  'foot-hand': { text: 'Fracture and trauma care at Gupta Hospital', href: '/orthopaedics/fractures-and-trauma/' },
  arthritis: { text: 'Knee and hip replacement for arthritis', href: '/orthopaedics/knee-and-hip-replacement/' },
};
const TREATMENT_PREFIX = /^\/(orthopaedics|eye-care|mental-health)\//;

export function GuidePage({ g }: { g: Guide }) {
  const cluster = GUIDE_CLUSTERS.find((c) => c.id === g.cluster) ?? GUIDE_CLUSTERS[0]!;
  const pillar = pillarOf(g);
  const related = relatedGuides(g);
  const eye = g.doctor === 'parul';
  const mind = g.doctor === 'amit';
  const dr = mind
    ? {
        name: 'Dr. Amit Gupta',
        path: '/doctors/dr-amit-gupta/',
        creds: 'MD (Psychiatry)',
        lead: 'who leads the mental health department at Gupta Hospital, Bathinda',
        sig: 'Dr. Amit Gupta, psychiatrist and de-addiction specialist',
        phone: SITE.phoneMain,
        phoneHref: SITE.phoneMainHref,
        book: bookingHref({ dept: 'Mental health', doctor: 'amit' }),
      }
    : eye
    ? {
        name: 'Dr. Parul Gupta',
        path: '/doctors/dr-parul-gupta/',
        creds: 'MBBS, MS (Ophthalmology)',
        lead: 'who leads the eye department at Gupta Hospital, Bathinda',
        sig: 'Dr. Parul Gupta, cataract and eye surgeon',
        phone: SITE.phoneEye,
        phoneHref: SITE.phoneEyeHref,
        book: bookingHref({ dept: 'Eye care', doctor: 'parul' }),
      }
    : {
        name: 'Dr. Mohit Gupta',
        path: '/doctors/dr-mohit-gupta/',
        creds: 'D.Ortho, MS (Ortho), MCh (Ortho)',
        lead: 'who leads the orthopaedics department at Gupta Hospital, Bathinda',
        sig: 'Dr. Mohit Gupta, orthopaedic and joint replacement surgeon',
        phone: SITE.phoneMain,
        phoneHref: SITE.phoneMainHref,
        book: bookingHref({ dept: 'Orthopaedics', doctor: 'mohit' }),
      };
  const book = dr.book;
  const toc = [
    { id: 'quick-answer', h: 'Quick answer' },
    ...g.body.map((s) => ({ id: anchorId(s.h), h: s.h })),
    { id: 'key-takeaways', h: 'Key takeaways' },
    { id: 'final-thoughts', h: 'Final thoughts' },
    { id: 'faq', h: 'Frequently asked questions' },
    { id: 'related', h: 'Related reading' },
  ];
  const tocList = (
    <ol>
      {toc.map((t) => (
        <li key={t.id}>
          <a href={`#${t.id}`}>{t.h}</a>
        </li>
      ))}
    </ol>
  );

  return (
    <article className="ans" lang="en">
      <section className="ph ph-c ans-hero">
        <div className="wrap">
          <div className="guide-hero-top">
            <span className="sic guide-hero-ic" aria-hidden="true">
              <Icon name={g.icon} />
            </span>
            <div>
              <span className="label">
                <Link href="/patient-guide/" prefetch={false}>
                  Patient guide
                </Link>{' '}
                · {cluster.name}
              </span>
              <h1>{g.h1}</h1>
            </div>
          </div>
          <p className="ans-by">
            Prepared by the Gupta Hospital team. Medically reviewed and approved by{' '}
            <Link href={dr.path} prefetch={false}>
              {dr.name}
            </Link>
            , {dr.creds}.
          </p>
          <p className="ans-dates">
            <span>Published {fmtDate(g.published)}</span>
            <span>Last reviewed {fmtDate(g.reviewed)}</span>
            <span>{g.readMin} min read</span>
          </p>
          <div className="ctas">
            <a className="btn btn-brand" href={book}>
              <span>Book with {dr.name}</span>
              <span className="ar" aria-hidden="true">
                →
              </span>
            </a>
            <a className="btn btn-line" style={{ background: '#fff', boxShadow: 'none' }} href={dr.phoneHref}>
              {dr.phone}
            </a>
          </div>
        </div>
      </section>

      <div className="wrap ans-grid">
        <aside className="ans-rail">
          <nav className="ld-toc ans-toc" aria-label="On this page">
            <span className="label">On this page</span>
            {tocList}
          </nav>
          <div className="ans-mini">
            <b>Talk to {dr.name}</b>
            <p>Gupta Hospital, Power House Road, Bathinda. {SITE.hours.en}.</p>
            <a className="btn btn-brand" href={book}>
              <span>Book a visit</span>
              <span className="ar" aria-hidden="true">
                →
              </span>
            </a>
            <a className="ans-mini-ph" href={dr.phoneHref}>
              {dr.phone}
            </a>
            <a className="ans-mini-ph" href={SITE.whatsapp} target="_blank" rel="noopener">
              WhatsApp
            </a>
          </div>
        </aside>

        <div className="ans-body">
          <details className="ans-mtoc">
            <summary>On this page</summary>
            <nav aria-label="On this page (mobile)">{tocList}</nav>
          </details>

          <div className="ans-intro">
            <Blocks blocks={g.intro} caption={g.h1} />
          </div>

          <section className="ans-direct" id="quick-answer" aria-labelledby="quick-answer-h">
            <h2 id="quick-answer-h" className="label">
              Quick answer
            </h2>
            <p>
              <Inline text={g.quick} />
            </p>
          </section>

          {pillar && !g.pillar ? (
            <Link className="olink ans-main" href={guideRoute(pillar.slug)} prefetch={false}>
              <span className="sic">
                <Icon name={pillar.icon} />
              </span>
              <div>
                <small>Pillar guide</small>
                <b>{pillar.h1}</b>
              </div>
              <span className="ar" aria-hidden="true">
                →
              </span>
            </Link>
          ) : null}

          {g.body.map((s) => {
            const id = anchorId(s.h);
            return (
              <section key={id} id={id} className={`ans-sec ans-${s.kind}`} aria-labelledby={`${id}-h`}>
                <h2 id={`${id}-h`}>
                  <span className="sic">
                    <Icon name={s.kind === 'when' ? 'shield' : g.icon} />
                  </span>
                  <span>{s.h}</span>
                </h2>
                <Blocks blocks={s.blocks} caption={s.h} />
              </section>
            );
          })}

          <section className="ans-keys" id="key-takeaways" aria-labelledby="key-takeaways-h">
            <h2 id="key-takeaways-h">Key takeaways</h2>
            <ul className="ans-klist">
              {g.keyPoints.map((k, i) => (
                <li key={i}>
                  <Inline text={k} />
                </li>
              ))}
            </ul>
          </section>

          <section className="ans-sec ans-note" id="final-thoughts" aria-labelledby="final-thoughts-h">
            <h2 id="final-thoughts-h">
              <span className="sic">
                <Icon name="chat" />
              </span>
              <span>Final thoughts</span>
            </h2>
            <Blocks blocks={g.finalThoughts} caption="Final thoughts" />
            <p className="ans-sig">{dr.sig}</p>
          </section>

          <section className="ans-faq" id="faq" aria-labelledby="faq-h">
            <h2 id="faq-h">Frequently asked questions</h2>
            <Accordion items={g.faqs.map((f) => ({ q: f.q, a: plainMd(f.a) }))} />
          </section>

          <section className="callout ans-consult" aria-labelledby="consult-h">
            <div>
              <h2 id="consult-h">Consult {dr.name}</h2>
              <p>
                <Inline text={g.consult} />
              </p>
            </div>
            <div className="ans-consult-btns">
              <a className="btn btn-brand" href={book}>
                <span>Book an appointment</span>
                <span className="ar" aria-hidden="true">
                  →
                </span>
              </a>
              <a className="btn btn-line" href={SITE.whatsapp} target="_blank" rel="noopener">
                WhatsApp {SITE.phoneMain}
              </a>
            </div>
          </section>

          <section className="ans-rel" id="related" aria-labelledby="related-h">
            <h2 id="related-h">Related reading</h2>
            <ul className="ans-cards">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link className="olink" href={guideRoute(r.slug)} prefetch={false}>
                    <span className="sic">
                      <Icon name={r.icon} />
                    </span>
                    <b>{r.h1}</b>
                    <span className="ar" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {g.related.length ? (
              <>
                <h3>More from Gupta Hospital</h3>
                <ul className="ans-links">
                  {g.related.map((r) => (
                    <li key={r.href + r.text}>
                      <Link href={r.href} prefetch={false}>
                        {r.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            {!g.related.some((r) => TREATMENT_PREFIX.test(r.href)) && CLUSTER_TREATMENT[g.cluster] ? (
              <p className="ans-treat">
                Related treatment:{' '}
                <Link href={CLUSTER_TREATMENT[g.cluster]!.href} prefetch={false}>
                  {CLUSTER_TREATMENT[g.cluster]!.text}
                </Link>
              </p>
            ) : null}
            <ul className="ans-links">
              <li>
                <Link href="/patient-guide/" prefetch={false}>
                  All patient guides
                </Link>
              </li>
            </ul>
          </section>

          <section className="ans-author" aria-label="About this page">
            <span className="sic">
              <Icon name="shield" />
            </span>
            <div>
              <p>
                <b>Prepared by the Gupta Hospital team.</b> Medically reviewed and approved by{' '}
                <Link href={dr.path} prefetch={false}>
                  {dr.name}
                </Link>
                , {dr.creds}, {dr.lead}.
              </p>
              <p className="muted">
                Last reviewed {fmtDate(g.reviewed)}. Read our{' '}
                <Link href="/editorial-and-medical-review-policy/" prefetch={false}>
                  editorial and medical review policy
                </Link>
                .
              </p>
            </div>
          </section>

          <p className="ans-fine">
            {g.disclaimer}{' '}
            <Link href="/medical-disclaimer/" prefetch={false}>
              Medical disclaimer
            </Link>
            .
          </p>
        </div>
      </div>
    </article>
  );
}
