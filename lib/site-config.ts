// Verified hospital facts. Nothing here
// may be edited to marketing language; unconfirmed items stay in TODO_CONFIRM.

/** The one WhatsApp number every website form sends to (country code, no +).
    Change it here and every form, button and link follows. */
export const WHATSAPP_NUMBER = '919878752241';

export const SITE = {
  name: 'Gupta Hospital',
  city: 'Bathinda',
  tagline: 'Bone, eye and mental health care for Bathinda.',
  founded: 1980,
  address: 'Power House Road, Bathinda, Punjab 151001',
  phoneMain: '+91 98787 52241',
  phoneMainHref: 'tel:+919878752241',
  phoneEye: '+91 99886 32241',
  phoneEyeHref: 'tel:+919988632241',
  // Both extra numbers are OPD lines (confirmed with hospital).
  phoneAlt1: '+91 99887 52241',
  phoneAlt1Href: 'tel:+919988752241',
  phoneAlt2: '+91 84271 22241',
  phoneAlt2Href: 'tel:+918427122241',
  whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`,
  email: 'guptahospitalbathinda@gmail.com',
  hfrId: 'IN0310002794',
  pmjaySince: 2019,
  award: 'Tribune Health Care Award 2025',
  awardDate: '2025-08-24',
  emergency: { police: '112', telemanas: '14416' },
  social: {
    youtube: 'https://www.youtube.com/channel/UCscbyJ6Em7uBoFuRS8dBn_w',
    instagram: 'https://www.instagram.com/guptahospitalbathinda/',
    facebook: 'https://www.facebook.com/GuptaHospitalBathinda',
  },
  // Dr. Mohit Gupta's own profiles (supplied by the hospital, Nov 2026).
  socialMohit: {
    facebook: 'https://www.facebook.com/doctormohitgupta/',
    facebookRobotic: 'https://www.facebook.com/people/Dr-Mohit-Gupta-Ortho-Robotic-Centre/61557345412018/',
    instagram: 'https://www.instagram.com/drmohitguptaortho/',
    linkedin: 'https://www.linkedin.com/in/mohit-gupta-ortho-surgeon',
  },
  legalLastUpdated: 'November 2025',
  // Hours — confirmed via Google Business Profile: open 24 hours, all days.
  hours: { en: 'Open 24 hours', pa: '24 ਘੰਟੇ ਖੁੱਲ੍ਹ' },
  // Service-area towns (facts: patients travel from surrounding districts).
  serviceTowns: ['Bathinda', 'Mansa', 'Muktsar', 'Faridkot', 'Barnala', 'Rampura Phul'],
  mapsUrl:
    'https://maps.google.com/?q=Gupta+Hospital+Power+House+Road+Bathinda+Punjab+151001',
  // Google Business Profile listing (confirmed; feeds schema sameAs).
  googleBusiness: 'https://maps.app.goo.gl/soMPeQvZgJAGNquK7',
  // Pin coordinates resolved from the GBP link above (maps.app.goo.gl →
  // google.com/maps/place/Gupta+Hospital/@30.2074949,74.9501122). Feeds schema geo.
  geo: { latitude: 30.2074949, longitude: 74.9501122 },
  emergencyLine: 'Medical emergency? Call 108 or 112',
} as const;

/** Hero counters. TODO: the hospital will supply these totals. While a value
    is null the counter shows a dash. Numbers only, e.g. 250000. */
export const HOSPITAL_STATS: { opd: number | null; ipd: number | null } = {
  opd: 100000, // 1 lakh+ OPD patients (hospital, 26 Nov 2026)
  ipd: 15000, // 15,000+ IPD patients (hospital, 26 Nov 2026)
};

// Indexing is on only where the SITE_INDEXABLE env var is "true" (set on
// Vercel production since launch, 25 Dec 2026). Previews stay noindexed.
export const SITE_INDEXABLE = process.env.SITE_INDEXABLE === 'true';

// Every unresolved confirmation from facts-and-compliance. Anything rendered
// from this list must show a [CONFIRM] chip and must be resolved before launch.
export const TODO_CONFIRM = [
  'Dr. Parul Gupta degree list (MBBS, MS unconfirmed)',
  'Dr. Amit Gupta MD Psychiatry credential',
  'Dr. Mohit Gupta experience phrasing (year count vs "over a decade")',
] as const;
