'use server';

// Appointment request pipeline — the no-JS half of the progressive-
// enhancement form. The hydrated client builds the wa.me link itself; when
// JavaScript is off the form posts here natively: same shared validation,
// then a redirect to the identical prefilled WhatsApp URL. The website
// never stores or emails the request — WhatsApp carries it.

import { redirect } from 'next/navigation';
import {
  DEPTS, readForm, validate, isBot,
  type AppointmentErrors, type Dept,
} from '@/lib/appointment';
import { bookingWaDict, bookingWhatsappUrl, type BookingWaMsgs } from '@/lib/whatsapp';
import { copy } from '@/lib/copy';
import { SITE } from '@/lib/site-config';
import enForm from '@/messages/en.json';
import paForm from '@/messages/pa.json';

export type AppointmentState =
  | { status: 'idle' }
  | { status: 'error'; errors: AppointmentErrors };

export async function submitAppointment(
  _prev: AppointmentState,
  formData: FormData,
): Promise<AppointmentState> {
  const input = readForm(formData);
  const locale = String(formData.get('locale') ?? 'en') === 'pa' ? 'pa' : 'en';

  // Bots get a quiet generic link — no signal that anything was discarded.
  if (isBot(input)) redirect(SITE.whatsapp);

  const errors = validate(input);
  if (Object.keys(errors).length) return { status: 'error', errors };

  const f = (locale === 'pa' ? paForm : enForm).form as unknown as BookingWaMsgs;
  const deptName = Object.fromEntries(
    DEPTS.map((d) => [d, copy('contact', d, locale)]),
  ) as Record<Dept, string>;
  redirect(bookingWhatsappUrl(input, bookingWaDict(f, deptName)));
}
