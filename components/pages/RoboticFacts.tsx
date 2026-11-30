// Robotic knee key facts (Dr. Mohit Gupta, 27 Nov 2026). Server component.
import type { Locale } from '@/i18n/routing';

const FACTS: { n: string; en: string; pa: string }[] = [
  { n: '1,000+', en: 'Robotic knee replacements with VELYS since March 2024', pa: 'ਮਾਰਚ 2024 ਤੋਂ VELYS ਨਾਲ ਰੋਬੋਟਿਕ ਗੋਡਾ ਬਦਲਾਅ' },
  { n: '24 hrs', en: 'Most patients walk with support within 24 hours', pa: 'ਜ਼ਿਆਦਾਤਰ ਮਰੀਜ਼ 24 ਘੰਟਿਆਂ ਵਿੱਚ ਸਹਾਰੇ ਨਾਲ ਤੁਰਦੇ ਹਨ' },
  { n: '6 days', en: 'Usual hospital stay after surgery', pa: 'ਸਰਜਰੀ ਤੋਂ ਬਾਅਦ ਆਮ ਹਸਪਤਾਲ ਠਹਿਰ' },
  { n: 'No CT', en: 'Image-free system: no CT scan needed before surgery', pa: 'ਸਰਜਰੀ ਤੋਂ ਪਹਿਲਾਂ CT ਸਕੈਨ ਦੀ ਲੋੜ ਨਹੀਂ' },
];
const N_PA: Record<string, string> = { '24 hrs': '24 ਘੰਟੇ', '6 days': '6 ਦਿਨ', 'No CT': 'CT ਨਹੀਂ' };

export function RoboticFacts({ locale }: { locale: Locale }) {
  const pa = locale === 'pa';
  return (
    <section className="sec rk-facts-sec" aria-label={pa ? 'ਰੋਬੋਟਿਕ ਗੋਡਾ ਬਦਲਾਅ: ਮੁੱਖ ਤੱਥ' : 'Robotic knee replacement: key facts'}>
      <div className="wrap">
        <ul className="rk-facts">
          {FACTS.map((f) => (
            <li key={f.n}>
              <b>{pa ? (N_PA[f.n] ?? f.n) : f.n}</b>
              <span>{pa ? f.pa : f.en}</span>
            </li>
          ))}
        </ul>
        <p className="rk-facts-note">
          {pa
            ? 'ਡਾ. ਮੋਹਿਤ ਗੁਪਤਾ ਰੋਬੋਟਿਕ ਗੋਡਾ ਸਰਜਰੀ ਲਈ ਸਿਖਲਾਈ ਪ੍ਰਾਪਤ ਹਨ। ਦੋਵੇਂ ਗੋਡੇ ਇੱਕੋ ਦਿਨ ਵੀ ਹੋ ਸਕਦੇ ਹਨ, ਜੇ ਸਿਹਤ ਇਜਾਜ਼ਤ ਦੇਵੇ। ਕੈਸ਼ਲੈੱਸ ਬੀਮਾ ਅਤੇ TPA ਮੰਨੇ ਜਾਂਦੇ ਹਨ; ਰੋਬੋਟਿਕ ਸਰਜਰੀ ਆਯੁਸ਼ਮਾਨ ਭਾਰਤ ਅਧੀਨ ਨਹੀਂ ਹੈ।'
            : 'Dr. Mohit Gupta is trained in robotic-assisted knee surgery. Both knees can be done on the same day when your health allows. Cashless insurance and TPA are accepted; robotic surgery is not covered under Ayushman Bharat.'}
        </p>
      </div>
    </section>
  );
}
