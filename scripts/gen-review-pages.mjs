// Builds resources/content/review-pages.json from content-review/*.md.
//
// content-review/ holds the text of every page written for the doctor's
// review (one file per page, English and Punjabi). The site renders from the
// generated JSON, so an approved file dropped back into content-review/
// repopulates the page on the next build. Runs at prebuild.
//
// File format (see content-review/README.md):
//   ---            front matter: id, slug, kind, icon, image, reviewer, approved, form
//   === EN ===     then the English page, === PA === then the Punjabi page
//   Meta title: / Meta description: / Label:   lines before the H1
//   # H1, then the lede paragraph(s)
//   ## Heading {kind}   section; kinds: cards, steps, urgent, faq, form, note, list
//   ### Sub             card / step / FAQ question / sub-heading
//   paragraphs, "- " lists, "1. " lists, | tables |, **bold**, [text](/link/)
//   [CONFIRM: ...] and [TODO: ...] markers stay in the text; the site shows
//   them as review chips only on preview builds.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'content-review';
const OUT = 'resources/content/review-pages.json';

function parseFront(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error('missing front matter');
  const fm = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 0) continue;
    fm[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { fm, body: src.slice(m[0].length) };
}

function blocks(lines) {
  const out = [];
  let k = 0;
  const isList = (l) => /^- /.test(l);
  const isOl = (l) => /^\d+\. /.test(l);
  while (k < lines.length) {
    const l = lines[k];
    if (!l.trim()) { k++; continue; }
    if (l.startsWith('|')) {
      const rows = [];
      while (k < lines.length && lines[k].startsWith('|')) {
        rows.push(lines[k].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
        k++;
      }
      out.push({ t: 'table', head: rows[0], rows: rows.slice(2) });
      continue;
    }
    if (isList(l)) {
      const items = [];
      while (k < lines.length && isList(lines[k])) items.push(lines[k++].slice(2).trim());
      out.push({ t: 'ul', items });
      continue;
    }
    if (isOl(l)) {
      const items = [];
      while (k < lines.length && isOl(lines[k])) items.push(lines[k++].replace(/^\d+\. /, '').trim());
      out.push({ t: 'ol', items });
      continue;
    }
    const para = [];
    while (k < lines.length && lines[k].trim() && !lines[k].startsWith('|') && !isList(lines[k]) && !isOl(lines[k])) {
      para.push(lines[k++].trim());
    }
    out.push({ t: 'p', x: para.join(' ') });
  }
  return out;
}

function parseLang(text, file, lang) {
  const lines = text.split('\n');
  const page = { metaTitle: '', metaDescription: '', label: '', h1: '', lede: [], sections: [] };
  let i = 0;
  for (; i < lines.length && !lines[i].startsWith('# '); i++) {
    const l = lines[i];
    const m = l.match(/^(Meta title|Meta description|Label):\s*(.*)$/);
    if (m) page[{ 'Meta title': 'metaTitle', 'Meta description': 'metaDescription', Label: 'label' }[m[1]]] = m[2].trim();
  }
  if (i >= lines.length) throw new Error(`${file} [${lang}]: no H1`);
  page.h1 = lines[i].slice(2).trim();
  i++;
  const ledeLines = [];
  for (; i < lines.length && !lines[i].startsWith('## '); i++) ledeLines.push(lines[i]);
  page.lede = blocks(ledeLines);
  // sections
  let cur = null;
  const flush = () => {
    if (!cur) return;
    const sec = { h: cur.h, kind: cur.kind, blocks: [], items: [], form: {} };
    if (cur.kind === 'form' || cur.kind === 'tool') {
      for (const l of cur.lines) {
        const m = l.match(/^- ([a-zA-Z0-9_.]+):\s*(.*)$/);
        if (m) sec.form[m[1]] = m[2].trim();
        else if (l.trim()) sec.blocks.push(...blocks([l]));
      }
    } else {
      // split by ### into items (cards, steps, faq) or sub-headings
      const parts = [];
      let head = { h: null, lines: [] };
      for (const l of cur.lines) {
        if (l.startsWith('### ')) {
          parts.push(head);
          head = { h: l.slice(4).trim(), lines: [] };
        } else head.lines.push(l);
      }
      parts.push(head);
      const [intro, ...subs] = parts;
      sec.blocks = blocks(intro.lines);
      if (['cards', 'steps', 'faq', 'testimonials'].includes(cur.kind)) {
        sec.items = subs.map((s) => ({ h: s.h, blocks: blocks(s.lines) }));
      } else {
        for (const s of subs) {
          sec.blocks.push({ t: 'h3', x: s.h }, ...blocks(s.lines));
        }
      }
    }
    page.sections.push(sec);
  };
  for (; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith('## ')) {
      flush();
      const m = l.slice(3).match(/^(.*?)\s*(?:\{([a-z]+)\})?\s*$/);
      cur = { h: m[1].trim(), kind: m[2] || 'text', lines: [] };
    } else if (cur) cur.lines.push(l);
  }
  flush();
  return page;
}

const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.md') && f !== 'README.md') : [];
const out = {};
for (const f of files.sort()) {
  const { fm, body } = parseFront(readFileSync(join(DIR, f), 'utf8'));
  if (!fm.id) throw new Error(`${f}: front matter needs id`);
  const en = body.split(/^=== EN ===$/m)[1]?.split(/^=== PA ===$/m)[0];
  const pa = body.split(/^=== PA ===$/m)[1];
  if (!en || !pa) throw new Error(`${f}: needs === EN === and === PA === parts`);
  out[fm.id] = { ...fm, file: f, en: parseLang(en, f, 'en'), pa: parseLang(pa, f, 'pa') };
  // the two languages must have the same section structure
  const sig = (p) => p.sections.map((s) => `${s.kind}:${s.items.length}`).join(',');
  if (sig(out[fm.id].en) !== sig(out[fm.id].pa)) {
    throw new Error(`${f}: EN and PA sections differ\n  en ${sig(out[fm.id].en)}\n  pa ${sig(out[fm.id].pa)}`);
  }
}
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`gen-review-pages: ${Object.keys(out).length} pages -> ${OUT}`);
