'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';
import { gsap, ScrollTrigger, useDeferredGSAP as useGSAP, ANIM_OK, whenSectionNear } from './v2gsap';

// Page-level effects for the merged home page: one Lenis smooth-scroll
// instance connected to ScrollTrigger, v2 button fill origin, in-page anchor
// scrolling and the shared v2 heading rise. Scoped to
// #p-home since the v2 sections now sit interleaved with the kept originals.
export function V2Fx() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  useGSAP(() => {
    const root = document.getElementById('p-home');
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add({ motion: ANIM_OK, desktop: '(min-width:1024px)' }, (context) => {
      if (!context.conditions?.motion) return;
      // Native touch/anchor scrolling must not compete with Lenis resizing.
      // Smooth scrolling is desktop-only, so its code is fetched only there
      // and never adds to the phone bundle.
      let lenis: Lenis | undefined;
      let disposed = false;
      const onScroll = () => ScrollTrigger.update();
      const raf = (t: number) => lenis?.raf(t * 1000);
      if (context.conditions.desktop) {
        void import('lenis').then(({ default: LenisCtor }) => {
          if (disposed) return;
          lenis = new LenisCtor({ lerp: 0.09 });
          lenis.on('scroll', onScroll);
          gsap.ticker.add(raf);
        });
      }
      gsap.ticker.lagSmoothing(0);

      // Only desktop intercepts anchors. Native phone jumps cannot be
      // interrupted midway by a newly initialized ScrollTrigger refresh.
      const anchors = [...root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
      const onClick = (e: Event) => {
        if (!lenis) return;
        const a = e.currentTarget as HTMLAnchorElement;
        const href = a.getAttribute('href')!;
        if (href.length < 2) return;
        const target = root.querySelector(href);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target as HTMLElement, { offset: -20, duration: 1.4 });
        }
      };
      anchors.forEach((a) => a.addEventListener('click', onClick));

      // Shared heading rise (rb-intro + cta h2 have their own tweens).
      const stopHeadings = [...root.querySelectorAll<HTMLElement>('.v2-h2')].filter((h) => !h.closest('.v2-rb-intro')).map((h) =>
        whenSectionNear(h, () => { gsap.from(h, {
          y: 60,
          opacity: 0,
          duration: 1.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: h, start: 'top 88%' },
        }); }),
      );

      return () => {
        stopHeadings.forEach((stop) => stop());
        anchors.forEach((a) => a.removeEventListener('click', onClick));
        disposed = true;
        gsap.ticker.remove(raf);
        lenis?.off('scroll', onScroll);
        lenis?.destroy();
      };
    });
  }, { mobileTrigger: '#treatments' });

  // Button fill origin — pure hover micro-interaction, motion-safe by nature.
  useEffect(() => {
    const root = document.getElementById('p-home');
    if (!root) return;
    const btns = [...root.querySelectorAll<HTMLElement>('.v2-btn')];
    const set = (e: Event) => {
      const b = e.currentTarget as HTMLElement;
      const r = b.getBoundingClientRect();
      const pe = e as PointerEvent;
      b.style.setProperty('--x', pe.clientX - r.left + 'px');
      b.style.setProperty('--y', pe.clientY - r.top + 'px');
    };
    btns.forEach((b) => b.addEventListener('pointerenter', set));
    return () => btns.forEach((b) => b.removeEventListener('pointerenter', set));
  }, []);

  // Initial pins already trigger GSAP's batched refresh; only a retained
  // component on client-side navigation needs an explicit recalculation.
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    ScrollTrigger?.refresh(true);
  }, [pathname]);

  return null;
}
