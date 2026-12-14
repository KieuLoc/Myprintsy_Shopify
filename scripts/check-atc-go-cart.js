/**
 * ATC → không popup → loading trên ATC → vào /cart sau khi cart đổi.
 * A (happy): đủ option → không mở cart-notification → navigate /cart
 * B (fail): thiếu required "Add Box" → không vào /cart, không mở popup
 * C (plain): gnome bedding /cart/add + /cart nhanh
 * D (bfcache): pageshow persisted abort go-cart
 * E: Back after success clears stuck Loading
 * F: Back + stale aria-disabled → ATC lại vẫn go-cart (không popup cũ)
 * G: gọi open()/openOptimistic trực tiếp cũng không mở popup (luồng cũ disabled)
 *
 *   node scripts/check-atc-go-cart.js
 *
 * Giới hạn Shopify automation: /cart/add.js từ Playwright có thể body {} —
 * assert URL/UI/popup, không assert số item trong giỏ.
 */
const { chromium } = require('playwright');
const assert = require('assert');

const THEME = process.env.THEME || '186878558524';
const BASE = 'https://www.myprintsy.com';
const PATH = '/products/pickleball-lover-personalized-mug-pklaah2a03';
const url = `${BASE}${PATH}?variant=53039180513596&preview_theme_id=${THEME}`;

const HIDE_OVERLAY = `
const s = document.createElement('style');
s.textContent = '.cart-reminder-popup,.success-opt-in-popup{display:none!important;pointer-events:none!important}';
document.documentElement.appendChild(s);
`;

