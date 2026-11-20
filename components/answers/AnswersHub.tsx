// /answers/ hub: every patient answer, grouped by topic, each group linked to
// the existing service page it supports.
import Link from 'next/link';
import { SITE } from '@/lib/site-config';
import { bookingHref } from '@/lib/booking-context';
import { Icon } from '../icons';
import { CLUSTERS, answersIn, answerRoute, anchorId } from '@/lib/answers';
import './answers.css';

export function AnswersHub() {
  const book = bookingHref({ dept: 'Orthopaedics', doctor: 'mohit' });
  return (
    <div className="ans" lang="en">
      <section className="ph ph-c ans-hero">
        <div className="wrap">
          <span className="label">Patient answers</span>
          <h1>Questions patients ask about bones, joints and back pain</h1>
          <p className="lede">
            Plain answers on knee pain, joint replacement, robotic knee surgery, fractures, sports injuries and back pain.
            Each page is prepared by the Gupta Hospital team and medically reviewed by Dr. Mohit Gupta.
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
          <nav className="ans-chips" aria-label="Topics">
            {CLUSTERS.map((c) => (
              <a key={c.name} href={`#${anchorId(c.name)}`}>
                {c.name}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="wrap ans-hub">
        {CLUSTERS.map((c) => {
          const list = answersIn(c.name);
          return (
            <section key={c.name} id={anchorId(c.name)} className="ans-group" aria-labelledby={`${anchorId(c.name)}-h`}>
              <div className="ans-group-h">
                <span className="sic">
                  <Icon name={c.icon} />
                </span>
                <div>
                  <h2 id={`${anchorId(c.name)}-h`}>{c.name}</h2>
                  <Link className="lnk" href={c.pillar} prefetch={false}>
                    <span>Main page: {c.pillarTitle}</span>
                    <span className="ar" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </div>
              </div>
              <ul className="ans-qlist">
                {list.map((a) => (
                  <li key={a.slug}>
                    <Link href={answerRoute(a.slug)} prefetch={false}>
                      <b>{a.h1}</b>
                      <span>{a.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <p className="ans-fine">
          These pages are general information and not a diagnosis; please see a doctor about your own symptoms.{' '}
          <Link href="/medical-disclaimer/" prefetch={false}>
            Medical disclaimer
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
