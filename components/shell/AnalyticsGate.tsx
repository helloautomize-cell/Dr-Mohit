'use client';

// Analytics mount (Consent Mode v2 advanced): gtag loads on every visit and
// stays cookie-free until the user accepts analytics in the cookie banner; a delegated click listener
// maps tel:/wa.me//contact/maps links + [data-track] elements to the spec'd
// GA4 events. Renders nothing.
import { useEffect } from 'react';
import { useConsent } from '@/lib/consent';
import { enableAnalytics, setAnalyticsConsent, trackEvent, eventForHref, GA_ID, pushHook, hookFor, withPageMessage } from '@/lib/analytics';

export function AnalyticsGate() {
  const consent = useConsent();

  useEffect(() => {
    setAnalyticsConsent(Boolean(consent.analytics));
    enableAnalytics();
  }, [consent.analytics]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('a,[data-track]') as HTMLElement | null;
      if (!el) return;
      const explicit = el.dataset.track;
      const href = (el as HTMLAnchorElement).href ?? el.getAttribute('href');
      if (el instanceof HTMLAnchorElement && href) {
        const prefilled = withPageMessage(href);
        if (prefilled !== href) el.href = prefilled;
      }
      const name = explicit ?? eventForHref(href);
      if (!name) return;
      const hook = hookFor(name);
      if (hook) pushHook(hook);
      trackEvent(name as Parameters<typeof trackEvent>[0], {
        page_path: location.pathname,
        link_text: (el.textContent ?? '').trim().slice(0, 60),
      });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}

export { GA_ID };
