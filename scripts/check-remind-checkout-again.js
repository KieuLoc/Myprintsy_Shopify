/**
 * Remind_checkout_again when the customer returns to the storefront.
 * A show on collection — headline, code, order items, best-sellers recs, then reload stays closed
 * H homepage — same popup opens right after return, not only on a later collection visit
 * B dismiss — close persists into a new tab
 * C abandoned checkout — cart still has items, popup stays closed
 * D best-sellers collection 500 — popup still opens, "You might also like" stays hidden
 * E /cart.js fails — popup stays closed
 * F cart page — popup stays closed
 * M mobile — same card opens
 *
 *   node scripts/check-remind-checkout-again.js
 *
 * Shopify blocks real cart writes from Playwright, so /cart.js and collection products.json are mocked.
 */
const assert = require('assert');
const { chromium } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const URL = `https://www.myprintsy.com/collections/best-sellers?preview_theme_id=${THEME}`;
const HOME = `https://www.myprintsy.com/?preview_theme_id=${THEME}`;
const CART = `https://www.myprintsy.com/cart?preview_theme_id=${THEME}`;

function orderPayload() {
  return {
    at: Date.now() - 60 * 1000,
    items: [
      {
        product_id: 111,
        title: 'Ordered Canvas',
        url: '/products/ordered-canvas',
        image: null,
        price: 3995,
        compare: 0,
      },
      {
        product_id: 112,
        title: 'Ordered Mug',
        url: '/products/ordered-mug',
        image: null,
        price: 1995,
        compare: 2500,
      },
    ],
  };
}

async function prepare(page, { cart, recsFail, arm }) {
  await page.route('**/ip-blocker-embed*', (route) => route.abort());
  await page.route('**/cart.js*', async (route) => {
    if (cart === 'abort') return route.abort();
    const count = cart && cart.item_count ? cart.item_count : 0;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ item_count: count, items: count ? [{ id: 1, quantity: 1 }] : [] }),
    });
  });
  await page.route('**/collections/*/products.json*', async (route) => {
    if (recsFail) {
      await route.fulfill({ status: 500, contentType: 'application/json', body: '{}' });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        products: [
          {
            id: 111,
            title: 'Ordered Canvas',
            handle: 'ordered-canvas',
            variants: [{ price: '39.95', available: true }],
          },
          {
            id: 222,
            title: 'Matching Frame',
            handle: 'matching-frame',
            variants: [{ price: '18.00', compare_at_price: '24.00', available: true }],
          },
          {
            id: 223,
            title: 'Gift Box',
            handle: 'gift-box',
            variants: [{ price: '9.00', available: true }],
          },
          {
            id: 224,
            title: 'Best Seller Pillow',
            handle: 'best-seller-pillow',
            variants: [{ price: '24.95', available: true }],
          },
        ],
      }),
    });
  });

  const order = arm === false ? null : orderPayload();
  await page.addInitScript((payload) => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    sessionStorage.setItem('welcome-popup-session-shown', '1');
    sessionStorage.setItem('cart-reminder-popup-session-shown', '1');
    if (sessionStorage.getItem('rca-boot')) return;
    sessionStorage.setItem('rca-boot', '1');
    sessionStorage.removeItem('remind-checkout-again-shown');
    if (localStorage.getItem('rca-test-boot')) return;
    localStorage.setItem('rca-test-boot', '1');
    localStorage.removeItem('remind-checkout-again-dismissed');
    if (payload) localStorage.setItem('remind-checkout-again-armed', JSON.stringify(payload));
    else localStorage.removeItem('remind-checkout-again-armed');
  }, order);
}

async function openPage(browser, viewport, options, url = URL) {
  const context = await browser.newContext({
    viewport,
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
  });
  const page = await context.newPage();
  await prepare(page, options);
  const started = Date.now();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => customElements.get('remind-checkout-again'), null, { timeout: 20000 });
  return { context, page, started };
}

