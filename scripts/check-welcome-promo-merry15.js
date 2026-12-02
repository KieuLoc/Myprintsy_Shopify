/**
 * Welcome step1: no promo code UI. Step2 MERRY15. Cart: filled MERRY25 / empty XMAS25.
 *   node scripts/check-welcome-promo-merry15.js
 */
const assert = require('assert');
const { chromium } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const URL = `https://myprintsy-3.myshopify.com/?preview_theme_id=${THEME}`;

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(
    () => customElements.get('cart-reminder-popup') && customElements.get('welcome-step2-popup'),
    null,
    { timeout: 30000 }
  );

  const data = await page.evaluate(() => {
    const welcome = [...document.querySelectorAll('cart-reminder-popup')].find(
      (c) => c.dataset.storageKey === 'welcome-popup' && c.matchesDeviceTarget()
    );
    const step2 = [...document.querySelectorAll('welcome-step2-popup')].find((c) =>
      c.matchesDeviceTarget ? c.matchesDeviceTarget() : c.dataset.deviceTarget === 'desktop'
    );
    const reminder = [...document.querySelectorAll('cart-reminder-popup')].find(
      (c) => c.dataset.storageKey !== 'welcome-popup' && c.matchesDeviceTarget()
    );

    welcome?.modal?.classList.add('is-open');
    const step1Code = welcome?.querySelector('.welcome-popup__code')?.textContent?.trim() || '';
    const step1Box = Boolean(welcome?.querySelector('.welcome-popup__code-box'));

    step2?.modal?.classList.add('is-open');
    const step2Code =
      step2?.querySelector('[data-welcome-step2-code]')?.textContent?.trim() ||
      step2?.querySelector('.welcome-step2__code')?.textContent?.trim() ||
      '';
    const step2Dataset = (step2?.dataset.promoCode || '').trim();

    return {
      step1Code,
      step1Box,
      step2Code,
      step2Dataset,
      cartFilled: (reminder?.dataset.promoCodeFilled || '').trim(),
      cartEmpty: (reminder?.dataset.promoCodeEmpty || '').trim(),
    };
  });

  await browser.close();
  console.log(data);

  assert.strictEqual(data.step1Code, '', `step1 must hide code, got: ${data.step1Code}`);
  assert.ok(!data.step1Box, 'step1 code-box still in DOM');
  assert.strictEqual(data.step2Code, 'MERRY15', `step2 code: ${data.step2Code}`);
  assert.strictEqual(data.step2Dataset, 'MERRY15', `step2 dataset: ${data.step2Dataset}`);
  assert.strictEqual(data.cartFilled, 'MERRY25', `cart filled must be MERRY25, got ${data.cartFilled}`);
  assert.strictEqual(data.cartEmpty, 'XMAS25', `cart empty must be XMAS25, got ${data.cartEmpty}`);
  console.log('OK — Welcome step1 no code; step2 MERRY15; cart filled MERRY25 / empty XMAS25');
})().catch((e) => {
  console.error('FAIL:', e.message);
  process.exit(1);
});
