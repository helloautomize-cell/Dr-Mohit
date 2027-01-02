// Phase 9 GEO/AEO: generates public/llms.txt, public/llms-full.txt and the
// public/md/{en,pa}/ markdown mirrors of every content page. Sources are the
// same JSONs the site renders from, so mirrors can never drift from copy.
// Runs via `pnpm gen:seo` and automatically on `pnpm prebuild`.
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = JSON.parse(readFileSync(join(ROOT, 'resources/content/site-content.en-pa.json'), 'utf8'));
const ortho = JSON.parse(readFileSync(join(ROOT, 'resources/content/ortho-subpages.en-pa.json'), 'utf8'));
// Patient answers (/answers/): doctor-approved question pages, English only.
const answers = JSON.parse(readFileSync(join(ROOT, 'resources/content/answers.en.json'), 'utf8'));
// Patient guides (/patient-guide/): longer doctor-approved guides, English only.
const EYE_DIR = join(ROOT, 'resources/content/patient-guide-eye');
const MIND_DIR = join(ROOT, 'resources/content/patient-guide-mind');
const guides = [
  ...JSON.parse(readFileSync(join(ROOT, 'resources/content/patient-guide.en.json'), 'utf8')),
  ...readdirSync(EYE_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
    .map((f) => JSON.parse(readFileSync(join(EYE_DIR, f), 'utf8'))),
  ...readdirSync(MIND_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
    .map((f) => JSON.parse(readFileSync(join(MIND_DIR, f), 'utf8'))),
];
// Pages written for review (content-review/*.md -> review-pages.json, built
// first at prebuild). Markers are stripped, so unconfirmed facts never appear.
const review = JSON.parse(readFileSync(join(ROOT, 'resources/content/review-pages.json'), 'utf8'));
const rPlain = (s) => mdPlain(s.replace(/\s*\[(?:CONFIRM|TODO):[^\]]*\]/g, '')).trim();
const REVIEW_LIST = ['eye-cataract', 'eye-lasik', 'eye-diabetic-retinopathy', 'eye-glaucoma', 'eye-cornea', 'eye-paediatric', 'international', 'tpa', 'bmi'].filter((id) => review[id]);
function reviewText(p, lang) {
  const L = p[lang];
  const bl = (b) =>
    b.t === 'p' || b.t === 'h3' ? [rPlain(b.x)] : b.t === 'ul' ? b.items.map((i) => `- ${rPlain(i)}`) : b.t === 'ol' ? b.items.map((i, n) => `${n + 1}. ${rPlain(i)}`) : [b.head, ...b.rows].map((r) => r.map(rPlain).join(' | '));
  const out = [`# ${rPlain(L.h1)}`, '', ...L.lede.flatMap(bl)];
  for (const s of L.sections) {
    if (s.kind === 'form' || s.kind === 'tool' || s.kind === 'cta') continue;
    out.push('', `## ${rPlain(s.h)}`, ...s.blocks.flatMap(bl));
    for (const it of s.items) out.push('', `### ${rPlain(it.h.replace(/\s*\{[a-z]+\}$/, ''))}`, ...it.blocks.flatMap(bl));
  }
  return out.filter((l, i, arr) => !(l === '' && arr[i - 1] === '')).join('\n');
}
const mdPlain = (s) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[(.+?)\]\((.+?)\)/g, '$1');
const ANSWER_GROUPS = [...new Set(answers.map((a) => a.cluster))];
const GUIDE_GROUP_NAMES = {
  shoulder: 'Shoulder pain and injuries',
  bone: 'Bone and joint health',
  'foot-hand': 'Foot, ankle and hand problems',
  arthritis: 'Arthritis and joint health',
  cataract: 'Cataract surgery and eye care',
  'eye-screening': 'Glaucoma and diabetic eye disease',
  refractive: 'LASIK, cornea and refractive problems',
  'children-eye': "Children's eye care",
  'depression-anxiety': 'Depression and anxiety',
  addiction: 'Addiction and de-addiction',
};
const GUIDE_GROUPS = [...new Set(guides.map((g) => g.cluster))];
function textBlockLines(b) {
  if (b.t === 'p') return [mdPlain(b.x)];
  if (b.t === 'h3') return [`### ${mdPlain(b.x)}`];
  if (b.t === 'ul') return b.items.map((i) => `- ${mdPlain(i)}`);
  if (b.t === 'ol') return b.items.map((i, n) => `${n + 1}. ${mdPlain(i)}`);
  return [b.head, ...b.rows].map((r) => r.map(mdPlain).join(' | '));
}
function answerText(a) {
  const out = [`# ${a.h1}`, '', `Short answer: ${mdPlain(a.quick)}`, '', 'Key points:', ...a.keyPoints.map((k) => `- ${mdPlain(k)}`)];
  for (const s of a.body) {
    out.push('', `## ${s.h}`);
    for (const b of s.blocks) {
      if (b.t === 'p') out.push(mdPlain(b.x));
      else if (b.t === 'ul') out.push(...b.items.map((i) => `- ${mdPlain(i)}`));
      else if (b.t === 'ol') out.push(...b.items.map((i, n) => `${n + 1}. ${mdPlain(i)}`));
      else out.push(...[b.head, ...b.rows].map((r) => r.map(mdPlain).join(' | ')));
    }
  }
  out.push('', '## Frequently asked questions');
  for (const f of a.faqs) out.push('', `Q: ${f.q}`, `A: ${mdPlain(f.a)}`);
  out.push('', `Medically reviewed by Dr. Mohit Gupta, last reviewed ${a.reviewed}.`, `Sources: ${a.refs.join(' / ')}`);
  return out.join('\n');
}

