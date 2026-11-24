// Field lists for the WhatsApp forms. Labels live in each page's review file
// (content-review/*.md, "Form" section); option values for the insurer list
// come from lib/insurance.ts.
import type { WaField } from '@/components/forms/WaForm';
import { GOVT_SCHEMES, INSURERS } from '@/lib/insurance';

export const FORMS: Record<string, WaField[]> = {
  tpa: [
    { key: 'name', type: 'text', required: true, autoComplete: 'name' },
    { key: 'phone', type: 'tel', required: true, autoComplete: 'tel' },
    { key: 'insurer', type: 'select', required: true, options: [...GOVT_SCHEMES, ...INSURERS, 'Other / not sure'] },
    { key: 'stage', type: 'select' },
    { key: 'requirement', type: 'textarea', required: true },
  ],
  careers: [
    { key: 'name', type: 'text', required: true, autoComplete: 'name' },
    { key: 'phone', type: 'tel', required: true, autoComplete: 'tel' },
    { key: 'email', type: 'email', autoComplete: 'email' },
    { key: 'position', type: 'text', required: true },
    { key: 'experience', type: 'text', required: true },
    { key: 'qualification', type: 'text' },
    { key: 'message', type: 'textarea' },
  ],
  feedback: [
    { key: 'name', type: 'text', autoComplete: 'name' },
    { key: 'phone', type: 'tel', autoComplete: 'tel' },
    { key: 'visit', type: 'date' },
    { key: 'department', type: 'select' },
    { key: 'overall', type: 'rating', required: true },
    { key: 'staff', type: 'rating', required: true },
    { key: 'clean', type: 'rating', required: true },
    { key: 'wait', type: 'rating', required: true },
    { key: 'suggestions', type: 'textarea' },
  ],
  international: [
    { key: 'name', type: 'text', required: true, autoComplete: 'name' },
    { key: 'country', type: 'text', required: true, autoComplete: 'country-name' },
    { key: 'phone', type: 'tel', required: true, autoComplete: 'tel' },
    { key: 'email', type: 'email', autoComplete: 'email' },
    { key: 'department', type: 'select', required: true },
    { key: 'travel', type: 'month' },
    { key: 'condition', type: 'textarea', required: true },
  ],
};
