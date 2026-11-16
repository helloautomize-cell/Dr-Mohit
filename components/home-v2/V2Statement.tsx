'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { gsap, useGSAP, ANIM_OK, ScrollTrigger } from './v2gsap';
import { slot } from '@/lib/image-slots';
import type { Locale } from '@/i18n/routing';

// 1. "Who we are" — label draws in on entry, words scrub from 14% to full
//    opacity, and the founder signature lands as the last words light up.
export function V2Statement({ locale }: { locale: Locale }) {
  const t = useTranslations('home.statement');
  const scope = useRef<HTMLElement>(null);
  const pRef = useRef<HTMLParagraphElement>(null);
  const founder = slot('about.founder');

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(ANIM_OK, () => {
        const q = gsap.utils.selector(scope);
        // Label: the line draws from the left, then the words wipe in.
        gsap
          .timeline({
            scrollTrigger: {
              trigger: scope.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          })
          .fromTo(
            q('.v2-eb-ln'),
            { scaleX: 0 },
            { scaleX: 1, duration: 0.6, ease: 'power3.out' },
          )
          .fromTo(
            q('.v2-eb-tx'),
            { clipPath: 'inset(0 100% 0 0)', x: -8 },
            { clipPath: 'inset(0 0% 0 0)', x: 0, duration: 0.8, ease: 'power3.out' },
            '-=.25',
          );
        // Statement words light up with the scroll (unchanged).
        gsap.fromTo(
          q('.v2-sw'),
          { opacity: 0.14 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: { trigger: pRef.current, start: 'top 82%', end: 'bottom 45%', scrub: true },
          },
        );
        // Founder signature: rises as the last words light up, so it lands
        // as the full stop of the statement.
        gsap
          .timeline({
            scrollTrigger: {
              trigger: pRef.current,
              start: 'bottom 47%',
              toggleActions: 'play none none reverse',
            },
          })
          .fromTo(q('.v2-stmt-sig'), { y: 28 }, { y: 0, duration: 1, ease: 'power3.out' }, 0)
          .fromTo(
            q('.v2-sig-av circle'),
            { strokeDasharray: 1, strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' },
            0,
          )
          .fromTo(
            q('.v2-sig-ph'),
            { clipPath: 'circle(0% at 50% 50%)' },
            { clipPath: 'circle(50% at 50% 50%)', duration: 0.9, ease: 'power3.out' },
            0.25,
          )
          .fromTo(q('.v2-sig-ph img'), { scale: 1.35 }, { scale: 1, duration: 1.2, ease: 'power3.out' }, 0.25)
          .fromTo(
            q('.v2-sig-mask > span'),
            { yPercent: 110 },
            { yPercent: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' },
            0.5,
          );
        ScrollTrigger.refresh();
      });
    },
    { scope, dependencies: [locale] },
  );

  return (
    <section className="v2 v2-stmt" ref={scope}>
      <div className="wrap v2-stmt-row">
        <div className="v2-stmt-col">
          <div className="v2-stmt-eb v2-mono">
            <span className="v2-eb-ln" aria-hidden="true" />
            <span className="v2-eb-tx">{t('eyebrow')}</span>
          </div>
          <p className="v2-stmt-p" ref={pRef}>
            {t('p')
              .split(' ')
              .map((w, i) => (
                <span className="v2-sw" key={i}>
                  {w}{' '}
                </span>
              ))}
          </p>
          <div className="v2-stmt-sig">
            <div className="v2-sig-av">
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <circle cx="32" cy="32" r="31" pathLength="1" />
              </svg>
              <div className="v2-sig-ph">
                <Image src={founder.src!} alt={founder.alt[locale]} width={128} height={128} sizes="64px" />
              </div>
            </div>
            <div className="v2-sig-tx">
              <span className="v2-sig-mask">
                <span className="v2-sig-k">{t('sigName')}</span>
              </span>
              <span className="v2-sig-mask">
                <span className="v2-sig-yr">{t('sigYear')}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
