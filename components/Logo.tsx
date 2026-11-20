import Image from 'next/image';
import type { Locale } from '@/i18n/routing';

// Real hospital logo (trimmed master produced by scripts/process-images.mjs).
export function Logo({ locale, height = 42, eager = false }: { locale: Locale; height?: number; eager?: boolean }) {
  const alt = locale === 'pa' ? 'ਗੁਪਤਾ ਹਸਪਤਾਲ ਬਠਿੰਡਾ' : 'Gupta Hospital Bathinda';
  return (
    <Image
      src="/images/brand/logo.png"
      alt={alt}
      width={1600}
      height={580}
      sizes={`${Math.ceil(height * 1600 / 580)}px`}
      // The header logo is above the fold on every page: load it with the
      // first paint. Footer and menu copies stay lazy.
      loading={eager ? 'eager' : 'lazy'}
      style={{ height, width: 'auto', display: 'block' }}
    />
  );
}