async function readPopup(page) {
  return page.evaluate(() => {
    const root = document.querySelector('remind-checkout-again');
    const modal = document.querySelector('.remind-checkout-again');
    if (!root || !modal) return { missing: true };
    const title = root.querySelector('[data-recommend-title]');
    const dialog = root.querySelector('.cart-reminder-popup__dialog');
    const rect = dialog.getBoundingClientRect();
    const cs = getComputedStyle(modal);
    return {
      missing: false,
      open: modal.classList.contains('is-open'),
      heading: (root.querySelector('.cart-reminder-popup__heading-line')?.textContent || '').trim(),
      offer: (root.querySelector('.cart-reminder-popup__promo-title')?.textContent || '').trim(),
      code: (root.querySelector('[data-remind-code]')?.textContent || '').trim(),
      countdown: (root.querySelector('[data-remind-countdown]')?.textContent || '').trim(),
      orderText: (root.querySelector('[data-order-items]')?.textContent || '').replace(/\s+/g, ' ').trim(),
      recText: (root.querySelector('[data-recommend-items]')?.textContent || '').replace(/\s+/g, ' ').trim(),
      recHidden: !title || title.hidden || getComputedStyle(title).display === 'none',
      alignItems: cs.alignItems,
      justifyContent: cs.justifyContent,
      left: rect.left,
      bottom: rect.bottom,
      width: rect.width,
      viewWidth: window.innerWidth,
      viewHeight: window.innerHeight,
      href: root.querySelector('a.cart-reminder-popup__button')?.getAttribute('href') || '',
      dismissed: localStorage.getItem('remind-checkout-again-dismissed'),
    };
  });
}

