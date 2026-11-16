'use client';

// Left half of the body-map panel: the night card with the crossfading
// skeleton figure, SVG hotspot overlay, 44px tap targets, scan light,
// hint and the Front/Back toggle. Ported from resources/reference.
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  AREAS,
  DOCS,
  SPOTS,
  type AreaKey,
  type Spot,
  type View,
} from '@/lib/finder-data';

const VIEWS: View[] = ['front', 'back'];

export function BodyMapFigure({
  sel,
  view,
  hintGone,
  onSelect,
  onView,
}: {
  sel: AreaKey;
  view: View;
  hintGone: boolean;
  onSelect: (k: AreaKey) => void;
  onView: (v: View) => void;
}) {
  const t = useTranslations('home.bodyMap');
  const [hoverSpot, setHoverSpot] = useState<Spot | null>(null);
  const figure = useRef<HTMLDivElement>(null);
  const fine = useRef(false);

  // At compact sizes, 44px targets overlap. Resolve pointer input to the
  // nearest visible point, so Eyes cannot intercept a tap on the Head point.
  const nearestSpot = (clientX: number, clientY: number, fallback: Spot) => {
    const rect = figure.current?.getBoundingClientRect();
    if (!rect) return fallback;
    const x = ((clientX - rect.left) / rect.width) * 1600;
    const y = ((clientY - rect.top) / rect.height) * 2400;
    const distance = (s: Spot) => (s.x - x) ** 2 + (s.y - y) ** 2;
    return SPOTS[view].reduce(
      (nearest, s) => (distance(s) < distance(nearest) ? s : nearest),
      fallback,
    );
  };

  useEffect(() => {
    fine.current = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  }, []);

  return (
    <div className="bm-l">
      <div className="bm-top">
        <span className="sel">
          {t('selected')}
          <b>{t(`areas.${sel}.name`)}</b>
        </span>
        <div className="seg" role="group" aria-label={t('viewAria')}>
          {VIEWS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={v === view}
              onClick={() => onView(v)}
            >
              {t(v)}
            </button>
          ))}
        </div>
      </div>
      <div className="fig">
        <div className="fig-inner" ref={figure} role="group" aria-label={t('figAria')}>
          {VIEWS.map((v) => (
            <div
              key={v}
              className={`fig-pic${v === view ? ' on' : ''}`}
              aria-hidden={v !== view}
            >
              <Image
                src={`/images/body-map/gupta-body-${v}-1600.webp`}
                alt={t(v === 'front' ? 'figFrontAlt' : 'figBackAlt')}
                fill
                sizes="(max-width: 900px) 70vw, 440px"
                style={{ objectFit: 'cover' }}
                {...(v === 'front' ? { loading: 'eager' as const } : {})}
              />
            </div>
          ))}
          <div className="scan" aria-hidden="true" />
          <svg
            className="ov"
            viewBox="0 0 1600 2400"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>
              <filter
                id="bmGlow"
                x="-80%"
                y="-80%"
                width="260%"
                height="260%"
              >
                <feGaussianBlur stdDeviation="46" />
              </filter>
            </defs>
            {VIEWS.map((v) => (
              <g key={v} className={`spots${v === view ? ' on' : ''}`}>
                {SPOTS[v].map((s, i) => (
                  <g
                    key={i}
                    className="spot"
                    {...(s.k === sel ? { 'data-on': '' } : {})}
                    {...(s.k === hoverSpot?.k ? { 'data-hover': '' } : {})}
                    style={
                      {
                        '--c': s.k === sel
                          ? 'var(--hs-selected)'
                          : `var(--hs-${DOCS[AREAS[s.k].doc].g})`,
                        transitionDelay: `${i * 45}ms`,
                      } as CSSProperties
                    }
                  >
                    <ellipse
                      className="glow"
                      cx={s.x}
                      cy={s.y}
                      rx="150"
                      ry="120"
                      filter="url(#bmGlow)"
                    />
                    <circle className="pulse" cx={s.x} cy={s.y} r="40" />
                    <circle className="ring" cx={s.x} cy={s.y} r="36" />
                    <circle className="core" cx={s.x} cy={s.y} r="20" />
                  </g>
                ))}
              </g>
            ))}
          </svg>
          <div className="hots">
            {SPOTS[view].map((s, i) => (
              <button
                key={`${view}-${i}`}
                type="button"
                className="hot"
                style={{ left: `${s.x / 16}%`, top: `${s.y / 24}%` }}
                aria-label={t(`spots.${s.l}`)}
                aria-pressed={s.k === sel}
                onClick={(event) => onSelect(
                  event.detail === 0 ? s.k : nearestSpot(event.clientX, event.clientY, s).k,
                )}
                onPointerMove={(event) => {
                  if (fine.current) setHoverSpot(nearestSpot(event.clientX, event.clientY, s));
                }}
                onPointerOut={() => {
                  if (fine.current) setHoverSpot(null);
                }}
              >
                <span className="hot-label" aria-hidden="true">
                  {t(`spots.${hoverSpot?.l ?? s.l}`)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="bm-foot">
        <span className={`hint${hintGone ? ' gone' : ''}`}>{t('hint')}</span>
      </div>
    </div>
  );
}
