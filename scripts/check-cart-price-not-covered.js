/**
 * Desktop cart: line price must sit left of the checkout card, not under it.
 * A 1440 — price right edge is left of the summary, gap >= 8px
 * B 1100 — same (the width that used to shove the 50rem title under the card)
 *
 *   node scripts/check-cart-price-not-covered.js
 */
const assert = require('assert');
const { chromium } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const URL = `https://www.myprintsy.com/cart?preview_theme_id=${THEME}`;

async function measure(page) {
  return page.evaluate(() => {
    document.querySelectorAll('.cart-page-macorner, .cart-page-macorner__sidebar').forEach((el) => {
      el.classList.remove('is-empty');
    });
    const warnings = document.querySelector('.cart__warnings');
    if (warnings) warnings.style.display = 'none';

    const items = document.querySelector('.cart__items .js-contents') || document.querySelector('.cart__items');
    if (!items) return { missing: 'items' };

    items.innerHTML = `
      <table class="cart-items">
        <tbody>
          <tr class="cart-item">
            <td class="cart-item__media">
              <div class="cart-item__image-container">
                <div class="cart-item__image" style="width:100%;aspect-ratio:1;background:#eee"></div>
              </div>
            </td>
            <td class="cart-item__details">
              <a class="cart-item__name h4" href="/cart">Men's Funny Underwear - Personalized Sweatpants - Christmas Pajama Pants For Men With A Very Long Title</a>
              <div class="product-option">Size: XS</div>
            </td>
            <td class="cart-item__quantity">
              <div class="cart-item__quantity-wrapper">qty</div>
            </td>
            <td class="cart-item__totals right small-hide">
              <div class="cart-item__price-wrapper">
                <span class="price">$28.56</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>`;

    const price = document.querySelector('.cart-item__totals.small-hide');
    const summary = document.querySelector('.cart-macorner-summary');
    if (!price || !summary) return { missing: !price ? 'price' : 'summary' };

    const p = price.getBoundingClientRect();
    const s = summary.getBoundingClientRect();
    const main = document.querySelector('.cart-page-macorner__main')?.getBoundingClientRect();
    return {
      priceRight: Math.round(p.right),
      priceLeft: Math.round(p.left),
      priceText: price.textContent.replace(/\s+/g, ' ').trim(),
      summaryLeft: Math.round(s.left),
      summaryRight: Math.round(s.right),
      mainRight: main ? Math.round(main.right) : null,
      gap: Math.round(s.left - p.right),
      priceVisible: p.width > 0 && p.height > 0,
      view: window.innerWidth,
    };
  });
}

async function check(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
  });
  await page.route('**/ip-blocker-embed*', (route) => route.abort());
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('.cart-macorner-summary', { timeout: 30000 });
  const data = await measure(page);
  await page.close();
  return data;
}

(async () => {
  const browser = await chromium.launch({ headless: true, ignoreDefaultArgs: ['--enable-automation'] });
  for (const width of [1440, 1100]) {
    const data = await check(browser, width);
    assert.ok(!data.missing, `${width} missing ${data.missing}`);
    assert.ok(data.priceVisible, `${width} price has no box`);
    assert.ok(/28\.56/.test(data.priceText), `${width} price text ${data.priceText}`);
    assert.ok(data.gap >= 8, `${width} giá bị checkout che: gap ${data.gap}px (priceRight ${data.priceRight}, summaryLeft ${data.summaryLeft})`);
    assert.ok(
      data.mainRight == null || data.priceRight <= data.mainRight + 1,
      `${width} priceRight ${data.priceRight} vượt main ${data.mainRight}`
    );
    console.log(width, data);
  }
  await browser.close();
  console.log('OK — giá nằm trái khung checkout');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
