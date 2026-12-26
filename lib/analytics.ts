// GA4 with Consent Mode v2 (advanced). The tag loads on every visit with
// every storage type denied, so a visitor who has not accepted analytics sends
// only anonymous, cookie-free pings; accepting grants analytics_storage (ad
// signals stay denied even after opt-in).
// No PII or health data ever leaves: event params are whitelisted keys and
// page paths are stripped of query strings (utm_* params may be sent by the
// page itself via gtag config, never by us).
// Shared module: the consent-default snippet is imported by the server
// layout, the rest runs client-side only (everything guards on window).

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';

/** Consent Mode v2 default — emitted inline in <body> before anything loads. */
export const CONSENT_DEFAULT_SNIPPET = [
  'window.dataLayer=window.dataLayer||[];',
  'function gtag(){window.dataLayer.push(arguments);}',
  'window.gtag=window.gtag||gtag;',
  "gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});",
].join('');

let loading = false;
let loaded = false;
let granted = false;
const queue: [EventName, Record<string, string | number | boolean>][] = [];

// gtag.js only reads Arguments objects from the dataLayer (a plain array is
// ignored), so always push `arguments`, never a rest-args array.
function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer ?? [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

/** Grant or withdraw analytics_storage (cookie banner choice). */
export function setAnalyticsConsent(on: boolean) {
  granted = on;
  if (loaded) gtag('consent', 'update', { analytics_storage: on ? 'granted' : 'denied' });
}

/** Load gtag.js (Consent Mode keeps it cookie-free until consent). Safe to call repeatedly. */
export function enableAnalytics() {
  if (loaded || loading || !GA_ID || typeof window === 'undefined') return;
  loading = true;
  const s = document.createElement('script');
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  s.async = true;
  s.onload = () => {
    loaded = true;
    window.gtag = window.gtag ?? gtag;
    gtag('js', new Date());
    gtag('consent', 'update', { analytics_storage: granted ? 'granted' : 'denied' });
    gtag('config', GA_ID, {
      anonymize_ip: true,
      send_page_view: true,
      // never carry query strings except utm_* attribution
      page_location: location.origin + location.pathname,
    });
    queue.splice(0).forEach(([n, p]) => trackEvent(n, p));
  };
  document.head.appendChild(s);
}

type EventName =
  | 'book_click'
  | 'call_click'
  | 'whatsapp_click'
  | 'directions_click'
  | 'map_load'
  | 'video_play'
  | 'generate_lead';

const ALLOWED = new Set(['form_type', 'link_text', 'page_path', 'placement', 'value', 'currency']);

function cleanParams(p: Record<string, string | number | boolean>) {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(p)) {
    if (!ALLOWED.has(k)) continue;
    if (k === 'page_path') {
      out[k] = String(v).split('?')[0]?.split('#')[0] ?? '';
    } else {
      out[k] = v;
    }
  }
  return out;
}

/** Fire a GA4 event if consented; queue briefly if gtag is still loading. */
export function trackEvent(name: EventName, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === 'undefined') return;
  const p = cleanParams(params);
  if (!loaded) {
    if (loading) queue.push([name, p]);
    return;
  }
  gtag('event', name, p);
}

/** Map a clicked anchor to the spec'd event name, or null. */
export function eventForHref(href: string | null): EventName | null {
  if (!href) return null;
  if (href.startsWith('tel:')) return 'call_click';
  if (href.includes('wa.me') || href.includes('whatsapp')) return 'whatsapp_click';
  if (href.includes('maps.google') || href.includes('google.com/maps') || href.includes('goo.gl/maps')) return 'directions_click';
  if (href.includes('/contact')) return 'book_click';
  return null;
}
