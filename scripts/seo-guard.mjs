// Build guard: fails a production build when search engines would be shut
// out. Checks the built robots.txt (no "Disallow: /" for * or Googlebot) and
// that no core page ships a noindex robots meta. Runs after `next build`.
// Only enforced where SITE_INDEXABLE is "true" (production); previews are
// meant to be noindex.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP = join(resolve(ROOT, process.env.NEXT_DIST_DIR ?? '.next'), 'server', 'app');

if (process.env.SITE_INDEXABLE !== 'true') {
  console.log('seo-guard: SITE_INDEXABLE is not "true", skipped (preview build).');
  process.exit(0);
}

const errors = [];

// robots.txt: parse groups, find the ones that apply to * and Googlebot.
const robotsFile = join(APP, 'robots.txt.body');
if (!existsSync(robotsFile)) errors.push('robots.txt was not built');
else {
  const groups = [];
  let cur = null;
  for (const raw of readFileSync(robotsFile, 'utf8').split('\n')) {
    const line = raw.replace(/#.*/, '').trim();
    const m = /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(line);
    if (!m) continue;
    const [, key, val] = m;
    if (key.toLowerCase() === 'user-agent') {
      if (!cur || cur.rules.length) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(val.toLowerCase());
    } else if (cur && /^(dis)?allow$/i.test(key)) cur.rules.push([key.toLowerCase(), val]);
  }
  for (const agent of ['*', 'googlebot']) {
    const g = groups.find((x) => x.agents.includes(agent)) ?? (agent === 'googlebot' ? groups.find((x) => x.agents.includes('*')) : undefined);
    if (!g) continue;
    if (g.rules.some(([k, v]) => k === 'disallow' && v === '/')) errors.push(`robots.txt disallows "/" for ${agent}`);
  }
}

// Core pages must not carry a noindex robots meta.
const CORE = [
  'en', 'en/orthopaedics', 'en/orthopaedics/robotic-knee-replacement', 'en/orthopaedics/knee-and-hip-replacement',
  'en/orthopaedics/fractures-and-trauma', 'en/orthopaedics/arthroscopy-and-sports-injuries', 'en/orthopaedics/back-pain-clinic',
  'en/eye-care', 'en/eye-care/cataract', 'en/eye-care/lasik-surgery', 'en/mental-health', 'en/doctors',
  'en/doctors/dr-mohit-gupta', 'en/doctors/dr-parul-gupta', 'en/doctors/dr-amit-gupta', 'en/about', 'en/contact',
];
for (const page of CORE) {
  const file = join(APP, `${page}.html`);
  if (!existsSync(file)) {
    errors.push(`core page not prerendered: /${page}`);
    continue;
  }
  const html = readFileSync(file, 'utf8');
  if (/<meta name="robots" content="[^"]*noindex/i.test(html)) errors.push(`noindex on core page /${page}`);
}

if (errors.length) {
  console.error('seo-guard FAILED:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(`seo-guard: robots.txt and ${CORE.length} core pages are indexable.`);
