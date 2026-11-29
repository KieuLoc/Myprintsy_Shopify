/**
 * Homepage Best Sellers: first 4 primary images eager; heavy tracking deferred.
 * Run: node scripts/check-homepage-bs-eager.js
 * DEV preview_theme_id=186878558524
 */
const assert = require('assert');
const { chromium, devices } = require('playwright');

const DEV =
  'https://myprintsy.com/?preview_theme_id=186878558524';

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();

  const earlyHeavy = [];
  page.on('request', (req) => {
    if (req.resourceType() !== 'script') return;
    const u = req.url();
    if (
      /googletagmanager\.com\/(?:gtm|gtag)|analytics\.tiktok\.com|connect\.facebook\.net|adsagentclientafd|clarity\.ms/i.test(
        u
      )
    ) {
      earlyHeavy.push(u);
    }
  });

  await page.goto(DEV, { waitUntil: 'domcontentloaded', timeout: 90000 });

  // Before any scroll/tap: Best Sellers first 4 should be eager
  const cards = await page.evaluate(() => {
    const section = [...document.querySelectorAll('.collection')].find((el) =>
      /best sellers/i.test(el.querySelector('h2')?.textContent || '')
    );
    if (!section) return { err: 'no Best Sellers section' };
    const imgs = [...section.querySelectorAll('.card__media img.motion-reduce')].filter(
      (img) => !img.classList.contains('motion-reduce') || true
    );
    // primary images only (first img in each card media)
    const primaries = [...section.querySelectorAll('.card__media .media > img:first-of-type')].slice(
      0,
      4
    );
    return primaries.map((img) => ({
      loading: img.getAttribute('loading'),
      fetchpriority: img.getAttribute('fetchpriority'),
      complete: img.complete,
      w: img.naturalWidth,
    }));
  });

  assert.ok(!cards.err, cards.err);
  assert.equal(cards.length, 4, `expected 4 primary imgs, got ${cards.length}`);
  for (let i = 0; i < 4; i++) {
    assert.notEqual(
      cards[i].loading,
      'lazy',
      `BS img ${i + 1} still lazy=${cards[i].loading}`
    );
    assert.equal(
      cards[i].fetchpriority,
      'high',
      `BS img ${i + 1} fetchpriority=${cards[i].fetchpriority}`
    );
  }

  // Theme-owned GTM/gtag must stay quiet before unlock (TikTok may also come from Shopify Admin pixel)
  await page.waitForTimeout(2000);
  const themeOwnedEarly = earlyHeavy.filter((u) =>
    /gtag\/js\?id=GT-WBZKN448|gtm\.js\?id=GTM-N4CHX6PG/i.test(u)
  );
  assert.equal(
    themeOwnedEarly.length,
    0,
    `theme GTM loaded too early (${themeOwnedEarly.length}): ${themeOwnedEarly
      .slice(0, 3)
      .join(' | ')}`
  );

  // After scroll: tracking may start; Best Sellers images should be decoded
  await page.evaluate(() =>
    document.querySelector('.collection h2')?.scrollIntoView({ block: 'center' })
  );
  await page.waitForTimeout(2500);

  const after = await page.evaluate(() => {
    const section = [...document.querySelectorAll('.collection')].find((el) =>
      /best sellers/i.test(el.querySelector('h2')?.textContent || '')
    );
    return [...section.querySelectorAll('.card__media .media > img:first-of-type')]
      .slice(0, 4)
      .map((img) => ({ w: img.naturalWidth, complete: img.complete }));
  });

  for (let i = 0; i < 4; i++) {
    assert.ok(
      after[i].complete && after[i].w > 0,
      `BS img ${i + 1} not loaded after scroll (w=${after[i].w})`
    );
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        eager: cards.map((c) => ({ loading: c.loading, fp: c.fetchpriority })),
        afterScroll: after,
        heavyBeforeInteract: earlyHeavy.length,
      },
      null,
      2
    )
  );

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