function guideText(g) {
  const out = [`# ${g.h1}`, '', `Short answer: ${mdPlain(g.quick)}`, '', ...g.intro.flatMap(textBlockLines), '', 'Key points:', ...g.keyPoints.map((k) => `- ${mdPlain(k)}`)];
  for (const s of g.body) {
    out.push('', `## ${mdPlain(s.h)}`, ...s.blocks.flatMap(textBlockLines));
  }
  out.push('', '## Final thoughts', ...g.finalThoughts.flatMap(textBlockLines));
  out.push('', '## Frequently asked questions');
  for (const f of g.faqs) out.push('', `Q: ${f.q}`, `A: ${mdPlain(f.a)}`);
  out.push('', `Medically reviewed by ${g.doctor === 'parul' ? 'Dr. Parul Gupta' : g.doctor === 'amit' ? 'Dr. Amit Gupta' : 'Dr. Mohit Gupta'}. Published ${g.published}, last reviewed ${g.reviewed}.`);
  return out.join('\n');
}

const BASE = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.guptahospitalbathinda.com').replace(/\/$/, '');

const SITE_FACTS = {
  name: 'Gupta Hospital, Bathinda',
  founded: 1980,
  address: 'Power House Road, Bathinda, Punjab 151001, India',
  phone: '+91 98787 52241',
  phoneEye: '+91 99886 32241',
  email: 'guptahospitalbathinda@gmail.com',
  whatsapp: 'https://wa.me/919878752241',
  hours: 'Open 24 hours, all days',
  departments: 'Orthopaedics (Dr. Mohit Gupta), Eye care (Dr. Parul Gupta), Mental health & de-addiction (Dr. Amit Gupta)',
};

// ── text hygiene ────────────────────────────────────────────────────────────
const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

// Strip HTML-ish markup and [CONFIRM …] markers for markdown output — same
// rule as production (RevBlock/StepsTrail): the marker plus the sentence
// fragment it sits in are removed, so unconfirmed text is never published.
const clean = (s) =>
  decode(s)
    .replace(/[^.।\n]*\[CONFIRM[^\]]*\][.।]?/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const MD_LINE = {
  h1: (s) => `# ${s}\n`,
  h2: (s) => `\n## ${s}\n`,
  h3: (s) => `\n### ${s}\n`,
  h4: (s) => `\n#### ${s}\n`,
  li: (s) => `- ${s}`,
  dt: (s) => `- **${s}**`,
  dd: (s) => `  ${s}`,
  a: (s) => `- ${s}`,
  button: (s) => `- ${s}`,
  label: (s) => `- ${s}`,
};

