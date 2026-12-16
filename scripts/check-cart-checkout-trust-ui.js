/**
 * Cart sidebar below checkout: Macorner-style payment row + 3 trust lines (no Buyer Protection).
 *
 *   node scripts/check-cart-checkout-trust-ui.js
 */
const { chromium } = require('playwright');
const assert = require('assert');

const THEME = process.env.THEME || '186878558524';
const URL = `https://myprintsy-3.myshopify.com/cart?preview_theme_id=${THEME}`;

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });

  await page.waitForSelector('#main-cart-footer .cart-macorner-payments', { timeout: 30000 });

  const data = await page.evaluate(() => {
    const footer = document.querySelector('#main-cart-footer');
    const trust = footer?.querySelector('.cart-macorner-trust');
    const trustRect = trust?.getBoundingClientRect();
    const firstItem = trust?.querySelector('.cart-macorner-trust__item');
    const itemRect = firstItem?.getBoundingClientRect();
    const cs = trust ? getComputedStyle(trust) : null;
    return {
      paymentTitle: footer?.querySelector('.cart-macorner-payments__title')?.textContent?.trim() || null,
      paymentIcons: footer?.querySelectorAll('.cart-macorner-payments__item').length || 0,
      trustLines: footer?.querySelectorAll('.cart-macorner-trust__item').length || 0,
      hasProtection: !!footer?.querySelector('.cart-macorner-protection'),
      hasMcafee: !!footer?.querySelector('.cart-macorner-payments__icon--mcafee'),
      texts: Array.from(footer?.querySelectorAll('.cart-macorner-trust__item span:last-child') || []).map(
        (el) => el.textContent?.trim() || ''
      ),
      trustPadLeft: cs ? parseFloat(cs.paddingLeft) : 0,
      trustItemLeft: itemRect ? itemRect.left : 0,
      trustBlockLeft: trustRect ? trustRect.left : 0,
    };
  });

  assert.strictEqual(data.hasProtection, false, 'Buyer Protection box phải biến mất');
  assert.strictEqual(data.paymentTitle, null, 'Không có heading Payment Methods');
  assert.strictEqual(data.paymentIcons, 6, `Macorner row = 5 payments + McAfee, got ${data.paymentIcons}`);
  assert.ok(data.hasMcafee, 'thiếu McAfee SECURE badge');
  assert.strictEqual(data.trustLines, 3, `cần đúng 3 trust lines, got ${data.trustLines}`);
  assert.ok(data.texts[0]?.includes('Supports multiple payment'), `line 1: ${data.texts[0]}`);
  assert.ok(data.texts[1]?.includes('Safe and Secure'), `line 2: ${data.texts[1]}`);
  assert.ok(data.texts[2]?.includes('Full refund'), `line 3: ${data.texts[2]}`);
  assert.ok(!data.texts.some((t) => /shipping and taxes calculated/i.test(t)), 'không có dòng shipping/taxes');
  assert.ok(data.trustPadLeft >= 14, `trust padding-left ${data.trustPadLeft}px (cần ≥14)`);
  assert.ok(data.trustItemLeft >= 14, `trust item left ${data.trustItemLeft}px (cần ≥14)`);

  await browser.close();
  console.log('OK', data);
})().catch((err) => {
  console.error('FAIL:', err.message);
  process.exit(1);
});