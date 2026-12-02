/**
 * ATC popup: View cart → /cart, Checkout → /checkout; no Continue Shopping.
 *   node scripts/check-atc-popup-buttons.js
 */
const assert = require('assert');
const { chromium } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const URL = `https://myprintsy-3.myshopify.com/products/creep-it-real-personalized-accent-mug-gift-for-halloween-hwth1l30?preview_theme_id=${THEME}`;

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => customElements.get('cart-notification'), null, { timeout: 30000 });

  const info = await page.evaluate(() => {
    const links = [...document.querySelectorAll('.cart-notification__links a, .cart-notification__links button')].map(
      (el) => ({
        tag: el.tagName.toLowerCase(),
        id: el.id || '',
        text: (el.textContent || '').replace(/\s+/g, ' ').trim(),
        href: el.getAttribute('href') || '',
      })
    );
    return {
      links,
      body: (document.querySelector('.cart-notification__links')?.innerText || '').replace(/\s+/g, ' ').trim(),
    };
  });

  await browser.close();
  console.log(info);

  assert.ok(info.links.length >= 2, `expected 2 buttons, got ${info.links.length}: ${JSON.stringify(info.links)}`);
  assert.ok(!/Continue Shopping/i.test(info.body), `still has Continue Shopping: ${info.body}`);
  assert.ok(!/View Cart & Checkout/i.test(info.body), `old combined button still present: ${info.body}`);

  const view = info.links.find((l) => /view cart/i.test(l.text));
  const checkout = info.links.find((l) => /^checkout$/i.test(l.text));
  assert.ok(view, `missing View cart: ${JSON.stringify(info.links)}`);
  assert.ok(checkout, `missing Checkout: ${JSON.stringify(info.links)}`);
  assert.ok(view.href.includes('/cart'), `View cart href: ${view.href}`);
  assert.ok(checkout.href.includes('/checkout'), `Checkout href: ${checkout.href}`);

  console.log('OK — View cart→/cart, Checkout→/checkout; Continue Shopping gone');
})().catch((e) => {
  console.error('FAIL:', e.message);
  process.exit(1);
});