function assertCard(name, data) {
  assert.ok(!data.missing, `${name} section missing`);
  assert.ok(data.open, `${name} popup không mở`);
  assert.strictEqual(data.heading, 'Thanks for your order at MyPrintsy!', `${name} heading ${data.heading}`);
  assert.ok(/45% off/i.test(data.offer), `${name} offer ${data.offer}`);
  assert.strictEqual(data.code, 'HYEK45', `${name} code ${data.code}`);
  assert.ok(/\/discount\/HYEK45/.test(data.href), `${name} href ${data.href}`);
  assert.ok(/Ordered Canvas/.test(data.orderText), `${name} order ${data.orderText}`);
  assert.ok(/Ordered Mug/.test(data.orderText), `${name} order ${data.orderText}`);
  assert.ok(!/Ordered Canvas/.test(data.recText), `${name} rec còn món đã mua: ${data.recText}`);
  assert.ok(/Matching Frame/.test(data.recText), `${name} rec ${data.recText}`);
  assert.ok(/Gift Box/.test(data.recText), `${name} rec ${data.recText}`);
  assert.ok(/18\.00/.test(data.recText), `${name} rec price missing 18.00: ${data.recText}`);
  assert.ok(/9\.00/.test(data.recText), `${name} rec price missing 9.00: ${data.recText}`);
  assert.ok(!/\$0\.00/.test(data.recText), `${name} rec price $0.00: ${data.recText}`);
  assert.strictEqual(data.recHidden, false, `${name} also-like hidden`);
  assert.ok(/^\d{2}:\d{2}:\d{2}$/.test(data.countdown), `${name} countdown ${data.countdown}`);
  const parts = data.countdown.split(':').map(Number);
  const total = parts[0] * 3600 + parts[1] * 60 + parts[2];
  assert.ok(total > 23 * 3600 && total <= 24 * 3600, `${name} countdown ${data.countdown} không trong cửa sổ 24h`);
  assert.strictEqual(data.alignItems, 'flex-end', `${name} align ${data.alignItems}`);
  assert.strictEqual(data.justifyContent, 'flex-start', `${name} justify ${data.justifyContent}`);
  assert.ok(data.left < data.viewWidth * 0.35, `${name} left ${data.left}`);
  assert.ok(data.bottom > data.viewHeight * 0.45, `${name} bottom ${data.bottom}`);
  if (data.viewWidth >= 750) {
    assert.ok(data.width >= 400 && data.width <= 440, `${name} width ${data.width}`);
  }
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ignoreDefaultArgs: ['--enable-automation'],
  });
  const desktop = { width: 1440, height: 900 };

  const a = await openPage(browser, desktop, {});
  await a.page.waitForFunction(() => document.querySelector('.remind-checkout-again.is-open'), null, {
    timeout: 15000,
  });
  const openedMs = Date.now() - a.started;
  const shown = await readPopup(a.page);
  assertCard('A', shown);
  assert.ok(openedMs < 15000, `A popup mở ${openedMs}ms`);
  await a.page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
  await a.page.waitForFunction(() => customElements.get('remind-checkout-again'), null, { timeout: 20000 });
  await a.page.waitForTimeout(4000);
  const reloaded = await readPopup(a.page);
  assert.ok(!reloaded.open, `A reload vẫn mở`);
  assert.ok(!reloaded.dismissed, `A reload bị ghi dismissed ${reloaded.dismissed}`);
  console.log('A', { openedMs, countdown: shown.countdown, width: Math.round(shown.width), left: Math.round(shown.left) });
  await a.context.close();

  const h = await openPage(browser, desktop, {}, HOME);
  await h.page.waitForFunction(() => document.querySelector('.remind-checkout-again.is-open'), null, {
    timeout: 15000,
  });
  const homeShown = await readPopup(h.page);
  assertCard('H', homeShown);
  const homeMs = Date.now() - h.started;
  assert.ok(homeMs < 15000, `H popup mở ${homeMs}ms`);
  console.log('H homepage', { homeMs, countdown: homeShown.countdown });
  await h.context.close();

  const b = await openPage(browser, desktop, {});
  await b.page.waitForFunction(() => document.querySelector('.remind-checkout-again.is-open'), null, {
    timeout: 15000,
  });
  await b.page.click('[data-remind-close]');
  await b.page.waitForFunction(() => !document.querySelector('.remind-checkout-again.is-open'), null, {
    timeout: 5000,
  });
  const next = await b.context.newPage();
  await next.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await next.waitForFunction(() => customElements.get('remind-checkout-again'), null, { timeout: 20000 });
  await next.waitForTimeout(4000);
  const dismissed = await readPopup(next);
  assert.ok(!dismissed.open, 'B tab mới vẫn mở sau khi đóng');
  assert.ok(dismissed.dismissed, 'B không lưu dismissed');
  console.log('B dismissed', dismissed.dismissed);
  await b.context.close();

  const c = await openPage(browser, desktop, { cart: { item_count: 2 } });
  await c.page.waitForTimeout(4000);
  const abandoned = await readPopup(c.page);
  assert.ok(!abandoned.missing, 'C section missing');
  assert.ok(!abandoned.open, 'C popup mở khi giỏ còn hàng');
  console.log('C closed, cart items kept popup shut');
  await c.context.close();

  const d = await openPage(browser, desktop, { recsFail: true });
  await d.page.waitForFunction(() => document.querySelector('.remind-checkout-again.is-open'), null, {
    timeout: 15000,
  });
  const failedRecs = await readPopup(d.page);
  assert.ok(failedRecs.open, 'D popup không mở khi rec lỗi');
  assert.ok(/Ordered Canvas/.test(failedRecs.orderText), `D mất món đã mua ${failedRecs.orderText}`);
  assert.ok(failedRecs.recHidden, 'D still showing also-like');
  assert.strictEqual(failedRecs.recText, '', `D rec text ${failedRecs.recText}`);
  console.log('D rec 500, order items still shown');
  await d.context.close();

  const e = await openPage(browser, desktop, { cart: 'abort' });
  await e.page.waitForTimeout(4000);
  const offline = await readPopup(e.page);
  assert.ok(!offline.missing, 'E section missing');
  assert.ok(!offline.open, 'E popup mở khi /cart.js fail');
  console.log('E cart.js abort, popup stayed closed');
  await e.context.close();

  const f = await openPage(browser, desktop, {}, CART);
  await f.page.waitForTimeout(4000);
  const cartPage = await readPopup(f.page);
  assert.ok(!cartPage.missing, 'F section missing');
  assert.ok(!cartPage.open, 'F popup mở trên trang cart');
  console.log('F cart page, popup stayed closed');
  await f.context.close();

  const m = await openPage(browser, { width: 390, height: 800 }, {});
  await m.page.waitForFunction(() => document.querySelector('.remind-checkout-again.is-open'), null, {
    timeout: 15000,
  });
  const mobile = await readPopup(m.page);
  assertCard('M', mobile);
  const expected = (mobile.viewWidth - 20) * (2 / 3);
  assert.ok(
    mobile.width >= expected - 16 && mobile.width <= expected + 16,
    `M width ${mobile.width}px (want ~${Math.round(expected)})`
  );
  console.log('M', { width: Math.round(mobile.width), left: Math.round(mobile.left), countdown: mobile.countdown });
  await m.context.close();

  await browser.close();
  console.log(`OK — Remind_checkout_again. A mở ${openedMs}ms, reload đóng, dismiss giữ, cart còn hàng / cart.js fail không mở.`);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
