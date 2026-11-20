// Link blocks that point existing pages at the patient answers. Additive
// only: the host page's own text is untouched.
import Link from 'next/link';
import { Icon } from '../icons';
import { CLUSTERS, answersForPage, answersIn, answerRoute, clusterOf, anchorId } from '@/lib/answers';
import './answers.css';

/** "Patient answers" band for an orthopaedics service page. */
export function PatientAnswersBand({ route }: { route: string }) {
  const list = answersForPage(route);
  if (!list.length) return null;
  return (
    <section className="sec ans-band" aria-labelledby="pa-band-h" lang="en">
      <div className="wrap">
        <div className="ans-band-h">
          <div>
            <span className="label">Patient answers</span>
            <h2 id="pa-band-h">Questions patients ask us</h2>
          </div>
          <Link className="lnk" href="/answers/" prefetch={false}>
            <span>All patient answers</span>
            <span className="ar" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
        <ul className="ans-cards">
          {list.map((a) => (
            <li key={a.slug}>
              <Link className="olink" href={answerRoute(a.slug)} prefetch={false}>
                <span className="sic">
                  <Icon name={clusterOf(a).icon} />
                </span>
                <b>{a.h1}</b>
                <span className="ar" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Doctor profile: every answer page Dr. Mohit Gupta reviewed. */
export function ReviewedAnswers() {
  return (
    <section className="sec ans-band ans-reviewed" aria-labelledby="pa-rev-h" lang="en">
      <div className="wrap">
        <div className="ans-band-h">
          <div>
            <span className="label">Patient answers</span>
            <h2 id="pa-rev-h">Pages reviewed by Dr. Mohit Gupta</h2>
          </div>
          <Link className="lnk" href="/answers/" prefetch={false}>
            <span>All patient answers</span>
            <span className="ar" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
        <div className="ans-revgrid">
          {CLUSTERS.map((c) => (
            <div key={c.name}>
              <h3>
                <Link href={`/answers/#${anchorId(c.name)}`} prefetch={false}>
                  {c.name}
                </Link>
              </h3>
              <ul>
                {answersIn(c.name).map((a) => (
                  <li key={a.slug}>
                    <Link href={answerRoute(a.slug)} prefetch={false}>
                      {a.h1}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
