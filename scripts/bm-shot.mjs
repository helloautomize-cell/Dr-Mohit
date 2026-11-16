// Viewport-fit and interaction check. Point BASE at an isolated dev server.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE || 'http://localhost:3000';
const OUT = 'shots/bm';
mkdirSync(OUT, { recursive: true });

const errors = [];
const browser = await chromium.launch();

async function shoot(width, height, locale) {
  const name = `panel-fit-${width}x${height}-${locale}`;
  const desktop = width > 900;
  const page = await browser.newPage({
    viewport: { width, height },
    reducedMotion: 'reduce',
  });
  await page.addInitScript(() => {
    localStorage.setItem('gh_consent_v1', JSON.stringify({ analytics: false, decided: true }));
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`[${name}] ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`[${name}] PAGEERROR ${e.message}`));
  await page.goto(`${BASE}/${locale === 'pa' ? 'pa/' : ''}`, {
    waitUntil: 'networkidle', timeout: 60000,
  });
  await page.evaluate(() => document.fonts.ready);
  const sec = page.locator('#finderSec');
  const target = desktop ? sec.locator('.bm') : sec;
  // Re-align after the sticky header changes to its scrolled height.
  for (let i = 0; i < 2; i++) {
    await target.evaluate((panel) => {
      const header = document.querySelector('header').getBoundingClientRect();
      window.scrollTo(0, scrollY + panel.getBoundingClientRect().top - header.bottom - 12);
    });
    await page.waitForTimeout(350);
  }

  const measure = () => sec.evaluate((section) => {
    const rect = section.querySelector('.bm').getBoundingClientRect();
    const note = section.querySelector('.bm-note').getBoundingClientRect();
    const header = document.querySelector('header').getBoundingClientRect();
    const targets = [...section.querySelectorAll('.hot')].map((el) => el.getBoundingClientRect());
    return {
      height: Math.round(rect.height),
      top: rect.top,
      bottom: rect.bottom,
      headerBottom: header.bottom,
      noteBottom: note.bottom,
      viewport: innerHeight,
      overflow: document.documentElement.scrollWidth - innerWidth,
      targetsIntact: targets.every((t) => t.width >= 44 && t.height >= 44),
      conditionFont: parseFloat(getComputedStyle(section.querySelector('.conds a')).fontSize),
      avatar: section.querySelector('.doc .av').getBoundingClientRect().width,
      legendCount: section.querySelectorAll('.legend').length,
      selectedColours: [...section.querySelectorAll('.spot[data-on] .core, .spot[data-on] .glow')]
        .map((point) => getComputedStyle(point).fill),
    };
  });
  const check = async () => {
    const m = await measure();
    assert.equal(m.overflow, 0, `${name}: horizontal overflow`);
    assert.ok(m.targetsIntact, `${name}: tap target smaller than 44px`);
    assert.equal(m.legendCount, 0, `${name}: legend still present`);
    assert.ok(m.selectedColours.every((colour) => colour === 'rgb(255, 90, 95)'), `${name}: selection is not red`);
    if (desktop) {
      assert.ok(m.top >= m.headerBottom - 1, `${name}: panel behind sticky header`);
      assert.ok(m.bottom <= m.viewport + 1, `${name}: panel exceeds viewport: ${JSON.stringify(m)}`);
      assert.ok(m.noteBottom <= m.viewport, `${name}: doctor note outside viewport`);
      assert.ok(m.conditionFont >= 16, `${name}: body text is too small`);
      assert.equal(m.avatar, 72, `${name}: doctor avatar was shrunk`);
    }
    return m;
  };

  await check();
  await page.screenshot({ path: `${OUT}/${name}.png` });
  const pills = sec.locator('.reg');
  for (let i = 0; i < await pills.count(); i++) {
    const pill = pills.nth(i);
    const area = await pill.textContent();
    await pill.click();
    await page.waitForFunction(
      (name) => document.querySelector('#finderSec .card .area').textContent === name,
      area,
    );
    assert.equal(await pill.getAttribute('aria-pressed'), 'true');
    await check();
  }

  if (width === 1280 && locale === 'en') {
    // Head and Eyes are the closest points. Both must remain clickable even
    // when their full-sized targets overlap on a laptop-sized figure.
    for (const [index, area] of [[0, 'Mind'], [1, 'Eyes'], [14, 'Ankle & foot']]) {
      const rect = await sec.locator('.hot').nth(index).boundingBox();
      await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
      await page.waitForFunction(
        (name) => document.querySelector('#finderSec .card .area').textContent === name,
        area,
      );
    }
    const head = sec.locator('.hot').first();
    await head.focus();
    await page.keyboard.press('Enter');
    assert.equal(await sec.locator('.card .area').textContent(), 'Mind');
    await page.keyboard.press('Space');
    assert.equal(await sec.locator('.card .area').textContent(), 'Mind');
    await sec.locator('.seg button').nth(1).click();
    const neck = await sec.locator('.hot').nth(1).boundingBox();
    await page.mouse.click(neck.x + neck.width / 2, neck.y + neck.height / 2);
    assert.equal(await sec.locator('.card .area').textContent(), 'Back & spine');
    await check();
  }

  console.log(`${name}: PASS (${(await measure()).height}px panel)`);
  await page.close();
}

try {
  for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 768], [1280, 720], [1024, 768], [390, 844]]) {
    for (const locale of ['en', 'pa']) await shoot(width, height, locale);
  }
  assert.deepEqual(errors, [], 'Console errors');
  console.log('\nNO CONSOLE ERRORS, NO OVERFLOW');
} finally {
  await browser.close();
}
