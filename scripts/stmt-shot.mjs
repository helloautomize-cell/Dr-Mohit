// Statement section check: eyebrow reveal, word scrub, founder signature.
// Point BASE at a running dev server.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE || 'http://localhost:3000';
const OUT = 'shots/stmt';
mkdirSync(OUT, { recursive: true });

const errors = [];
const browser = await chromium.launch();

async function shoot(width, height, locale, motion = 'no-preference') {
  const name = `stmt-${width}x${height}-${locale}`;
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: motion });
  await page.addInitScript(() => {
    localStorage.setItem('gh_consent_v1', JSON.stringify({ analytics: false, decided: true }));
  });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${name}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${name}] PAGEERROR ${e.message}`));
  await page.goto(`${BASE}/${locale === 'pa' ? 'pa/' : ''}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);

  // 1. Scroll the section top to ~55% viewport: eyebrow reveal done, words half-lit.
  const stmt = page.locator('.v2-stmt');
  await stmt.evaluate((el) => {
    window.scrollTo(0, scrollY + el.getBoundingClientRect().top - innerHeight * 0.55);
  });
  await page.waitForTimeout(1200);
  const entry = await stmt.locator('.v2-stmt-col').screenshot({ path: `${OUT}/${name}-reveal.png` });

  // 2. Scroll well past the statement end (bottom ~20% viewport): all words lit, signature in.
  const p = page.locator('.v2-stmt-p');
  await p.evaluate((el) => {
    window.scrollTo(0, scrollY + el.getBoundingClientRect().bottom - innerHeight * 0.2);
  });
  await page.waitForTimeout(2200);
  // Assertions run before any locator.screenshot, which would auto-scroll the
  // element into view and re-scrub the word tween.
  const state = await page.evaluate(() => {
    const eb = document.querySelector('.v2-stmt-eb').getBoundingClientRect();
    const p = document.querySelector('.v2-stmt-p').getBoundingClientRect();
    const col = document.querySelector('.v2-stmt-col').getBoundingClientRect();
    const av = document.querySelector('.v2-sig-av').getBoundingClientRect();
    const circle = document.querySelector('.v2-sig-av circle');
    const ph = document.querySelector('.v2-sig-ph');
    const words = [...document.querySelectorAll('.v2-sw')];
    return {
      ebAbove: eb.bottom <= p.top + 2,
      ebAligned: Math.abs(eb.left - p.left) < 2,
      colOffset: col.left - document.querySelector('.v2-stmt-row').getBoundingClientRect().left,
      ringDrawn: parseFloat(getComputedStyle(circle).strokeDashoffset) < 0.05,
      phOpen: parseFloat(getComputedStyle(ph).clipPath.match(/circle\(([\d.]+)%/)?.[1] ?? '0') > 45,
      lastWordLit: parseFloat(getComputedStyle(words[words.length - 1]).opacity) > 0.95,
      words: words.length,
      xOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  console.log(name, JSON.stringify(state));
  assert.equal(state.ebAbove, true, 'eyebrow sits above the statement');
  assert.equal(state.ebAligned, true, 'eyebrow left-aligned with statement');
  assert.equal(state.lastWordLit, true, 'last words lit at bottom 45%');
  assert.equal(state.xOverflow, 0, 'no horizontal overflow');
  if (motion === 'no-preference') {
    assert.equal(state.ringDrawn, true, 'ring drawn');
    assert.equal(state.phOpen, true, 'photo open');
  }
  if (width > 1100) assert.ok(state.colOffset > 200, 'desktop keeps the 220px offset');
  if (width <= 1100) assert.ok(state.colOffset < 60, 'narrow: column collapses to gutter');
  await page.screenshot({ path: `${OUT}/${name}-lit.png` });
  // 3. Scroll back above the section: eyebrow and signature must reverse out.
  await page.evaluate(() => {
    const el = document.querySelector('.v2-stmt');
    window.scrollTo(0, scrollY + el.getBoundingClientRect().top - innerHeight * 1.2);
  });
  await page.waitForTimeout(1400);
  const rev = await page.evaluate(() => {
    const ln = getComputedStyle(document.querySelector('.v2-eb-ln'));
    const ph = getComputedStyle(document.querySelector('.v2-sig-ph'));
    return { lnScale: ln.transform, phClip: ph.clipPath };
  });
  console.log(name, 'reversed:', JSON.stringify(rev));
  await page.close();
}

await shoot(1440, 900, 'en');
await shoot(1440, 900, 'pa');
await shoot(390, 844, 'en');
await shoot(1440, 900, 'en', 'reduce');
await browser.close();

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('STATEMENT CHECKS PASSED');
