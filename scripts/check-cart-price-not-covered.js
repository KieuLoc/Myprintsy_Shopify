/**
 * Desktop cart checkout card aligns with expiry banner; line price stays left of card.
 * A 1440 / 1100 — |summaryTop - bannerTop| <= 8px, gap ngang >= 8px
 * B 390 — footer margin-top stays 0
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
    const main = document.querySelector('.cart-page-macorner__main');
    if (main && !main.querySelector('.cart-expiry-banner')) {
      const banner = document.createElement('div');
      banner.className = 'cart-expiry-banner';
      banner.textContent = 'Your cart will expire in 09:58 minutes! Check out now before your items sell out.';
      const form = main.querySelector('form');
      if (form) main.insertBefore(banner, form);
    }

    const items = document.querySelector('.cart__items .js-contents') || document.querySelector('.cart__items');
    if (!items) return { missing: 'items' };

    items.innerHTML = `
      <table class="cart-items">
        <tbody>
          <tr class="cart-item">
            <td class="cart-item__media">
              <div class="cart-item__image-container">
                <div class="cart-item__image" style="width:160px;height:180px;background:#eee"></div>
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
    const banner = document.querySelector('.cart-expiry-banner');
    if (!price || !summary) return { missing: !price ? 'price' : 'summary' };
    if (!banner) return { missing: 'banner' };

    const text = price.querySelector('.price') || price;
    const p = text.getBoundingClientRect();
    const s = summary.getBoundingClientRect();
    const b = banner.getBoundingClientRect();
    return {
      priceText: price.textContent.replace(/\s+/g, ' ').trim(),
      gap: Math.round(s.left - p.right),
      overlapX: Math.round(Math.min(p.right, s.right) - Math.max(p.left, s.left)),
      priceVisible: p.width > 0 && p.height > 0,
      bannerTop: Math.round(b.top),
      summaryTop: Math.round(s.top),
      alignDelta: Math.round(s.top - b.top),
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
    console.log(width, data);
    assert.ok(!data.missing, `${width} missing ${data.missing}`);
    assert.ok(data.priceVisible, `${width} price has no box`);
    assert.ok(/28\.56/.test(data.priceText), `${width} price text ${data.priceText}`);
    assert.ok(data.gap >= 8, `${width} gap ngang ${data.gap}px`);
    assert.ok(data.overlapX < 0, `${width} giá chui vào bảng, overlapX ${data.overlapX}`);
    assert.ok(
      Math.abs(data.alignDelta) <= 8,
      `${width} bảng không ngang banner: delta ${data.alignDelta}px (summaryTop ${data.summaryTop}, bannerTop ${data.bannerTop})`
    );
  }

  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await mobilePage.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const mobileMargin = await mobilePage.evaluate(() => {
    document.querySelectorAll('.cart-page-macorner').forEach((el) => el.classList.remove('is-empty'));
    const el = document.querySelector(
      '#MainContent > .cart__footer-wrapper, #MainContent > .shopify-section.cart__footer-wrapper'
    );
    return el ? getComputedStyle(el).marginTop : 'missing';
  });
  await mobilePage.close();
  assert.strictEqual(mobileMargin, '0px', `mobile margin-top ${mobileMargin}`);
  console.log('mobile margin', mobileMargin);

  await browser.close();
  console.log('OK — bảng ngang banner, giá nằm trái');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