async function prep(page, { tickBox }) {
  await page.addInitScript(HIDE_OVERLAY);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(9000);

  await page.evaluate(() => {
    const el = Array.from(document.querySelectorAll('label,input,li,div')).find((n) =>
      /pack\s*5/i.test((n.textContent || n.value || '').slice(0, 40))
    );
    if (el) el.click();
  });
  await page.waitForTimeout(4500);

  await page.evaluate(() => {
    Array.from(document.querySelectorAll('input[type="text"]'))
      .filter((el) => el.offsetParent !== null && /name/i.test(el.name + el.id))
      .slice(0, 5)
      .forEach((el, i) => {
        el.removeAttribute('readonly');
        el.value = 'Test' + (i + 1);
        ['input', 'change', 'blur'].forEach((e) => el.dispatchEvent(new Event(e, { bubbles: true })));
      });
  });
  await page.waitForTimeout(4000);

  if (tickBox) {
    await page.evaluate(() => {
      const radios = Array.from(document.querySelectorAll('input[type="radio"]')).filter((r) =>
        /Add Box for Protection/i.test(r.name)
      );
      const last = radios[radios.length - 1];
      if (!last) return;
      (last.closest('label') || last).click();
      if (!last.checked) {
        last.checked = true;
        ['input', 'change'].forEach((e) => last.dispatchEvent(new Event(e, { bubbles: true })));
      }
    });
    await page.waitForTimeout(2500);
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });

  // --- B: missing required → stay on PDP, no popup ---
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
    await prep(page, { tickBox: false });

    await page.evaluate(() => {
      window.__t0 = Date.now();
      window.__popupSeen = false;
      const n = document.getElementById('cart-notification');
      const iv = setInterval(() => {
        if (n && n.classList.contains('active')) window.__popupSeen = true;
        if (Date.now() - window.__t0 > 8000) clearInterval(iv);
      }, 100);
      document.querySelector('product-form [type="submit"], #customily-cart-btn')?.click();
    });

    await page.waitForTimeout(7000);
    const b = await page.evaluate(() => ({
      popupSeen: window.__popupSeen,
      path: location.pathname,
      goCart: !!window.__myprintsyAtcGoCart,
    }));
    console.log('B missing-required', b);
    assert.strictEqual(b.popupSeen, false, `B: popup không được mở (popupSeen=${b.popupSeen})`);
    assert.ok(!/\/cart\/?$/.test(b.path), `B: không được vào cart khi thiếu option (path=${b.path})`);
    await page.close();
  }

  // --- A: happy → no popup → /cart ---
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
    await prep(page, { tickBox: true });

    let cartReads = 0;
    await page.route('**/cart.js', async (route) => {
      if (route.request().method() !== 'GET') return route.continue();
      cartReads += 1;
      const items =
        cartReads <= 2
          ? []
          : [{ key: '53039180513596:mock', quantity: 1, product_title: 'Mug', properties: {} }];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ item_count: items.length, items }),
      });
    });

    let popupSeen = false;
    let busyAt = null;
    let loadingLabel = null;
    const t0 = Date.now();

    await page.evaluate(() => {
      window.__t0 = Date.now();
      window.__popupSeen = false;
      window.__busyAt = null;
      const n = document.getElementById('cart-notification');
      const iv = setInterval(() => {
        if (n && n.classList.contains('active')) window.__popupSeen = true;
        const busy = document.querySelector(
          'product-form .product-form__submit[aria-busy="true"], #customily-cart-btn[aria-busy="true"], product-form .product-form__submit.loading'
        );
        if (busy && window.__busyAt == null) window.__busyAt = Date.now() - window.__t0;
        const label = (busy && (busy.textContent || '').replace(/\s+/g, ' ').trim()) || '';
        if (/Loading/.test(label) && window.__loadingLabel == null) window.__loadingLabel = label;
        if (Date.now() - window.__t0 > 22000) clearInterval(iv);
      }, 80);
      document.querySelector('product-form [type="submit"], #customily-cart-btn')?.click();
    });

    let onCart = false;
    for (let i = 0; i < 80; i++) {
      await page.waitForTimeout(250);
      const snap = await page
        .evaluate(() => ({
          popupSeen: !!window.__popupSeen,
          busyAt: window.__busyAt,
          loadingLabel: window.__loadingLabel,
          path: location.pathname,
        }))
        .catch(() => null);
      if (!snap) continue;
      if (snap.popupSeen) popupSeen = true;
      if (snap.busyAt != null && busyAt == null) busyAt = snap.busyAt;
      if (snap.loadingLabel && !loadingLabel) loadingLabel = snap.loadingLabel;
      if (/\/cart\/?$/.test(snap.path)) {
        onCart = true;
        break;
      }
    }
    const navMs = Date.now() - t0;
    console.log('A happy', { onCart, popupSeen, busyAt, loadingLabel, navMs, cartReads });

    assert.ok(onCart, `A: phải vào /cart sau ATC (navMs=${navMs})`);
    assert.strictEqual(popupSeen, false, `A: không mở popup (popupSeen=${popupSeen})`);
    // Nav rất nhanh có thể miss sample nút — fingerprint (cartReads) vẫn bắt buộc.
    if (navMs >= 1500) {
      assert.ok(busyAt != null && busyAt < 1500, `A: ATC phải loading sớm (busyAt=${busyAt}ms)`);
      assert.ok(
        /Loading…\s*[1-5]s|Loading…/.test(loadingLabel || ''),
        `A: nút ATC phải hiện Loading… Ns, got "${loadingLabel}"`
      );
    }
    assert.ok(navMs < 20000, `A: vào cart trong 20s (navMs=${navMs}ms)`);
    assert.ok(cartReads >= 3, `A: phải đợi cart.js đổi fingerprint (cartReads=${cartReads})`);
    await page.close();
  }

  // --- C: plain bedding ---
  {
    const plainUrl = `${BASE}/products/gnome-charm-3-piece-quilted-bedding-set-ncu0dk10364?variant=67672825528636&preview_theme_id=${THEME}`;
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.addInitScript(HIDE_OVERLAY);
    await page.goto(plainUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(5000);

    let addSeen = false;
    page.on('request', (req) => {
      if (req.method() === 'POST' && /\/cart\/add/i.test(req.url())) addSeen = true;
    });

    const t0 = Date.now();
    await page.evaluate(() => {
      document.querySelector('product-form [type="submit"], .product-form__submit')?.click();
    });

    let onCart = false;
    let busyAt = null;
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(250);
      const snap = await page
        .evaluate(() => ({
          path: location.pathname,
          busyAt: document.querySelector('.product-form__submit[aria-busy="true"]') ? 1 : 0,
        }))
        .catch(() => null);
      if (!snap) continue;
      if (snap.busyAt && busyAt == null) busyAt = Date.now() - t0;
      if (/\/cart\/?$/.test(snap.path)) {
        onCart = true;
        break;
      }
    }
    const navMs = Date.now() - t0;
    console.log('C plain-bedding', { onCart, addSeen, busyAt, navMs });

    assert.ok(addSeen, `C: phải gửi /cart/add (addSeen=${addSeen})`);
    assert.ok(onCart, `C: phải vào /cart (navMs=${navMs})`);
    assert.ok(navMs < 5000, `C: plain PDP vào cart <5s (navMs=${navMs}ms)`);
    await page.close();
  }

  // --- D: bfcache pageshow abort (in-flight) ---
  {
    const plainUrl = `${BASE}/products/gnome-charm-3-piece-quilted-bedding-set-ncu0dk10364?variant=67672825528636&preview_theme_id=${THEME}`;
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    await page.addInitScript(HIDE_OVERLAY);
    await page.goto(plainUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(4000);

    // Hold /cart/add so cartError cannot clear the flag before we assert.
    await page.route('**/cart/add*', async (route) => {
      await new Promise((r) => setTimeout(r, 15000));
      await route.abort();
    });
    const before = await page.evaluate(() => {
      document.querySelector('product-form [type="submit"], .product-form__submit')?.click();
      return !!window.__myprintsyAtcGoCart;
    });
    await page.evaluate(() => {
      const ev = new Event('pageshow');
      Object.defineProperty(ev, 'persisted', { value: true });
      window.dispatchEvent(ev);
    });
    await page.waitForTimeout(200);
    const after = await page.evaluate(() => ({
      goCart: !!window.__myprintsyAtcGoCart,
      path: location.pathname,
      label: (document.querySelector('.product-form__submit')?.textContent || '').trim(),
    }));
    console.log('D pageshow-abort', { before, after });
    assert.ok(before, 'D: ATC phải bật go-cart trước pageshow');
    assert.strictEqual(after.goCart, false, `D: pageshow persisted phải tắt go-cart (goCart=${after.goCart})`);
    assert.ok(!/Loading/i.test(after.label), `D: nút không được còn Loading (got "${after.label}")`);
    assert.ok(/\/products\//.test(after.path), `D: phải ở lại PDP (path=${after.path})`);
    await page.close();
  }

  // --- E: Back after go-cart success (abort đã cleanup, nút vẫn Loading…) ---
  {
    const plainUrl = `${BASE}/products/gnome-charm-3-piece-quilted-bedding-set-ncu0dk10364?variant=67672825528636&preview_theme_id=${THEME}`;
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    await page.addInitScript(HIDE_OVERLAY);
    await page.goto(plainUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(3000);

    const before = await page.evaluate(() => {
      const btn = document.querySelector('.product-form__submit, product-form [name="add"]');
      if (!btn) return null;
      if (!btn.dataset.myprintsyAtcHtml) btn.dataset.myprintsyAtcHtml = btn.innerHTML;
      btn.setAttribute('aria-busy', 'true');
      btn.classList.add('loading', 'is-loading');
      btn.textContent = 'Loading…';
      window.__myprintsyAtcGoCart = false;
      window.__myprintsyAtcGoCartAbort = null;
      return (btn.textContent || '').trim();
    });
    assert.ok(/Loading/i.test(before || ''), `E: fixture Loading trước pageshow, got "${before}"`);

    await page.evaluate(() => {
      const ev = new Event('pageshow');
      Object.defineProperty(ev, 'persisted', { value: true });
      window.dispatchEvent(ev);
    });
    await page.waitForTimeout(200);

    const after = await page.evaluate(() => {
      const btn = document.querySelector('.product-form__submit, product-form [name="add"]');
      return {
        label: (btn?.textContent || '').trim(),
        busy: btn?.getAttribute('aria-busy'),
        goCart: !!window.__myprintsyAtcGoCart,
      };
    });
    console.log('E back-after-ok', { before, after });
    assert.ok(!/Loading/i.test(after.label), `E: Back phải gỡ Loading (got "${after.label}")`);
    assert.ok(after.busy !== 'true', `E: aria-busy phải tắt (got ${after.busy})`);
    assert.strictEqual(after.goCart, false, 'E: goCart flag phải false');
    await page.close();
  }

  // --- F: Back + aria-disabled sót → ATC lần 2 phải go-cart, không mở popup ---
  {
    const plainUrl = `${BASE}/products/gnome-charm-3-piece-quilted-bedding-set-ncu0dk10364?variant=67672825528636&preview_theme_id=${THEME}`;
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    await page.addInitScript(HIDE_OVERLAY);
    await page.goto(plainUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(3000);

    await page.evaluate(() => {
      const btn = document.querySelector('.product-form__submit, product-form [name="add"]');
      if (!btn) return;
      btn.setAttribute('aria-disabled', 'true');
      btn.setAttribute('aria-busy', 'true');
      btn.textContent = 'Loading…';
      window.__myprintsyAtcGoCart = true;
      window.__myprintsyAtcGoCartAbort = null;
      const ev = new Event('pageshow');
      Object.defineProperty(ev, 'persisted', { value: true });
      window.dispatchEvent(ev);
    });
    await page.waitForTimeout(150);

    // Hold add so we can assert go-cart started without leaving PDP immediately.
    await page.route('**/cart/add*', async (route) => {
      await new Promise((r) => setTimeout(r, 8000));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ key: 'x:1', id: 1, quantity: 1, variant_id: 1 }),
      });
    });

    const afterClick = await page.evaluate(() => {
      let popup = false;
      const n = document.getElementById('cart-notification');
      const iv = setInterval(() => {
        if (n && n.classList.contains('active')) popup = true;
      }, 50);
      document.querySelector('.product-form__submit, product-form [name="add"], #customily-cart-btn')?.click();
      const started = !!window.__myprintsyAtcGoCart;
      const label = (document.querySelector('.product-form__submit')?.textContent || '').trim();
      setTimeout(() => clearInterval(iv), 1500);
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            started,
            label,
            popup: popup || !!(n && n.classList.contains('active')),
            path: location.pathname,
            disabled: document.querySelector('.product-form__submit')?.getAttribute('aria-disabled'),
          });
        }, 1600);
      });
    });
    console.log('F back-retry-gocart', afterClick);
    assert.ok(afterClick.started, 'F: ATC sau Back phải bật go-cart');
    assert.ok(/Loading/i.test(afterClick.label), `F: phải hiện Loading (got "${afterClick.label}")`);
    assert.strictEqual(afterClick.popup, false, `F: không được mở popup cũ (popup=${afterClick.popup})`);
    assert.ok(/\/products\//.test(afterClick.path), `F: chưa navigate trong cửa sổ assert (path=${afterClick.path})`);
    await page.close();
  }

  // --- G: old popup APIs are hard-disabled ---
  {
    const plainUrl = `${BASE}/products/gnome-charm-3-piece-quilted-bedding-set-ncu0dk10364?variant=67672825528636&preview_theme_id=${THEME}`;
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    await page.addInitScript(HIDE_OVERLAY);
    await page.goto(plainUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2500);

    const g = await page.evaluate(() => {
      window.__myprintsyAtcGoCart = false;
      const cart = document.querySelector('cart-notification');
      if (!cart) return { hasCart: false };
      if (typeof cart.openOptimistic === 'function') cart.openOptimistic({ fromUserGesture: true });
      if (typeof cart.open === 'function') cart.open();
      if (typeof cart.renderContents === 'function') {
        cart.renderContents({ key: 'x:1', id: 1, quantity: 1, variant_id: 1 });
      }
      const n = document.getElementById('cart-notification');
      return {
        hasCart: true,
        active: !!(n && n.classList.contains('active')),
        bodyOpen: document.body.classList.contains('cart-notification-open'),
      };
    });
    console.log('G popup-disabled', g);
    assert.ok(g.hasCart, 'G: cần cart-notification element');
    assert.strictEqual(g.active, false, `G: open() không được active (active=${g.active})`);
    assert.strictEqual(g.bodyOpen, false, `G: body không được cart-notification-open`);
    await page.close();
  }

  await browser.close();
  console.log('PASS check-atc-go-cart');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
