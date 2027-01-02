import type { Locale } from '@/i18n/routing';
import { SITE } from '@/lib/site-config';
import {
  DEPT_MSG, normalizePhone, type AppointmentInput, type Dept,
} from '@/lib/appointment';

// WhatsApp deep-link builder. The mobile action bar sends a page-based
// message in the page language.
export function whatsappUrl(pageTitle: string, locale: Locale): string {
  const msg =
    locale === 'pa'
      ? `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਗੁਪਤਾ ਹਸਪਤਾਲ, "${pageTitle}" ਪੰਨੇ ਬਾਰੇ ਪੁੱਛਣਾ ਹੈ:`
      : `Hello Gupta Hospital, I have a question about the "${pageTitle}" page:`;
  return `${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
}

// Treatment-card links on /orthopaedics/ ask about a specific treatment with
// Dr. Mohit — same message text in both locales, as in the approved preview.
export function whatsappAsk(topic: string): string {
  return `${SITE.whatsapp}?text=${encodeURIComponent(
    `Hello Gupta Hospital, I would like to ask about ${topic} with Dr. Mohit Gupta.`,
  )}`;
}

// ---------------------------------------------------------------------------
// Appointment form → prefilled WhatsApp message.
// The same builder runs in the browser (submit handler) and in the server
// action (no-JS fallback), so both paths emit byte-identical messages.

/** The slice of messages/*.json `form` the message builder reads. */
export type BookingWaMsgs = {
  waGreeting: string;
  department: string;
  patientName: string;
  mobile: string;
  age: string;
  ageYears: string;
  ageMonths: string;
  doctor: string;
  reason: string;
  preferredDay: string;
  timeOfDay: string;
  language: string;
  city: string;
  messageLabel: string;
  under18: string;
  guardianName: string;
  consent: string;
  doctors: Record<string, string>;
  reasons: Record<string, Record<string, string>>;
  times: Record<string, string>;
};

/** Resolved labels + option text for one locale. */
export type BookingWaDict = {
  greeting: string;
  label: {
    dept: string;
    name: string;
    phone: string;
    age: string;
    doctor: string;
    reason: string;
    day: string;
    time: string;
    language: string;
    city: string;
    message: string;
    under18: string;
    guardian: string;
  };
  ageUnit: { years: string; months: string };
  deptName: Record<Dept, string>;
  doctorName: Record<string, string>;
  reasonName: Record<Dept, Record<string, string>>;
  timeName: Record<string, string>;
  consent: string;
};

/** Build the dict from the messages `form` object + translated dept names. */
export function bookingWaDict(f: BookingWaMsgs, deptName: Record<Dept, string>): BookingWaDict {
  return {
    greeting: f.waGreeting,
    label: {
      dept: f.department,
      name: f.patientName,
      phone: f.mobile,
      age: f.age,
      doctor: f.doctor,
      reason: f.reason,
      day: f.preferredDay,
      time: f.timeOfDay,
      language: f.language,
      city: f.city,
      message: f.messageLabel,
      under18: f.under18,
      guardian: f.guardianName,
    },
    ageUnit: { years: f.ageYears, months: f.ageMonths },
    deptName,
    doctorName: f.doctors,
    reasonName: Object.fromEntries(
      (Object.keys(DEPT_MSG) as Dept[]).map((d) => [d, f.reasons[DEPT_MSG[d]] ?? {}]),
    ) as Record<Dept, Record<string, string>>,
    timeName: f.times,
    consent: f.consent,
  };
}

const waDomain = (): string =>
  (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.guptahospitalbathinda.com')
    .replace(/^https?:\/\//, '')
    .replace(/\/+$/, '');

// Free-text values can't be allowed to break the *bold* markup or inject
// line breaks, so formatting chars are stripped and whitespace collapses.
const waValue = (s: string): string =>
  s.replace(/[*_~`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 200);

const waDay = (day: string): string =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

/**
 * wa.me URL whose `text` is the appointment request as a formatted WhatsApp
 * message: one `*Label:* value` line per form field, in form order, empty
 * optional fields left out, the consent checkbox replaced by the exact
 * sentence the patient ticked.
 */
export function bookingWhatsappUrl(input: AppointmentInput, d: BookingWaDict): string {
  const dept = input.dept as Dept;
  const row = (label: string, value: string) => `*${label}:* ${waValue(value)}`;
  const lines = [
    row(d.label.dept, d.deptName[dept] ?? input.dept),
    row(d.label.name, input.name),
    row(d.label.phone, normalizePhone(input.phone) ?? input.phone),
    row(d.label.age, `${input.age} ${input.ageUnit === 'months' ? d.ageUnit.months : d.ageUnit.years}`),
    row(d.label.doctor, d.doctorName[input.doctor] ?? input.doctor),
    row(d.label.reason, d.reasonName[dept]?.[input.reason] ?? input.reason),
    row(d.label.day, input.day ? waDay(input.day) : 'Flexible'),
    row(d.label.time, d.timeName[input.time] ?? input.time),
    row(d.label.language, input.language),
    ...(input.city.trim() ? [row(d.label.city, input.city)] : []),
    ...(input.message.trim() ? [row(d.label.message, input.message)] : []),
    ...(input.under18 ? [row(d.label.under18, 'Yes')] : []),
    ...(input.guardian.trim() ? [row(d.label.guardian, input.guardian)] : []),
  ];
  const msg = [
    d.greeting,
    lines.join('\n'),
    ...(input.consent ? [d.consent] : []),
    `Sent from ${waDomain()}`,
  ].join('\n\n');
  return `${SITE.whatsapp}?text=${encodeURIComponent(msg.slice(0, 1500))}`;
}
