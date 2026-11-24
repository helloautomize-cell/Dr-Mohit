'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { V2Icon, type V2IconName } from './icons';
import { SITE, HOSPITAL_STATS } from '@/lib/site-config';

// Home hero — three doctor panels (tablist) that auto-advance every 6s, pause
// on hover, and open on hover (mouse), click/tap or arrow keys. Ported from
// the hero design.
const PANELS: { key: 'mohit' | 'parul' | 'amit'; icon: V2IconName; img: string; focal: string; href: string }[] = [
  { key: 'mohit', icon: 'i-bone', img: '/images/hero/doctor-mohit-portrait.jpg', focal: '50% 30%', href: '/orthopaedics/' },
  { key: 'parul', icon: 'i-eye', img: '/images/hero/doctor-parul-portrait.jpg', focal: '50% 30%', href: '/eye-care/' },
  { key: 'amit', icon: 'i-mind', img: '/images/hero/doctor-amit-portrait.jpg', focal: '50% 30%', href: '/mental-health/' },
];

const YEARS = new Date().getFullYear() - 1980;
const fmtCount = (n: number) => `${n.toLocaleString('en-IN')}+`;
const AUTO_MS = 6000;

type PanelCopy = { vt: string; dept: string; name: string; role: string; aria: string; alt: string };

