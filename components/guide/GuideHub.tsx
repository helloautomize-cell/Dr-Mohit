// /patient-guide/ hub: the guides grouped into their clusters, pillar first,
// each card with icon, title, description, date and read time.
import Link from 'next/link';
import { SITE } from '@/lib/site-config';
import { bookingHref } from '@/lib/booking-context';
import { Icon } from '../icons';
import { GUIDE_CLUSTERS, guidesIn, guideRoute, anchorId } from '@/lib/guide';
import '../answers/answers.css';
import './guide.css';

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

export function GuideHub() {
  const book = bookingHref({ dept: 'Orthopaedics', doctor: 'mohit' });
  return (
    <div className="ans" lang="en">
      <section className="ph ph-c ans-hero">
        <div className="wrap">
          <span className="label">Patient guide</span>
          <h1>Patient guides on orthopaedic, eye and mental health conditions and recovery</h1>
          <p className="lede">
            Plain-language guides on shoulder pain, bone health, foot, ankle and hand problems, arthritis, joint
            replacement preparation, cataract surgery, glaucoma and diabetic eye disease, LASIK and cornea care, eye care for children, depression and anxiety and de-addiction. Each guide is prepared by
            the Gupta Hospital team and medically reviewed by Dr. Mohit Gupta (orthopaedics), Dr. Parul Gupta (eye
            care) or Dr. Amit Gupta (mental health).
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
            {GUIDE_CLUSTERS.map((c) => (
              <a key={c.id} href={`#${anchorId(c.name)}`}>
                {c.name}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="wrap ans-hub">
        {GUIDE_CLUSTERS.map((c) => {
          const list = guidesIn(c.id);
          return (
            <section key={c.id} id={anchorId(c.name)} className="ans-group guide-group" aria-labelledby={`${anchorId(c.name)}-h`}>
              <div className="ans-group-h">
                <span className="sic">
                  <Icon name={c.icon} />
                </span>
                <div>
                  <h2 id={`${anchorId(c.name)}-h`}>{c.name}</h2>
                </div>
              </div>
              <ul className="ans-qlist guide-qlist">
                {list.map((g) => (
                  <li key={g.slug}>
                    <Link href={guideRoute(g.slug)} prefetch={false}>
                      <span className="guide-card">
                        <span className="sic">
                          <Icon name={g.icon} />
                        </span>
                        <span className="guide-card-txt">
                          <b>{g.h1}</b>
                          <span>{g.description}</span>
                          <span className="guide-meta">
                            <span>{g.pillar ? 'Pillar guide' : 'Guide'}</span>
                            <span>{fmtDate(g.published)}</span>
                            <span>{g.readMin} min read</span>
                          </span>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <p className="ans-fine">
          These guides are general information and not a diagnosis; please see a doctor about your own symptoms.{' '}
          <Link href="/medical-disclaimer/" prefetch={false}>
            Medical disclaimer
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
