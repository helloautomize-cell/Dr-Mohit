'use client';

// Full-screen mobile menu sheet: white sheet, accordion
// groups collapsed, 48px rows, fixed footer with Book + Call + hours line,
// language switch. Esc / close button to dismiss.
import { useEffect } from 'react';
import { Link } from '@/i18n/navigation';
import { useLocale, useTranslations } from 'next-intl';
import type { Locale } from '@/i18n/routing';
import { SITE } from '@/lib/site-config';
import { NAV_MAIN, ORTHO_MENU, EYE_MENU, ANSWERS_ITEM, navLabel } from '@/lib/nav';
import { ANSWER_MENU } from '@/lib/answers-menu';
import LocaleSwitch from '@/components/LocaleSwitch';
import { OrthoMenuIcon } from '@/components/shell/OrthoMenuIcons';

import { Logo } from '@/components/Logo';
import { BookButton } from '@/components/Buttons';

export default function MobileMenu({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const l = useLocale() as Locale;
  const t = useTranslations('shell');

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', esc);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={t('menu')}>
      <div className="top">
        <Link href="/" className="logo" onClick={onClose}>
          <Logo locale={l} height={38} />
        </Link>
        <button className="x" type="button" aria-label={t('closeMenu')} onClick={onClose}>
          ×
        </button>
      </div>
      <nav aria-label={t('mobileNav')} className="mnav">
        <Link href="/" onClick={onClose} className="mrow">
          {t('homePage')}
        </Link>
        {NAV_MAIN.map((item) =>
          item.menu === 'answers' ? (
            <details className="mgrp" key={item.href}>
              <summary className="mrow">{navLabel(item.key, l)}</summary>
              <div className="msub mans-sub">
                {ANSWER_MENU.map((g) => (
                  <details className="mgrp mgrp2" key={g.name}>
                    <summary className="mrow sub">
                      <span className="ddic" aria-hidden="true">
                        <OrthoMenuIcon k={g.icon} />
                      </span>
                      {navLabel(g.name, l)}
                    </summary>
                    <div className="msub" lang="en">
                      {g.items.map((a) => (
                        <Link key={a.href} href={a.href} onClick={onClose} className="mrow sub mq2">
                          {a.label}
                        </Link>
                      ))}
                    </div>
                  </details>
                ))}
                <Link href={ANSWERS_ITEM.href} onClick={onClose} className="mrow sub mans">
                  <span className="ddic" aria-hidden="true">
                    <OrthoMenuIcon k="Patient answers" />
                  </span>
                  {navLabel('View all answers', l)}
                </Link>
              </div>
            </details>
          ) : item.menu ? (
            <details className="mgrp" key={item.href}>
              <summary className="mrow">{navLabel(item.key, l)}</summary>
              <div className="msub">
                {(item.menu === 'eye' ? EYE_MENU : ORTHO_MENU).map((s) => (
                  <Link key={s.key} href={s.href} onClick={onClose} className="mrow sub">
                    <span className="ddic" aria-hidden="true">
                      <OrthoMenuIcon k={s.key} />
                    </span>
                    {navLabel(s.key, l)}
                  </Link>
                ))}
              </div>
            </details>
          ) : (
            <Link key={item.href} href={item.href} onClick={onClose} className="mrow">
              {navLabel(item.key, l)}
            </Link>
          ),
        )}
        <Link href="/contact/" onClick={onClose} className="mrow">
          {navLabel('Book appointment', l)}
        </Link>
      </nav>
      <div className="mfoot">
        <LocaleSwitch />
        <div className="mfoot-btns">
          <BookButton href="/contact/" onClick={onClose}>
            {navLabel('Book appointment', l)}
          </BookButton>
          <a className="btn btn-line" href={SITE.phoneMainHref}>
            {t('call')}
          </a>
        </div>
        <span className="mfoot-hours">
          {SITE.hours[l]}
        </span>
      </div>
    </div>
  );
}
