/**
 * Cart title bar không được đè banner expire.
 *   node scripts/check-cart-title-overlap.js
 */
const { chromium } = require('playwright');
const assert = require('assert');

const THEME = process.env.THEME || '186878558524';
const VARIANT = process.env.VARIANT || '53147235156284';
const CART = `https://www.myprintsy.com/cart?preview_theme_id=${THEME}`;

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await (
    await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  ).newPage();

  await page.goto(CART, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.evaluate(async (variantId) => {
    await fetch('/cart/clear.js', { method: 'POST', credentials: 'same-origin' });
    await fetch('/cart/add.js', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ id: Number(variantId), quantity: 1 }),
    });
  }, VARIANT);
  await page.goto(CART, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('[data-cart-expiry-banner], .cart-page-macorner', { timeout: 30000 });
  await page.waitForTimeout(2000);

  const m = await page.evaluate(() => {
    const bar = document.querySelector('body > [data-cart-title-bar]');
    const banner = document.querySelector('[data-cart-expiry-banner]');
    if (!bar || !banner) {
      return {
        ok: false,
        reason: !bar ? 'no-bar-on-body' : 'no-banner',
        barCount: document.querySelectorAll('[data-cart-title-bar]').length,
      };
    }
    const br = bar.getBoundingClientRect();
    const bn = banner.getBoundingClientRect();
    const gap = bn.top - br.bottom;
    return {
      ok: gap >= -1,
      gap: Math.round(gap * 10) / 10,
      barH: Math.round(br.height * 10) / 10,
      barBottom: Math.round(br.bottom * 10) / 10,
      bannerTop: Math.round(bn.top * 10) / 10,
      cssVar: getComputedStyle(document.documentElement).getPropertyValue('--cart-title-bar-height').trim(),
      mainPad: getComputedStyle(document.querySelector('.cart-page-macorner__main')).paddingTop,
    };
  });

  console.log(m);
  assert.ok(m.ok, `banner bị title bar đè (gap=${m.gap}px, reason=${m.reason || 'overlap'})`);
  assert.ok(m.gap >= 8, `cần gap ≥8px dưới title bar, got ${m.gap}px`);

  await browser.close();
  console.log('PASS check-cart-title-overlap');
})().catch((e) => {
  console.error('FAIL:', e.message);
  process.exit(1);
});
