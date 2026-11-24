// Formatted WhatsApp messages for the website forms (TPA, careers, feedback,
// international enquiry). Every form opens a chat with WHATSAPP_NUMBER
// (lib/site-config) with the message already typed; nothing is stored.
import { SITE } from '@/lib/site-config';

// Free text cannot break the *bold* labels or add stray line breaks.
const clean = (s: string, max = 400) => s.replace(/[*_~`]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);

export function formWhatsappUrl(heading: string, rows: [string, string][], note?: string): string {
  const lines = rows
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `*${clean(k, 80).replace(/[?:]+$/, '')}:* ${clean(v)}`);
  const msg = [`*${clean(heading, 80)}*`, lines.join('\n'), ...(note ? [note] : [])].join('\n\n');
  return `${SITE.whatsapp}?text=${encodeURIComponent(msg.slice(0, 1800))}`;
}

/** 10-digit Indian mobile or an international number with country code. */
export function validPhone(s: string): boolean {
  const d = s.replace(/[\s()-]/g, '');
  return /^(\+?91)?[6-9]\d{9}$/.test(d) || /^\+\d{8,15}$/.test(d);
}

export const validEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
