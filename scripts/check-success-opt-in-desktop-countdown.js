/**
 * GUI: Success opt-in desktop has live H:M:S countdown like mobile.
 *
 *   node scripts/check-success-opt-in-desktop-countdown.js
 */
const assert = require('assert');
const { chromium } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const URL = `https://www.myprintsy.com/?preview_theme_id=${THEME}`;

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ignoreDefaultArgs: ['--enable-automation'],
  });
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  await page.route('**/ip-blocker-embed*', (route) => route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => customElements.get('success-opt-in-popup'), null, {
    timeout: 30000,
  });

  const first = await page.evaluate(async () => {
    const SuccessOptIn = window.SuccessOptInPopup || customElements.get('success-opt-in-popup');
    SuccessOptIn.open({ variant: '1', promoCode: 'MERRY25' });
    const el = [...document.querySelectorAll('success-opt-in-popup')].find(
      (n) => (n.dataset.variant || '1') === '1' && n.dataset.deviceTarget === 'desktop'
    );
    if (!el) return { err: 'no soi1 desktop' };
    const hurry = el.querySelector('.success-opt-in-popup__hurry');
    const h = el.querySelector('[data-cd-h]');
    const m = el.querySelector('[data-cd-m]');
    const s = el.querySelector('[data-cd-s]');
    return {
      open: el.querySelector('.success-opt-in-popup')?.classList.contains('is-open'),
      hurry: hurry?.textContent.trim(),
      h: h?.textContent.trim(),
      m: m?.textContent.trim(),
      s: s?.textContent.trim(),
      minutesAttr: el.dataset.countdownMinutes,
    };
  });

  await page.waitForTimeout(1200);

  const second = await page.evaluate(() => {
    const el = [...document.querySelectorAll('success-opt-in-popup')].find(
      (n) => (n.dataset.variant || '1') === '1' && n.dataset.deviceTarget === 'desktop'
    );
    return {
      h: el?.querySelector('[data-cd-h]')?.textContent.trim(),
      m: el?.querySelector('[data-cd-m]')?.textContent.trim(),
      s: el?.querySelector('[data-cd-s]')?.textContent.trim(),
    };
  });
  await browser.close();

  assert.ok(!first.err, first.err);
  assert.ok(first.open, 'SOI1 desktop not open');
  assert.ok(/hurry/i.test(first.hurry || ''), `hurry: ${first.hurry}`);
  assert.ok(/^\d{2}$/.test(first.h || ''), `h=${first.h}`);
  assert.ok(/^\d{2}$/.test(first.m || ''), `m=${first.m}`);
  assert.ok(/^\d{2}$/.test(first.s || ''), `s=${first.s}`);
  const t1 = Number(first.h) * 3600 + Number(first.m) * 60 + Number(first.s);
  const t2 = Number(second.h) * 3600 + Number(second.m) * 60 + Number(second.s);
  assert.ok(t1 > 0 && t1 <= 5 * 60, `countdown start ${first.h}:${first.m}:${first.s}`);
  assert.ok(t2 < t1, `countdown not ticking ${t1} -> ${t2}`);
  assert.ok(t1 - t2 <= 3, `countdown jumped too much ${t1}->${t2}`);

  console.log('OK — SOI desktop countdown', {
    start: `${first.h}:${first.m}:${first.s}`,
    after1s: `${second.h}:${second.m}:${second.s}`,
    minutesAttr: first.minutesAttr,
  });
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
