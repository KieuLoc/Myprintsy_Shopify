/**
 * After cart change, syncCartLinePrices must NOT overwrite Liquid <s> (compare_at rule).
 * Title count helper must update Shopping Cart (N).
 *   node scripts/check-cart-strikethrough-sync.js
 */
const assert = require('assert');
const { chromium } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const URL = `https://myprintsy-3.myshopify.com/cart?preview_theme_id=${THEME}`;

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => customElements.get('cart-items'), null, { timeout: 30000 });

  const result = await page.evaluate(() => {
    const CartItems = customElements.get('cart-items');
    const host = document.querySelector('cart-items') || document.body;

    let title = host.querySelector('[data-cart-title-count]');
    if (!title) {
      const h1 = document.createElement('h1');
      h1.innerHTML = 'Shopping Cart (<span data-cart-title-count>2</span>)';
      host.prepend(h1);
      title = h1.querySelector('[data-cart-title-count]');
    }
    title.textContent = '2';

    const row = document.createElement('tr');
    row.id = 'CartItem-1';
    row.innerHTML =
      '<td><s data-hulkapps-line-price>$149.99</s>' +
      '<span data-hulkapps-line-price>$119.99</span></td>';
    host.appendChild(row);

    CartItems.syncCartLinePrices([
      { final_line_price: 11999, original_line_price: 11999 },
    ]);
    CartItems.syncCartTitleCount(1);

    const struck = row.querySelector('s[data-hulkapps-line-price]')?.textContent?.trim();
    const pay = row.querySelector('span[data-hulkapps-line-price]')?.textContent?.trim();
    const count = title.textContent.trim();

    row.remove();
    return { struck, pay, count };
  });

  assert.ok(result.struck.includes('149.99'), `strikethrough stomped: ${result.struck}`);
  assert.ok(result.pay.includes('119.99'), `pay price: ${result.pay}`);
  assert.strictEqual(result.count, '1', `title count: ${result.count}`);

  console.log(`OK — <s> kept ${result.struck}, pay ${result.pay}, title→${result.count}`);
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