export function V2Hero() {
  const t = useTranslations('home.hero');
  const scope = useRef<HTMLElement>(null);
  const panelsRef = useRef<(HTMLDivElement | null)[]>([]);
  const yrRef = useRef<HTMLElement>(null);
  const factsRef = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const [cycle, setCycle] = useState(0); // bumps to restart the progress bar
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  const open = (i: number) => {
    setCur(i);
    setCycle((c) => c + 1);
  };
  const pause = (v: boolean) => {
    pausedRef.current = v;
    setPaused(v);
  };

  // The above-fold hero uses native browser effects; it does not wait for
  // the below-fold scroll animation library to download or initialize.
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop = () => {};
    const sync = () => {
      stop();
      if (media.matches) return;
      const section = scope.current!;
      const year = yrRef.current!;
      const images = [...section.querySelectorAll<HTMLImageElement>('.v2-hp img')];
      let countFrame = 0;
      let driftFrame = 0;
      let counting = false;
      const count = () => {
        if (counting) return;
        counting = true;
        const start = performance.now();
        const stats = [...section.querySelectorAll<HTMLElement>('[data-count-to]')];
        const tick = (time: number) => {
          const progress = Math.min(1, (time - start) / 1600);
          const ease = 1 - Math.pow(1 - progress, 3);
          const text = String(Math.round(YEARS * ease));
          if (year.textContent !== text) year.textContent = text;
          stats.forEach((el) => {
            el.textContent = fmtCount(Math.round(Number(el.dataset.countTo) * ease));
          });
          if (progress < 1) countFrame = requestAnimationFrame(tick);
        };
        countFrame = requestAnimationFrame(tick);
      };
      const observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        count();
      });
      observer.observe(factsRef.current!);
      const onScroll = () => {
        if (driftFrame) return;
        driftFrame = requestAnimationFrame(() => {
          driftFrame = 0;
          const rect = section.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;
          const progress = Math.max(0, Math.min(1, -rect.top / rect.height));
          images.forEach((image) => { image.style.transform = `translateY(${-6 * progress}%)`; });
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      if (window.scrollY) onScroll();
      const id = setInterval(() => {
        if (!pausedRef.current) {
          setCur((c) => (c + 1) % PANELS.length);
          setCycle((c) => c + 1);
        }
      }, AUTO_MS);
      stop = () => {
        clearInterval(id);
        observer.disconnect();
        cancelAnimationFrame(countFrame);
        cancelAnimationFrame(driftFrame);
        window.removeEventListener('scroll', onScroll);
        images.forEach((image) => { image.style.transform = ''; });
        year.textContent = String(YEARS);
        section.querySelectorAll<HTMLElement>('[data-count-to]').forEach((el) => {
          el.textContent = fmtCount(Number(el.dataset.countTo));
        });
      };
    };
    sync();
    media.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      stop();
    };
  }, []);

  const onKey = (i: number) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open(i);
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const n = e.key === 'ArrowRight' ? (i + 1) % PANELS.length : (i + PANELS.length - 1) % PANELS.length;
      open(n);
      panelsRef.current[n]?.focus();
    }
  };

  return (
    <section className="v2 v2-hx" ref={scope}>
      <div className="wrap v2-hx-grid">
        <div
          className={paused ? 'v2-hx-panels paused' : 'v2-hx-panels'}
          role="tablist"
          aria-label={t('panelsAria')}
          onMouseEnter={() => pause(true)}
          onMouseLeave={(e) => pause(e.currentTarget.contains(document.activeElement))}
          onFocusCapture={() => pause(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) pause(e.currentTarget.matches(':hover'));
          }}
        >
          {PANELS.map((p, i) => {
            const m = t.raw(`panels.${p.key}`) as PanelCopy;
            const on = i === cur;
            return (
              <div
                key={p.key}
                ref={(el) => {
                  panelsRef.current[i] = el;
                }}
                className={on ? 'v2-hp on' : 'v2-hp'}
                tabIndex={on ? 0 : -1}
                role="tab"
                aria-label={m.name}
                aria-selected={on}
                onClick={(e) => {
                  if (!on) {
                    e.preventDefault();
                    open(i);
                  }
                }}
                onKeyDown={onKey(i)}
                onMouseEnter={() => {
                  if (window.matchMedia('(hover:hover)').matches) open(i);
                }}
              >
                <div className="v2-hp-media">
                  <Image
                    src={p.img}
                    alt={m.alt}
                    fill
                    // Account for the image height under object-fit: cover, not just the narrow panel width.
                    sizes="(max-width:640px) 360px, (max-width:1023px) 480px, 640px"
                    // One quality for every panel: the active panel changing must not
                    // download the same portrait again at a different quality.
                    quality={75}
                    style={{ objectFit: 'cover', objectPosition: p.focal }}
                    priority={i === 0}
                    fetchPriority={on ? 'high' : 'low'}
                  />
                </div>
                <span className="v2-hp-bar" aria-hidden="true">
                  <i key={on ? `c${cycle}` : 'off'} />
                </span>
                <span className="v2-hp-vt">{m.vt}</span>
                <div className="v2-hp-cap">
                  <div>
                    <small>
                      <V2Icon name={p.icon} />
                      <span>{m.dept}</span>
                    </small>
                    <b>{m.name}</b>
                    <span>{m.role}</span>
                  </div>
                  <Link href={p.href} prefetch={false} aria-label={m.aria} tabIndex={on ? 0 : -1} onClick={(e) => e.stopPropagation()}>
                    <V2Icon name="i-arrow" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
        <div className="v2-hx-copy">
          <div className="v2-eyebrow v2-mono v2-hfade">{t('eyebrow')}</div>
          <h1 className="v2-hxw">
            {(['l1', 'l2', 'l3'] as const).map((k, li) => (
              <span className="v2-ln" key={k}>
                {t(`h1.${k}`)
                  .split(' ')
                  .map((w, wi) => (
                    <Fragment key={wi}>
                      <span className={li === 2 ? 'v2-w v2-acc' : 'v2-w'} style={{ animationDelay: `${0.1 + (li * 4 + wi) * 0.06}s` }}>{w}</span>{' '}
                    </Fragment>
                  ))}
              </span>
            ))}
          </h1>
          <p className="v2-lede v2-hfade">{t('lede')}</p>
          <div className="v2-ctas v2-hfade">
            <a className="v2-btn v2-btn-ink" href="#visit">
              <span>{t('book')}</span>
              <V2Icon name="i-arrow" />
            </a>
            <a className="v2-btn v2-btn-line" href={SITE.whatsapp} target="_blank" rel="noopener">
              <V2Icon name="i-chat" />
              {t('wa')}
            </a>
          </div>
          <div className="v2-facts v2-hfade" ref={factsRef}>
            <div>
              <b ref={yrRef}>{YEARS}</b>
              <span>{t('factYears')}</span>
            </div>
            <div>
              <b>PM-JAY</b>
              <span>{t('factPmjay')}</span>
            </div>
            <div>
              <b>2025</b>
              <span>{t('factAward')}</span>
            </div>
          </div>
          {/* OPD / IPD counters: values in lib/site-config HOSPITAL_STATS (TODO
              until the hospital supplies them; a dash shows meanwhile). */}
          <div className="v2-facts v2-facts2 v2-hfade">
            {(['opd', 'ipd'] as const).map((k) => {
              const v = HOSPITAL_STATS[k];
              return (
                <div key={k}>
                  {v === null ? <b>—</b> : <b data-count-to={v}>{fmtCount(v)}</b>}
                  <span>{t(k === 'opd' ? 'factOpd' : 'factIpd')}</span>
                </div>
              );
            })}
            <div>
              <b>NABH</b>
              <span>{t('factNabh')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
