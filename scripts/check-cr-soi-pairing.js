/**
 * Cart reminder N → Success opt-in N only (CR1/CR2 share Klaviyo form IDs).
 *   node scripts/check-cr-soi-pairing.js
 */
const assert = require('assert');
const { chromium } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const URL = `https://myprintsy-3.myshopify.com/?preview_theme_id=${THEME}`;

async function run(page, which) {
  return page.evaluate(async (which) => {
    const mobile = (el) => el.dataset.deviceTarget === 'mobile';
    const crs = [...document.querySelectorAll('cart-reminder-popup')].filter(
      (c) => c.dataset.storageKey !== 'welcome-popup' && mobile(c)
    );
    const soi = [...document.querySelectorAll('success-opt-in-popup')].filter(mobile);
    soi.forEach((s) => s.close());
    crs.forEach((c) => c.modal.classList.remove('is-open'));

    const target = crs.find((c) => c.modal.classList.contains('cart-reminder-popup--v2') === (which === 2));
    if (which) target.modal.classList.add('is-open');
    const formId = (crs[0].dataset.klaviyoFormId || '').trim();

    window.dispatchEvent(new CustomEvent('klaviyoForms', { detail: { type: 'submit', formId } }));
    await new Promise((r) => setTimeout(r, 2500));

    return {
      formId,
      sameForm: crs.every((c) => (c.dataset.klaviyoFormId || '').trim() === formId),
      open: soi.filter((s) => s.modal.classList.contains('is-open')).map((s) => s.dataset.variant || '1'),
    };
  }, which);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(
    () => customElements.get('cart-reminder-popup') && customElements.get('success-opt-in-popup'),
    null,
    { timeout: 30000 }
  );

  const cr2 = await run(page, 2);
  const cr1 = await run(page, 1);
  const none = await run(page, 0);
  await browser.close();
  console.log({ cr2, cr1, none });

  assert.ok(cr2.sameForm, `CR1/CR2 mobile form IDs differ — test premise broken (${cr2.formId})`);
  assert.deepStrictEqual(cr2.open, ['2'], `CR2 submit opened SOI variants: [${cr2.open}]`);
  assert.deepStrictEqual(cr1.open, ['1'], `CR1 submit opened SOI variants: [${cr1.open}]`);
  assert.deepStrictEqual(none.open, [], `no CR open but SOI opened: [${none.open}]`);
  console.log('OK — CR2→SOI2 only, CR1→SOI1 only, closed CR→none');
})().catch((e) => {
  console.error('FAIL:', e.message);
  process.exit(1);
});
