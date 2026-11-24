// Schemes and insurers as name chips (no logos yet). Used on the homepage
// section and on /insurance-and-tpa/.
import type { Locale } from '@/i18n/routing';
import { GOVT_SCHEMES, INSURERS } from '@/lib/insurance';
import { Icon } from '../icons';

export function InsuranceGrid({ locale }: { locale: Locale }) {
  const pa = locale === 'pa';
  return (
    <div className="ins-grid">
      <div className="ins-group">
        <h3>
          <span className="sic">
            <Icon name="shield" />
          </span>
          {pa ? 'ਸਰਕਾਰੀ ਸਕੀਮਾਂ' : 'Government schemes'}
        </h3>
        <ul className="ins-chips ins-govt" lang="en">
          {GOVT_SCHEMES.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
      <div className="ins-group">
        <h3>
          <span className="sic">
            <Icon name="card" />
          </span>
          {pa ? 'ਬੀਮਾ ਕੰਪਨੀਆਂ ਅਤੇ TPA' : 'Insurers and TPAs'}
        </h3>
        <ul className="ins-chips" lang="en">
          {INSURERS.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
