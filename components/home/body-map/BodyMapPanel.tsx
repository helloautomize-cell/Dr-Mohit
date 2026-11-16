'use client';

// Right half of the body-map panel: the area pills, the per-department
// condition list and the "You would see" doctor card. Shares selection
// state with the figure via the parent (DoctorFinder).
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { CSSProperties } from 'react';
import { AREAS, DOCS, ORDER, areaGroup, type AreaKey } from '@/lib/finder-data';
import { bookingHref } from '@/lib/booking-context';

const ARR = (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export function BodyMapPanel({
  sel,
  out,
  onSelect,
}: {
  sel: AreaKey;
  out: boolean;
  onSelect: (k: AreaKey) => void;
}) {
  const t = useTranslations('home.bodyMap');
  const area = AREAS[sel];
  const doc = DOCS[area.doc];
  const conds = t.raw(`areas.${sel}.conditions`) as string[];
  const areaName = t(`areas.${sel}.name`);

  return (
    <div className="bm-r">
      <div className="regs" role="group" aria-label={t('regsAria')}>
        {ORDER.map((k) => (
          <button
            key={k}
            type="button"
            className="reg"
            data-g={areaGroup(k)}
            aria-pressed={k === sel}
            onClick={() => onSelect(k)}
          >
            <i aria-hidden="true" />
            {t(`areas.${k}.name`)}
          </button>
        ))}
      </div>
      <div
        className={`card${out ? ' out' : ''}`}
        aria-live="polite"
        style={{ '--fc': doc.fc, '--fbg': doc.fbg } as CSSProperties}
      >
        <div className="swap">
          <span className="kick">{t(`docs.${area.doc}.dept`)}</span>
          <h3 className="area">{areaName}</h3>
          <p className="desc">{t(`areas.${sel}.desc`)}</p>
          <ul className="conds">
            {conds.map((cn, i) => (
              <li key={i}>
                <Link href={area.more}>
                  {cn}
                  {ARR}
                </Link>
              </li>
            ))}
          </ul>
          <div className="spacer" />
          <div className="doc">
            <div className="av">
              <Image
                src={doc.img}
                alt={t(`docs.${area.doc}.name`)}
                width={72}
                height={72}
              />
            </div>
            <div>
              <small>{t('youSee')}</small>
              <h3>{t(`docs.${area.doc}.name`)}</h3>
              <div className="dept">{t(`docs.${area.doc}.dept`)}</div>
            </div>
            <div className="acts">
              <Link
                className="btn"
                href={bookingHref({
                  doctor: area.doc,
                  dept: doc.dept,
                  reason: areaName,
                })}
              >
                <span>
                  {t('book', { name: t(`docs.${area.doc}.short`) })}
                </span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link className="lnk" href={area.more}>
                <span>{t('aboutDept')}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <p className="bm-note">{t('note')}</p>
        </div>
      </div>
    </div>
  );
}
