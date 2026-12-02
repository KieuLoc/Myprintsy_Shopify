/**
 * Collection grid: first 4 primary card images eager + fetchpriority=high.
 *   node scripts/check-collection-eager.js
 */
const assert = require('assert');
const { chromium, devices } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const URL =
  process.env.COLLECTION_URL ||
  `https://myprintsy-3.myshopify.com/collections/best-sellers?preview_theme_id=${THEME}`;

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('#product-grid .card__media img, .product-grid .card__media img', {
    timeout: 30000,
  });

  const data = await page.evaluate(() => {
    const grid =
      document.querySelector('#product-grid') || document.querySelector('.product-grid');
    if (!grid) return { err: 'no product grid' };
    const primaries = [...grid.querySelectorAll('.card__media .media > img:first-of-type')];
    const first4 = primaries.slice(0, 4).map((img) => ({
      loading: img.getAttribute('loading'),
      fetchpriority: img.getAttribute('fetchpriority'),
    }));
    const fifth = primaries[4]
      ? {
          loading: primaries[4].getAttribute('loading'),
          fetchpriority: primaries[4].getAttribute('fetchpriority'),
        }
      : null;
    return { first4, fifth, total: primaries.length };
  });

  await browser.close();
  console.log(data);
  assert.ok(!data.err, data.err);
  assert.ok(data.first4.length === 4, `need 4 imgs, got ${data.first4.length} (total ${data.total})`);
  data.first4.forEach((img, i) => {
    assert.notEqual(img.loading, 'lazy', `img ${i + 1} still lazy`);
    assert.equal(img.fetchpriority, 'high', `img ${i + 1} fp=${img.fetchpriority}`);
  });
  if (data.fifth) {
    assert.equal(data.fifth.loading, 'lazy', `5th should stay lazy, got ${data.fifth.loading}`);
  }
  console.log('OK — collection first 4 eager+high; 5th+ lazy');
})().catch((e) => {
  console.error('FAIL:', e.message);
  process.exit(1);
});
