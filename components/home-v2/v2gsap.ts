import { useEffect, useRef } from 'react';
import type GSAP from 'gsap';
import type { useGSAP as useGSAPContext } from '@gsap/react';

let gsap: typeof GSAP;
let ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
let scrollTriggerReady: Promise<void> | undefined;

function loadScrollTrigger() {
  return scrollTriggerReady ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([core, plugin]) => {
    gsap = core.gsap;
    ScrollTrigger = plugin.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
  });
}

// MatchMedia condition fragment — every animated context must include this so
// prefers-reduced-motion shows all content statically.
export const ANIM_OK = '(prefers-reduced-motion: no-preference)';

// Below-fold pins must be ready before scrolling, but need not all block
// React's hydration task. Give the browser a paint/input opportunity first.
type ScrollConfig = Exclude<Parameters<typeof useGSAPContext>[1], unknown[] | undefined> & { mobileTrigger?: string };

export function useGSAP(setup: () => void | (() => void), config?: ScrollConfig) {
  const setupRef = useRef(setup);
  const configRef = useRef(config);
  setupRef.current = setup;
  configRef.current = config;
  useEffect(() => {
    const currentConfig = configRef.current;
    let context: ReturnType<typeof GSAP.context> | undefined;
    let cancelled = false;
    let started = false;
    let frame = 0;
    let observer: IntersectionObserver | undefined;
    const compact = window.matchMedia('(max-width:1023px)');
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      if (!cancelled) context = gsap.context(() => setupRef.current(), currentConfig?.scope);
      channel.port1.close();
      channel.port2.close();
    };
    const begin = () => {
      if (started || cancelled) return;
      started = true;
      observer?.disconnect();
      compact.removeEventListener('change', onLayoutChange);
      frame = requestAnimationFrame(() => {
        void loadScrollTrigger().then(() => {
          if (!cancelled) channel.port2.postMessage(null);
        }, (error: unknown) => console.error('Unable to load scroll effects', error));
      });
    };
    const onLayoutChange = () => { if (!compact.matches) begin(); };
    const scope = currentConfig?.mobileTrigger ?? currentConfig?.scope;
    const target = typeof scope === 'string' ? document.querySelector(scope) : scope instanceof Element ? scope : scope?.current;
    // Phones have no JS pins to reserve. Keep scroll-only code out of their
    // initial render until its section is actually approaching visibility.
    if (compact.matches && target && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) begin();
      });
      observer.observe(target);
      compact.addEventListener('change', onLayoutChange);
    } else begin();
    return () => {
      cancelled = true;
      observer?.disconnect();
      compact.removeEventListener('change', onLayoutChange);
      cancelAnimationFrame(frame);
      channel.port1.close();
      channel.port2.close();
      context?.revert();
    };
    // Match GSAP's declared dependencies rather than the render-time callback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, config?.dependencies ?? []);
}

export const useDeferredGSAP = useGSAP;

// Pins stay eager so page geometry is stable; decorative work can wait until
// its section approaches the viewport. The child context also cleans up on
// route, breakpoint and reduced-motion changes.
export function whenSectionNear(element: Element, setup: () => void) {
  let context: ReturnType<typeof GSAP.context> | undefined;
  let active = true;
  const run = () => {
    if (!active) return;
    context = gsap.context(setup, element);
  };
  if (!('IntersectionObserver' in window)) {
    run();
    return () => context?.revert();
  }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    run();
  }, { rootMargin: '400px 0px' });
  observer.observe(element);
  return () => {
    active = false;
    observer.disconnect();
    context?.revert();
  };
}

export { gsap, ScrollTrigger };