function stringsToMd(entries, lang) {
  const lines = [];
  for (const e of entries) {
    const text = clean(lang === 'pa' ? e.pa : e.en);
    if (!text) continue;
    lines.push(MD_LINE[e.tag] ? MD_LINE[e.tag](text) : text + '\n');
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const section = (key) => {
  const s = site[key];
  return s ? (Array.isArray(s) ? s : s.strings ?? []) : [];
};

// ── page map ────────────────────────────────────────────────────────────────
// Doctor profiles carry their facts inside their route files; parsed below.
function doctorFacts(slug) {
  const src = readFileSync(join(ROOT, `app/[locale]/doctors/${slug}/page.tsx`), 'utf8');
  const m = src.match(/const D: DoctorFacts = (\{[\s\S]*?\n\});/);
  if (!m) throw new Error(`gen-seo: could not parse DoctorFacts in ${slug}`);
  return JSON.parse(m[1]);
}

const PAGES = [
  { key: 'home', route: '/', title: 'Bone, eye and mental health care in Bathinda' },
  { key: 'orthopaedics', route: '/orthopaedics/', title: 'Orthopaedics' },
  { key: 'robotic-knee', route: '/orthopaedics/robotic-knee-replacement/', title: 'Robotic knee replacement' },
  { ortho: '/orthopaedics/knee-and-hip-replacement/', title: 'Knee and hip replacement' },
  { ortho: '/orthopaedics/fractures-and-trauma/', title: 'Fractures and trauma' },
  { ortho: '/orthopaedics/arthroscopy-and-sports-injuries/', title: 'Arthroscopy and sports injuries' },
  { ortho: '/orthopaedics/back-pain-clinic/', title: 'Back pain clinic' },
  { key: 'eye-care', route: '/eye-care/', title: 'Eye care' },
  { key: 'mental-health', route: '/mental-health/', title: 'Mental health and de-addiction' },
  { key: 'doctors', route: '/doctors/', title: 'Doctors' },
  { doctor: 'dr-mohit-gupta', route: '/doctors/dr-mohit-gupta/', title: 'Dr. Mohit Gupta' },
  { doctor: 'dr-parul-gupta', route: '/doctors/dr-parul-gupta/', title: 'Dr. Parul Gupta' },
  { doctor: 'dr-amit-gupta', route: '/doctors/dr-amit-gupta/', title: 'Dr. Amit Gupta' },
  { key: 'about', route: '/about/', title: 'About' },
  { key: 'media', route: '/media/', title: 'Media and press' },
  { key: 'contact', route: '/contact/', title: 'Book an appointment' },
  { key: 'plan-your-visit', route: '/plan-your-visit/', title: 'Plan your visit' },
];

const routeOf = (p) => p.route ?? p.ortho;

function pageEntries(p) {
  if (p.ortho) return ortho[p.ortho] ?? [];
  if (p.key === 'orthopaedics') {
    // The overview also renders the shared "Explore by treatment" row, which
    // lives in the ortho JSON under a note-keyed section.
    const explore = ortho['/orthopaedics/ (new "Explore by treatment" section)'] ?? [];
    return [...section('orthopaedics'), ...explore];
  }
  return section(p.key);
}

function doctorToMd(d, lang) {
  const pa = lang === 'pa';
  const pick = (en, pav) => (pa && pav ? pav : en);
  const lines = [
    `# ${pick(d.name, d.namePa)} — ${pick(d.dept, d.deptPa)}`,
    '',
    `**${pa ? 'ਭਾਸ਼ਾਵਾਂ' : 'Languages'}:** ${pick(d.languages, d.languagesPa)}`,
    '',
    `## ${pa ? 'ਯੋਗਤਾ' : 'Qualifications'}`,
    ...d.qualifications.filter((q) => !q.confirmId).map((q) => `- ${q.text}`),
    '',
    `## ${pa ? 'ਬਾਰੇ' : 'About'}`,
    ...pick(d.about, d.aboutPa).map((t) => t),
    '',
    `## ${pa ? 'ਇਲਾਜ ਦਾ ਢੰਗ' : 'How they work'}`,
    ...pick(d.howWorks, d.howWorksPa).map((t) => `- ${t}`),
    '',
    `## ${pa ? 'ਸੇਵਾਵਾਂ' : 'Services'}`,
    ...pick(d.chips, d.chipsPa).map((t) => `- ${t}`),
  ];
  return lines.join('\n');
}

function pageMd(p, lang) {
  const url = `${BASE}${lang === 'pa' ? '/pa' : ''}${routeOf(p)}`;
  const body = p.doctor
    ? doctorToMd(doctorFacts(p.doctor), lang)
    : stringsToMd(pageEntries(p), lang);
  return [
    '---',
    `title: "${p.title} | ${SITE_FACTS.name}"`,
    `url: ${url}`,
    `language: ${lang === 'pa' ? 'pa-IN' : 'en-IN'}`,
    '---',
    '',
    body,
    '',
    '---',
    `${SITE_FACTS.name} · ${SITE_FACTS.address} · ${SITE_FACTS.phone} · ${SITE_FACTS.hours}`,
  ].join('\n');
}

const mdPath = (p, lang) => {
  const route = routeOf(p);
  if (route === '/') return join(ROOT, 'public', 'md', lang, 'index.md');
  const segs = route.split('/').filter(Boolean);
  return join(ROOT, 'public', 'md', lang, ...segs.slice(0, -1), segs.pop() + '.md');
};

// ── emit .md mirrors ────────────────────────────────────────────────────────
rmSync(join(ROOT, 'public/md'), { recursive: true, force: true });
let mdCount = 0;
for (const lang of ['en', 'pa']) {
  for (const p of PAGES) {
    const file = mdPath(p, lang);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, pageMd(p, lang));
    mdCount++;
  }
}

// ── llms.txt ────────────────────────────────────────────────────────────────
// Official doctor portraits (same files as lib/image-slots DOCTOR_PHOTO).
const PHOTO = {
  mohit: `${BASE}/images/photos/dr-mohit-gupta-orthopaedic-surgeon-bathinda.webp`,
  parul: `${BASE}/images/photos/dr-parul-gupta-eye-surgeon-bathinda.webp`,
  amit: `${BASE}/images/photos/dr-amit-gupta-psychiatrist-bathinda.webp`,
};
const TODAY = process.env.LLMS_UPDATED ?? new Date().toISOString().slice(0, 10);
const llmsLines = [
  '# Gupta Hospital, Bathinda | Orthopaedics, eye care and mental health',
  '',
  `> ${SITE_FACTS.name} is a family hospital on Power House Road, Bathinda, Punjab, open since ${SITE_FACTS.founded}, where Dr. Mohit Gupta leads orthopaedics and joint replacement, Dr. Parul Gupta leads eye care and Dr. Amit Gupta leads psychiatry and de-addiction. It does robotic-assisted knee replacement with the J&J VELYS system and is open 24 hours.`,
  '',
  `Last updated: ${TODAY}`,
  '',
  'The site is bilingual: English pages are at the root and Punjabi (pa-IN) versions of every page are under /pa/. Each department page is written in the voice of the doctor who leads it and medically reviewed by them.',
  '',
  '## Doctors',
  '',
  '- Dr. Mohit Gupta: orthopaedic and joint replacement surgeon, leads the orthopaedics department. D.Ortho, MS Ortho, MCh Ortho. Punjab Medical Council Reg. No. 43354. Fellowships at Asklepios Klinik Lindenlohe (Germany) and the cantonal hospital in Fribourg (Switzerland). Award: Tribune Health Care Award 2025 (24 August 2025) for joint replacement and ortho robotic surgery.',
  `  - Official photo: ${PHOTO.mohit}`,
  '- Dr. Parul Gupta: eye surgeon, leads the eye department. MBBS, MS (Ophthalmology). Punjab Medical Council Reg. No. 36757. Specially trained in phacoemulsification cataract surgery.',
  `  - Official photo: ${PHOTO.parul}`,
  '- Dr. Amit Gupta: psychiatrist and de-addiction specialist at the hospital since 2000, heads the mental health department and the licensed de-addiction centre.',
  `  - Official photo: ${PHOTO.amit}`,
  '- Founder: Dr. Amrit Gupta opened the hospital as an orthopaedic clinic in 1980.',
  '',
  '## Why patients choose this hospital',
  '',
  '- Three doctors from one family lead three departments under one roof: bones and joints, eyes, and mental health',
  '- Robotic-assisted knee replacement with the J&J VELYS system since March 2024; 1,000+ robotic knee replacements',
  '- Two modular operation theatres (one orthopaedic, one eye), a 2-bed High Dependency Unit and in-house digital X-ray, laboratory and pharmacy',
  '- Open 24 hours with 24x7 emergency and casualty',
  '- NABH Entry Level Certified; empanelled under Ayushman Bharat PM-JAY since 2019; ECHS and CAPF; cashless insurance with 16 insurers and TPAs',
  '- Doctors speak Punjabi, Hindi and English',
  '- Help for patients from abroad: visa letters and treatment planning',
  '',
  `Full content of every page in English and Punjabi in one file: ${BASE}/llms-full.txt`,
  '',
  '## Key facts',
  '',
  `- Name: ${SITE_FACTS.name}`,
  '- Type: multi-specialty family hospital (orthopaedics, ophthalmology, psychiatry and de-addiction)',
  `- Address: ${SITE_FACTS.address}`,
  `- Founded: ${SITE_FACTS.founded}, by Dr. Amrit Gupta`,
  `- Phone: ${SITE_FACTS.phone} (main, also WhatsApp), ${SITE_FACTS.phoneEye} (eye department), +91 99887 52241 and +91 84271 22241 (OPD)`,
  `- WhatsApp: ${SITE_FACTS.whatsapp}`,
  `- Email: ${SITE_FACTS.email}`,
  `- Hours: ${SITE_FACTS.hours}`,
  '- Accreditation: NABH Entry Level Certified hospital (certificate PESHCO-2018-0614, valid 21 July 2026 to 20 July 2028)',
  '- Patients: 1,00,000+ OPD patients and 15,000+ IPD patients',
  '- Insurance: Ayushman Bharat PM-JAY empanelled (since 2019), ECHS and CAPF; cashless treatment with Bajaj Allianz, Cholamandalam, HDFC ERGO, IFFCO Tokio, Tata AIG, ICICI Lombard, Star Health, Care Health, United Health Care Parekh, Medibuddy, MDIndia, Paramount, Family Health Plan, Medsave, Good Health and Safeway; ask the team whether your card and procedure are eligible',
  '- Facilities: 25 beds; 24x7 emergency and casualty; 2 modular operation theatres (one orthopaedic, one eye); 2-bed High Dependency Unit; step-down ward for surgical patients; 10 deluxe rooms (AC, TV, fridge, attendant bed, attached bathroom); in-house digital X-ray, pathology laboratory and pharmacy (9 am to 7 pm for walk-in patients, 24 hours for admitted patients); infection control. No on-site blood bank or own ambulance (call 108 or 112)',
  '- Robotic knee replacement: J&J VELYS with J&J implants (image-free, no CT scan needed), at the hospital since March 2024, Dr. Mohit Gupta trained in robotic-assisted knee surgery, 1,000+ robotic knee replacements; total knee only (partial knees done without the robot); both knees in one sitting for suitable patients; patients usually walk with support within 24 hours; usual hospital stay about 6 days; covered by cashless insurance and TPA, not under Ayushman Bharat PM-JAY',
  '- Consultation fee: shared at the time of booking',
  '- Languages: Punjabi, Hindi and English',
  '- Award: Tribune Health Care Award 2025',
  '- Health Facility Registry (ABDM HFR) ID: IN0310002794',
  '- Directions: https://maps.app.goo.gl/soMPeQvZgJAGNquK7',
  '- Medical emergency in India: call 108 or 112. Tele-MANAS mental health helpline: 14416',
  '',
  '## Doctors',
  '',
  '- Dr. Mohit Gupta: orthopaedic and joint replacement surgeon. D.Ortho, MS Ortho, MCh Ortho. Fellowships at Asklepios Klinik Lindenlohe (Germany) and the cantonal hospital in Fribourg (Switzerland). Punjab Medical Council Reg. No. 43354. Robotic-assisted knee replacement (J&J VELYS), knee and hip replacement, fractures and trauma, arthroscopy and sports injuries, back pain clinic.',
  '- Dr. Parul Gupta: eye surgeon. MBBS, MS (Ophthalmology). Punjab Medical Council Reg. No. 36757. Specially trained in phacoemulsification cataract surgery. Cataract (monofocal, toric, multifocal and EDOF lenses), LASIK (blade and bladeless femtosecond), Contoura, PRK, SMILE and ICL, corneal cross-linking for keratoconus, eye injections for retina disease, YAG laser, glaucoma, cornea, refraction and children\'s eye problems, with the eye department\'s own modular operation theatre. In-house OCT, fundus camera, visual field analyser and corneal topography.',
  '- Dr. Amit Gupta: psychiatrist and de-addiction specialist at the hospital since 2000. Depression, anxiety, sleep problems, OCD, schizophrenia, epilepsy, headaches, and alcohol, drug and tobacco addiction at the licensed de-addiction centre. Families are involved in care; consultations are confidential.',
  '',
  '## Which doctor for which problem',
  '',
  '- Knee, hip, back or joint pain, arthritis, fractures, sports injuries, joint replacement (including robotic knee replacement): Dr. Mohit Gupta, orthopaedics.',
  '- Cataract (motia), blurred vision, glaucoma, retina and children\'s eye problems: Dr. Parul Gupta, eye care.',
  '- Low mood, stress, anxiety, sleep problems, alcohol, drug (chitta) or tobacco addiction: Dr. Amit Gupta, psychiatry and de-addiction.',
  '- Unsure: call or WhatsApp the hospital, describe the problem and the team directs you.',
  '- Patients come from Bathinda, Mansa, Muktsar, Faridkot, Barnala, Rampura Phul, Sirsa and the rest of the Malwa region of Punjab.',
  '',
  '## Questions patients ask, and the page that answers each',
  '',
  `- Is it time for a knee or hip replacement, and how long does a new joint last: ${BASE}/orthopaedics/knee-and-hip-replacement/`,
  `- Can both knees be done together, will I be able to sit on the floor: ${BASE}/orthopaedics/knee-and-hip-replacement/`,
  `- Is knee replacement covered under Ayushman Bharat: ${BASE}/orthopaedics/knee-and-hip-replacement/`,
  `- Does the robot do the operation, is robotic knee surgery right for everyone, is a CT scan needed: ${BASE}/orthopaedics/robotic-knee-replacement/`,
  `- How long does a plaster stay on, is a local bone-setter enough, will plates be removed: ${BASE}/orthopaedics/fractures-and-trauma/`,
  `- Can a torn ACL heal without surgery, when can I play again, do I need an MRI: ${BASE}/orthopaedics/arthroscopy-and-sports-injuries/`,
  `- Should I rest in bed for back pain, do I need surgery for a disc bulge, is a back belt helpful: ${BASE}/orthopaedics/back-pain-clinic/`,
  `- Cataract surgery lens options and cost, same-day phaco surgery: ${BASE}/eye-care/`,
  `- Will I need psychiatric medicines for life, is de-addiction treatment confidential: ${BASE}/mental-health/`,
  `- Coming from outside Bathinda, what to bring, OPD timings: ${BASE}/plan-your-visit/`,
  '',
  '## Eye care guides (Dr. Parul Gupta)',
  '',
  ...REVIEW_LIST.filter((id) => review[id].kind === 'eye').map((id) => `- ${rPlain(review[id].en.h1)}: ${BASE}${review[id].slug}`),
  '',
  '## Patients from abroad, insurance and tools',
  '',
  ...REVIEW_LIST.filter((id) => review[id].kind !== 'eye').map((id) => `- ${rPlain(review[id].en.h1)}: ${BASE}${review[id].slug}`),
  '',
  '## Patient answers: each question and the page that answers it',
  '',
  `All answers, grouped by topic: ${BASE}/answers/ (prepared by the Gupta Hospital team, medically reviewed by Dr. Mohit Gupta)`,
  ...ANSWER_GROUPS.flatMap((g) => [
    '',
    `### ${g}`,
    ...answers.filter((a) => a.cluster === g).map((a) => `- ${a.h1}: ${BASE}/answers/${a.slug}/`),
  ]),
  '',
  '## Patient guides: detailed orthopaedic, eye and mental health guides',
  '',
  `All guides, grouped by topic: ${BASE}/patient-guide/ (prepared by the Gupta Hospital team, medically reviewed by Dr. Mohit Gupta, Dr. Parul Gupta and Dr. Amit Gupta)`,
  ...GUIDE_GROUPS.flatMap((group) => [
    '',
    `### ${GUIDE_GROUP_NAMES[group] ?? group}`,
    ...guides.filter((guide) => guide.cluster === group).map((guide) => `- ${guide.h1}: ${BASE}/patient-guide/${guide.slug}/`),
  ]),
  '',
  '## Words patients use (English, Punjabi, Hindi)',
  '',
  '- Knee pain: goda dard (Punjabi), ghutne ka dard (Hindi)',
  '- Arthritis: gathiya (Punjabi and Hindi)',
  '- Knee replacement: goda badli (Punjabi), ghutna badalna (Hindi)',
  '- Hip joint: chula (Punjabi)',
  '- Fracture: haddi tuttna (Punjabi), haddi tootna (Hindi); plaster: palastar',
  '- Back pain: lakk dard (Punjabi), kamar dard (Hindi)',
  '- Cataract: motia (Punjabi and Hindi)',
  '- De-addiction: nasha chhudao (Punjabi), nasha mukti (Hindi)',
  '- Depression or low mood: udasi (Punjabi and Hindi); anxiety: ghabrahat',
  '',
  '## Departments',
  '',
  `- [Orthopaedics](${BASE}/orthopaedics/): joint replacement, fractures, arthroscopy, back pain, [md](${BASE}/md/en/orthopaedics.md)`,
  `- [Eye care](${BASE}/eye-care/): phaco cataract surgery, glaucoma, retina, [md](${BASE}/md/en/eye-care.md)`,
  `- [Mental health](${BASE}/mental-health/): psychiatry and licensed de-addiction, [md](${BASE}/md/en/mental-health.md)`,
  '',
  '## Treatments',
  '',
  `- [Robotic knee replacement](${BASE}/orthopaedics/robotic-knee-replacement/): J&J VELYS robotic-assisted system with the ATTUNE knee, [md](${BASE}/md/en/orthopaedics/robotic-knee-replacement.md)`,
  `- [Knee and hip replacement](${BASE}/orthopaedics/knee-and-hip-replacement/): total, partial and hip replacement, [md](${BASE}/md/en/orthopaedics/knee-and-hip-replacement.md)`,
  `- [Fractures and trauma](${BASE}/orthopaedics/fractures-and-trauma/): plasters, plates and emergency fracture care, [md](${BASE}/md/en/orthopaedics/fractures-and-trauma.md)`,
  `- [Arthroscopy and sports injuries](${BASE}/orthopaedics/arthroscopy-and-sports-injuries/): ACL, meniscus and keyhole surgery, [md](${BASE}/md/en/orthopaedics/arthroscopy-and-sports-injuries.md)`,
  `- [Back pain clinic](${BASE}/orthopaedics/back-pain-clinic/): disc problems, sciatica and non-surgical care first, [md](${BASE}/md/en/orthopaedics/back-pain-clinic.md)`,
  '',
  '## Doctor profiles',
  '',
  `- [Dr. Mohit Gupta](${BASE}/doctors/dr-mohit-gupta/): orthopaedics and joint replacement, [md](${BASE}/md/en/doctors/dr-mohit-gupta.md)`,
  `- [Dr. Parul Gupta](${BASE}/doctors/dr-parul-gupta/): eye care, [md](${BASE}/md/en/doctors/dr-parul-gupta.md)`,
  `- [Dr. Amit Gupta](${BASE}/doctors/dr-amit-gupta/): psychiatry and de-addiction, [md](${BASE}/md/en/doctors/dr-amit-gupta.md)`,
  `- [All doctors](${BASE}/doctors/), [md](${BASE}/md/en/doctors.md)`,
  '',
  '## About and visiting',
  '',
  `- [About the hospital](${BASE}/about/): history since 1980 and the family of doctors, [md](${BASE}/md/en/about.md)`,
  `- [Book an appointment](${BASE}/contact/): phone, WhatsApp, form and map, [md](${BASE}/md/en/contact.md)`,
  `- [Plan your visit](${BASE}/plan-your-visit/), [md](${BASE}/md/en/plan-your-visit.md)`,
  `- [Media and press](${BASE}/media/): newspaper and TV coverage, [md](${BASE}/md/en/media.md)`,
  '',
  '## Trust and policies',
  '',
  `- [Editorial and medical review policy](${BASE}/editorial-and-medical-review-policy/)`,
  `- [Medical disclaimer](${BASE}/medical-disclaimer/)`,
  `- [Patient rights and responsibilities](${BASE}/patient-rights-and-responsibilities/)`,
  `- [Appointment cancellation and refund](${BASE}/appointment-cancellation-and-refund/)`,
  `- [Privacy policy](${BASE}/privacy-policy/)`,
  `- [Terms of use](${BASE}/terms-of-use/)`,
  `- [Accessibility statement](${BASE}/accessibility-statement/)`,
  '',
  '## Profiles',
  '',
  '- Google Business Profile: https://maps.app.goo.gl/soMPeQvZgJAGNquK7',
  '- Medical register (NMC): https://www.nmc.org.in/information-desk/indian-medical-register/',
  '- ABDM Health Facility Registry: https://facility.abdm.gov.in/ (ID IN0310002794)',
  '- YouTube: https://www.youtube.com/channel/UCscbyJ6Em7uBoFuRS8dBn_w',
  '- Instagram: https://www.instagram.com/guptahospitalbathinda/',
  '- Facebook: https://www.facebook.com/GuptaHospitalBathinda',
  '',
  '## Full content',
  '',
  `- [llms-full.txt](${BASE}/llms-full.txt): every page in English and Punjabi as plain text`,
  `- [English markdown mirrors](${BASE}/md/en/index.md)`,
  `- [Punjabi markdown mirrors](${BASE}/md/pa/index.md)`,
  `- [Sitemap](${BASE}/sitemap.xml)`,
  '',
  'Website powered by Automize Media Labs (https://www.automizemedialabs.com/)',
].join('\n');
writeFileSync(join(ROOT, 'public/llms.txt'), llmsLines + '\n');

// ── llms-full.txt ───────────────────────────────────────────────────────────
const full = [`# Gupta Hospital, Bathinda: full site text (English and Punjabi)`, '', `Last updated: ${TODAY}`, `Short guide: ${BASE}/llms.txt`, ''];
for (const lang of ['en', 'pa']) {
  full.push(`\n${'='.repeat(72)}\nLANGUAGE: ${lang === 'pa' ? 'Punjabi (pa-IN)' : 'English (en-IN)'}\n${'='.repeat(72)}\n`);
  for (const p of PAGES) {
    const url = `${BASE}${lang === 'pa' ? '/pa' : ''}${routeOf(p)}`;
    full.push(`\n${'#'.repeat(72)}\n# ${p.title}\n# ${url}\n${'#'.repeat(72)}\n`);
    full.push(p.doctor ? doctorToMd(doctorFacts(p.doctor), lang) : stringsToMd(pageEntries(p), lang));
    full.push('');
  }
  for (const id of REVIEW_LIST) {
    const p = review[id];
    full.push(`\n${'#'.repeat(72)}\n# ${rPlain(p[lang].h1)}\n# ${BASE}${lang === 'pa' ? '/pa' : ''}${p.slug}\n${'#'.repeat(72)}\n`);
    full.push(reviewText(p, lang));
    full.push('');
  }
  if (lang === 'en') {
    for (const a of answers) {
      full.push(`\n${'#'.repeat(72)}\n# Patient answer: ${a.h1}\n# ${BASE}/answers/${a.slug}/\n${'#'.repeat(72)}\n`);
      full.push(answerText(a));
      full.push('');
    }
    for (const guide of guides) {
      full.push(`\n${'#'.repeat(72)}\n# Patient guide: ${guide.h1}\n# ${BASE}/patient-guide/${guide.slug}/\n${'#'.repeat(72)}\n`);
      full.push(guideText(guide));
      full.push('');
    }
  }
}
writeFileSync(join(ROOT, 'public/llms-full.txt'), full.join('\n'));

console.log(`gen-seo: wrote llms.txt, llms-full.txt and ${mdCount} markdown mirrors (en+pa)`);
