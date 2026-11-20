// One patient-answer page (/answers/<slug>/). Server component: static HTML,
// no images, no client JavaScript of its own. Layout reuses the site's
// pieces: .ph.ph-c sky hero, the legal-doc TOC rail pattern, .acc FAQ
// accordion, .olink cards, .callout booking band and the duotone icon set.
import Link from 'next/link';
import { SITE } from '@/lib/site-config';
import { bookingHref } from '@/lib/booking-context';
import { Icon } from '../icons';
import { Accordion } from '../sections/bands';
import { Inline } from './Inline';
import {
  type Answer,
  type Block,
  ANSWERS_PUBLISHED,
  anchorId,
  answerRoute,
  clusterOf,
  plainMd,
  relatedAnswers,
  sectionIcon,
} from '@/lib/answers';
import './answers.css';

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

function Blocks({ blocks, caption }: { blocks: Block[]; caption: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.t === 'p') {
          const small = /^Composite example\./.test(b.x);
          return (
            <p key={i} className={small ? 'ans-fine' : undefined}>
              <Inline text={b.x} />
            </p>
          );
        }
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

export function AnswerPage({ a }: { a: Answer }) {
  const cluster = clusterOf(a);
  const related = relatedAnswers(a);
  const book = bookingHref({ dept: 'Orthopaedics', doctor: 'mohit' });
  const toc = [
    { id: 'short-answer', h: 'Short answer' },
    { id: 'key-points', h: 'Key points' },
    ...a.body.map((s) => ({ id: anchorId(s.h), h: s.h })),
    { id: 'faq', h: 'Frequently asked questions' },
    { id: 'related', h: 'Related questions' },
    { id: 'sources', h: 'Sources' },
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
          <span className="label">
            <Link href="/answers/" prefetch={false}>
              Patient answers
            </Link>{' '}
            · {a.cluster}
          </span>
          <h1>{a.h1}</h1>
          <p className="ans-by">
            Prepared by the Gupta Hospital team. Medically reviewed and approved by{' '}
            <Link href="/doctors/dr-mohit-gupta/" prefetch={false}>
              Dr. Mohit Gupta
            </Link>
            , D.Ortho, MS (Ortho), MCh (Ortho).
          </p>
          <p className="ans-dates">
            <span>Published {fmtDate(ANSWERS_PUBLISHED)}</span>
            <span>Last reviewed {fmtDate(a.reviewed)}</span>
          </p>
          <div className="ctas">
            <a className="btn btn-brand" href={book}>
              <span>Book with Dr. Mohit Gupta</span>
              <span className="ar" aria-hidden="true">
                →
              </span>
            </a>
            <a className="btn btn-line" style={{ background: '#fff', boxShadow: 'none' }} href={SITE.phoneMainHref}>
              {SITE.phoneMain}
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
            <b>Talk to Dr. Mohit Gupta</b>
            <p>Gupta Hospital, Power House Road, Bathinda. {SITE.hours.en}.</p>
            <a className="btn btn-brand" href={book}>
              <span>Book a visit</span>
              <span className="ar" aria-hidden="true">
                →
              </span>
            </a>
            <a className="ans-mini-ph" href={SITE.phoneMainHref}>
              {SITE.phoneMain}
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

          <section className="ans-direct" id="short-answer" aria-labelledby="short-answer-h">
            <h2 id="short-answer-h" className="label">
              Short answer
            </h2>
            <p>
              <Inline text={a.quick} />
            </p>
          </section>

          <Link className="olink ans-main" href={cluster.pillar} prefetch={false}>
            <span className="sic">
              <Icon name={cluster.icon} />
            </span>
            <div>
              <small>Main page on this topic</small>
              <b>{cluster.pillarTitle}</b>
            </div>
            <span className="ar" aria-hidden="true">
              →
            </span>
          </Link>

          <section className="ans-keys" id="key-points" aria-labelledby="key-points-h">
            <h2 id="key-points-h">Key points</h2>
            <ul className="ans-klist">
              {a.keyPoints.map((k, i) => (
                <li key={i}>
                  <Inline text={k} />
                </li>
              ))}
            </ul>
          </section>

          {a.body.map((s) => {
            const id = anchorId(s.h);
            return (
              <section key={id} id={id} className={`ans-sec ans-${s.kind}`} aria-labelledby={`${id}-h`}>
                <h2 id={`${id}-h`}>
                  <span className="sic">
                    <Icon name={sectionIcon(s)} />
                  </span>
                  <span>{s.h}</span>
                </h2>
                <Blocks blocks={s.blocks} caption={s.h} />
                {s.kind === 'note' ? <p className="ans-sig">Dr. Mohit Gupta, orthopaedic and joint replacement surgeon</p> : null}
              </section>
            );
          })}

          <section className="ans-faq" id="faq" aria-labelledby="faq-h">
            <h2 id="faq-h">Frequently asked questions</h2>
            <Accordion items={a.faqs.map((f) => ({ q: f.q, a: plainMd(f.a) }))} />
          </section>

          <section className="callout ans-consult" aria-labelledby="consult-h">
            <div>
              <h2 id="consult-h">Consult Dr. Mohit Gupta</h2>
              <p>
                <Inline text={a.consult} />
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
            <h2 id="related-h">Related questions</h2>
            <ul className="ans-cards">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link className="olink" href={answerRoute(r.slug)} prefetch={false}>
                    <span className="sic">
                      <Icon name={clusterOf(r).icon} />
                    </span>
                    <b>{r.h1}</b>
                    <span className="ar" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <h3>More from Gupta Hospital</h3>
            <ul className="ans-links">
              {a.related.map((r) => (
                <li key={r.href + r.text}>
                  <Link href={r.href} prefetch={false}>
                    {r.text}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/answers/" prefetch={false}>
                  All patient answers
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
                <Link href="/doctors/dr-mohit-gupta/" prefetch={false}>
                  Dr. Mohit Gupta
                </Link>
                , D.Ortho, MS (Ortho), MCh (Ortho), who leads the orthopaedics department at Gupta Hospital, Bathinda.
              </p>
              <p className="muted">
                Last reviewed {fmtDate(a.reviewed)}. Read our{' '}
                <Link href="/editorial-and-medical-review-policy/" prefetch={false}>
                  editorial and medical review policy
                </Link>
                .
              </p>
            </div>
          </section>

          <section className="ans-src" id="sources" aria-labelledby="sources-h">
            <h2 id="sources-h">Sources</h2>
            <ol>
              {a.refs.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ol>
            <p className="ans-fine">
              {a.disclaimer}{' '}
              <Link href="/medical-disclaimer/" prefetch={false}>
                Medical disclaimer
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
