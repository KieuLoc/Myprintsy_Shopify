/**
 * ATC button countdown: Loading… 3s → 2s → 1s → Loading…
 * A hold /cart/add — countdown chạy đủ, không còn 5s/4s
 * B thiếu required option — không vào Loading
 *
 *   node scripts/check-atc-countdown-3.js
 *
 * Shopify chặn /cart/add từ Playwright, nên A giữ request để đo chữ trên nút.
 * Không assert số item trong giỏ.
 */
const assert = require('assert');
const { chromium } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const PLAIN = `https://www.myprintsy.com/products/gnome-charm-3-piece-quilted-bedding-set-ncu0dk10364?variant=67672825528636&preview_theme_id=${THEME}`;
const MUG = `https://www.myprintsy.com/products/pickleball-lover-personalized-mug-pklaah2a03?variant=53039180513596&preview_theme_id=${THEME}`;

function atcLabel() {
  const btn = document.querySelector(
    'product-form .product-form__submit, #customily-cart-btn, button.add_to_cart'
  );
  return (btn?.textContent || '').replace(/\s+/g, ' ').trim();
}

(async () => {
  const browser = await chromium.launch({
    headless: false,
    channel: 'chrome',
    ignoreDefaultArgs: ['--enable-automation'],
  });

  const a = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await a.route('**/ip-blocker-embed*', (route) => route.abort());
  await a.route('**/cart/add*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 8000));
    await route.abort();
  });
  await a.goto(PLAIN, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await a.waitForTimeout(4000);
  await a.evaluate(() => {
    document.querySelector('product-form [type="submit"], .product-form__submit')?.click();
  });

  const seen = [];
  const started = Date.now();
  while (Date.now() - started < 4200) {
    const label = await a.evaluate(atcLabel);
    if (!seen.length || seen[seen.length - 1] !== label) seen.push(label);
    await a.waitForTimeout(150);
  }
  const joined = seen.join(' | ');
  const firstLoad = seen.find((label) => /Loading/.test(label)) || '';
  assert.ok(/Loading…\s*3s/.test(firstLoad), `A phải bắt đầu Loading… 3s, got "${firstLoad}" (${joined})`);
  assert.ok(seen.some((label) => /Loading…\s*2s/.test(label)), `A thiếu 2s: ${joined}`);
  assert.ok(seen.some((label) => /Loading…\s*1s/.test(label)), `A thiếu 1s: ${joined}`);
  assert.ok(
    seen.some((label) => label === 'Loading…' || /^Loading…$/.test(label)),
    `A hết 3s phải còn Loading…: ${joined}`
  );
  assert.ok(!seen.some((label) => /Loading…\s*[45]s/.test(label)), `A vẫn còn 5s/4s: ${joined}`);
  console.log('A', { ms: Date.now() - started, seen });
  await a.close();

  const b = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await b.route('**/ip-blocker-embed*', (route) => route.abort());
  await b.goto(MUG, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await b.waitForTimeout(9000);
  const before = await b.evaluate(atcLabel);
  await b.evaluate(() => {
    document.querySelector('product-form [type="submit"], #customily-cart-btn')?.click();
  });
  await b.waitForTimeout(1200);
  const after = await b.evaluate(atcLabel);
  const path = await b.evaluate(() => location.pathname);
  assert.ok(!/Loading/.test(after), `B thiếu option mà nút vẫn Loading: "${after}"`);
  assert.ok(!/\/cart\/?$/.test(path), `B thiếu option mà vào /cart`);
  console.log('B', { before, after, path });
  await b.close();

  await browser.close();
  console.log('OK — ATC countdown 3→1 rồi Loading…');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
