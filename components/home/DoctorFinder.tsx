'use client';

// "Find the right doctor" body map: a glowing skeleton figure on a night
// panel (BodyMapFigure) plus the picker + doctor card (BodyMapPanel), sharing
// one selection state. The .rv hook lets SiteEffects arm .pre below the fold,
// which also staggers the hotspot dots in on first scroll into view.
import { useCallback, useEffect, useRef, useState } from 'react';
import { BodyMapFigure } from './body-map/BodyMapFigure';
import { BodyMapPanel } from './body-map/BodyMapPanel';
import type { AreaKey, View } from '@/lib/finder-data';

export function DoctorFinder() {
  const [sel, setSel] = useState<AreaKey>('knee');
  const [view, setView] = useState<View>('front');
  const [out, setOut] = useState(false);
  const [tapped, setTapped] = useState(false);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);

  const select = useCallback((next: AreaKey) => {
    setTapped(true);
    setSel((cur) => {
      if (next === cur) return cur;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return next;
      }
      if (pending.current) clearTimeout(pending.current);
      setOut(true);
      pending.current = setTimeout(() => {
        setSel(next);
        setOut(false);
      }, 240);
      return cur;
    });
  }, []);

  useEffect(
    () => () => {
      if (pending.current) clearTimeout(pending.current);
    },
    [],
  );

  return (
    <div className="bm rv" id="bm">
      <BodyMapFigure
        sel={sel}
        view={view}
        hintGone={tapped}
        onSelect={select}
        onView={setView}
      />
      <BodyMapPanel sel={sel} out={out} onSelect={select} />
    </div>
  );
}
