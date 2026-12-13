/**
 * Find a Sofa Cover PDP and check BMSM banner on DEV.
 *   node scripts/diag-sofa-bmsm.js
 */
const { chromium } = require('playwright');
const assert = require('assert');

const THEME = process.env.THEME || '186878558524';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  const coll = `https://www.myprintsy.com/collections/quilted-sofa-cover?preview_theme_id=${THEME}`;
  await page.goto(coll, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(3500);

  const links = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href*="/products/"]'))
      .map((a) => a.href.split('?')[0])
      .filter((u, i, arr) => arr.indexOf(u) === i)
      .slice(0, 12)
  );
  assert.ok(links.length, 'no sofa cover products in collection');

  let picked = null;
  for (const u of links) {
    const res = await page.goto(`${u}.js`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    const text = await res.text();
    let j;
    try {
      j = JSON.parse(text);
    } catch (_) {
      continue;
    }
    const type = String(j.type || '').trim();
    console.log({ handle: j.handle, type });
    if (/sofa cover/i.test(type)) {
      picked = { url: u, handle: j.handle, type, title: j.title };
      break;
    }
  }

  assert.ok(picked, 'no product with type Sofa Cover found');

  await page.goto(`${picked.url}?preview_theme_id=${THEME}`, {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
  await page.waitForTimeout(4000);

  const ui = await page.evaluate(() => {
    const box = document.querySelector('.bmsm');
    return {
      hasBmsm: !!box,
      title: box?.querySelector('.bmsm__title')?.textContent?.trim() || null,
      rows: Array.from(box?.querySelectorAll('.bmsm__qty, .bmsm__off') || []).map((el) =>
        el.textContent.trim()
      ),
    };
  });

  console.log('PICKED', picked);
  console.log('UI', ui);
  console.log(
    'TEST_URL',
    `${picked.url}?preview_theme_id=${THEME}`
  );

  assert.ok(ui.hasBmsm, 'BMSM banner missing on Sofa Cover PDP');
  assert.ok(/Buy More/i.test(ui.title || ''), `bad title ${ui.title}`);
  await page.screenshot({ path: 'scripts/_diag-sofa-bmsm.png' });
  await browser.close();
  console.log('PASS sofa BMSM');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
