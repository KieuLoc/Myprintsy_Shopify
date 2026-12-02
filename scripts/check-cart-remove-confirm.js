/**
 * Cart page: remove button asks "Are you sure…" first.
 * Keep / X / overlay / Esc → no removal; Remove → updateQuantity(index, 0).
 *   node scripts/check-cart-remove-confirm.js
 *
 * Playwright can't put real items in the cart (cart/add.js sets no cookie),
 * so a fake line is injected into the real <cart-items> and updateQuantity is spied.
 */
const assert = require('assert');
const { chromium } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const URL = `https://myprintsy-3.myshopify.com/cart?preview_theme_id=${THEME}`;
const MODAL = '#CartRemoveConfirmModal';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => customElements.get('cart-remove-button') && document.querySelector('cart-items'), null, {
    timeout: 30000,
  });
  await page.waitForLoadState('load');

  await page.evaluate(() => {
    const cartItems = document.querySelector('cart-items');
    window.__removeCalls = [];
    cartItems.updateQuantity = (line, qty) => window.__removeCalls.push([String(line), qty]);
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.id = 'FakeCartItem';
    row.innerHTML =
      '<button type="button" data-preview-src="https://cdn.shopify.com/s/files/1/0533/2089/files/placeholder-images-product-1_large.png" data-preview-alt="Fake tee"></button>' +
      '<cart-remove-button id="Remove-7" data-index="7"><a href="/cart/change?line=7&quantity=0" class="button">x</a></cart-remove-button>';
    cartItems.prepend(row);
  });

  const isOpen = () => page.evaluate((sel) => !!document.querySelector(sel) && !document.querySelector(sel).hidden, MODAL);
  const calls = () => page.evaluate(() => window.__removeCalls.slice());
  const clickRemove = () => page.click('#FakeCartItem cart-remove-button a');

  const urlBefore = page.url();
  const t0 = Date.now();
  await clickRemove();
  await page.waitForSelector(`${MODAL}:not([hidden])`, { timeout: 2000 });
  const openMs = Date.now() - t0;
  const ui = await page.evaluate((sel) => {
    const m = document.querySelector(sel);
    return {
      title: m.querySelector('.cart-remove-modal__title').textContent.trim(),
      img: m.querySelector('[data-cart-remove-image]').getAttribute('src') || '',
      focus: document.activeElement?.hasAttribute('data-cart-remove-confirm'),
    };
  }, MODAL);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  assert.ok(openMs < 1000, `popup opened in ${openMs}ms`);
  assert.strictEqual(ui.title, 'Are you sure you want to remove this item?', `title: ${ui.title}`);
  assert.ok(ui.img.includes('placeholder-images-product-1'), `image src: ${ui.img}`);
  assert.deepStrictEqual(await calls(), [], 'removed before confirming');
  assert.strictEqual(page.url(), urlBefore, `navigated to ${page.url()} (href fallback fired)`);

  for (const [label, dismiss] of [
    ['Keep', () => page.click(`${MODAL} .cart-remove-modal__keep`)],
    ['X', () => page.click(`${MODAL} .cart-remove-modal__close`)],
    ['overlay', () => page.mouse.click(20, 20)],
    ['Esc', () => page.keyboard.press('Escape')],
  ]) {
    if (!(await isOpen())) await clickRemove();
    assert.ok(await isOpen(), `${label}: popup not open before dismiss`);
    await dismiss();
    assert.ok(!(await isOpen()), `${label}: popup still open`);
    assert.deepStrictEqual(await calls(), [], `${label}: item was removed (${JSON.stringify(await calls())})`);
  }

  await clickRemove();
  await page.click(`${MODAL} .cart-remove-modal__remove`);
  const finalCalls = await calls();
  assert.ok(!(await isOpen()), 'popup still open after Remove');
  assert.deepStrictEqual(finalCalls, [['7', 0]], `Remove calls: ${JSON.stringify(finalCalls)}`);
  await browser.close();
  console.log({ openMs, ui, finalCalls });
  console.log('OK — popup first; Keep/X/overlay/Esc keep item; Remove → updateQuantity(7, 0)');
})().catch((e) => {
  console.error('FAIL:', e.message);
  process.exit(1);
});
