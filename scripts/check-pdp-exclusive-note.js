/**
 * No-discount PDP: Today's Exclusive note sits right under the price, with a clearer gap before ETA.
 *   THEME=186878558524 node scripts/check-pdp-exclusive-note.js
 */
const { chromium } = require('playwright');
const assert = require('assert');

const THEME = process.env.THEME || '186878558524';
const HANDLE = 'winter-rustic-guardian-3-piece-quilted-bedding-set-gftotp22541';
const UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    userAgent: UA,
  });
  await page.goto(
    `https://myprintsy-3.myshopify.com/products/${HANDLE}?preview_theme_id=${THEME}`,
    { waitUntil: 'domcontentloaded', timeout: 60000 }
  );
  await page.waitForSelector('.product__info-container', { timeout: 20000 });
  await page.waitForSelector('.product__info-container .sb_ETA', { timeout: 20000 }).catch(() => null);
  await page.waitForTimeout(3000);

  const m = await page.evaluate(() => {
    const info = document.querySelector('.product__info-container');
    const price = info.querySelector('[id^="price-"]');
    const note = info.querySelector('.product__text--exclusive') ||
      [...info.querySelectorAll('.product__text')].find((el) => /today.?s exclusive/i.test(el.textContent || ''));
    const eta = info.querySelector('.sb_ETA');
    const starsBadge = info.querySelector('.jdgm-preview-badge');
    const stars = starsBadge && (starsBadge.closest('.shopify-block') || starsBadge);
    const sale = price && (
      price.querySelector('.price__sale .price-item--sale') ||
      [...price.querySelectorAll('.price-item--sale, .price-item--regular')].find((el) => el.getClientRects().length)
    );
    const code = note && (note.querySelector('.product__exclusive-code') ||
      [...note.querySelectorAll('strong')].find((el) => /xmas26/i.test(el.textContent || '')));
    const twenty = note && [...note.querySelectorAll('strong')].find((el) => /20%/.test(el.textContent || ''));
    const top = (el) => (el ? el.getBoundingClientRect().top : null);
    const bottom = (el) => (el ? el.getBoundingClientRect().bottom : null);
    const rgb = (el) => (el ? getComputedStyle(el).color : '');
    return {
      hasNote: !!note,
      noteText: note ? note.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : '',
      noteRightAfterPrice: !!note && price.nextElementSibling === note,
      priceToNote: note && sale ? Math.round(top(note) - bottom(sale)) : (note && price ? Math.round(top(note) - bottom(price)) : null),
      noteToEta: note && eta ? Math.round(top(eta) - bottom(note)) : null,
      noteAboveEta: !!(note && eta && bottom(note) <= top(eta) + 1),
      starsAfterNote: !stars || (note && (note.nextElementSibling === stars || note.compareDocumentPosition(stars) & Node.DOCUMENT_POSITION_FOLLOWING)),
      codeColor: rgb(code),
      saleColor: rgb(sale),
      twentyColor: rgb(twenty),
      priceBottom: price ? Math.round(bottom(price)) : null,
      noteTop: note ? Math.round(top(note)) : null,
      etaTop: eta ? Math.round(top(eta)) : null,
    };
  });

  assert.ok(m.hasNote, `không thấy note Today's Exclusive (${m.noteText})`);
  assert.ok(/today.?s exclusive/i.test(m.noteText), `text note: ${m.noteText}`);
  assert.ok(m.noteRightAfterPrice, 'note chưa nằm ngay sau giá');
  assert.ok(m.priceToNote != null && m.priceToNote >= 0 && m.priceToNote <= 8, `giá→note ${m.priceToNote}px (muốn ≤8, sát giá 89.99)`);
  assert.ok(/rgb\(\s*229,\s*9,\s*20\s*\)|#e50914/i.test(m.codeColor), `XMAS26 chưa đỏ (${m.codeColor})`);
  assert.ok(m.twentyColor && m.twentyColor !== m.codeColor, `20% không được đỏ theo code (${m.twentyColor})`);
  assert.ok(m.noteAboveEta, `note không nằm trên ETA (noteTop ${m.noteTop}, etaTop ${m.etaTop})`);
  assert.ok(m.noteToEta != null && m.noteToEta >= 22, `note→ETA ${m.noteToEta}px (muốn ≥22, tách khỏi ETA)`);
  assert.ok(m.noteToEta > m.priceToNote + 6, `note vẫn sát ETA hơn giá (giá→note ${m.priceToNote}px, note→ETA ${m.noteToEta}px)`);
  assert.ok(m.starsAfterNote, 'sao review chen giữa giá và note');

  // Nhánh lỗi: template không có note exclusive thì không được giả class.
  const mug = await browser.newPage({ viewport: { width: 1280, height: 800 }, userAgent: UA });
  await mug.goto(
    `https://myprintsy-3.myshopify.com/products/who-makes-the-rules-personalized-tumbler-cup-kdthah1o19?preview_theme_id=${THEME}`,
    { waitUntil: 'domcontentloaded', timeout: 60000 }
  );
  await mug.waitForSelector('.product__info-container', { timeout: 20000 });
  const other = await mug.evaluate(() => ({
    exclusive: !!document.querySelector('.product__text--exclusive'),
    template: document.body.className.match(/template-[\w-]+/)?.[0] || '',
  }));
  assert.ok(!other.exclusive, `${other.template}: không được gắn exclusive note trên template khác`);

  console.log(
    `PASS exclusive note: giá đáy → note ${m.priceToNote}px, note → ETA ${m.noteToEta}px`
  );
  await mug.close();
  await page.close();
  await browser.close();
})().catch((e) => {
  console.error('FAIL', e.message || e);
  process.exit(1);
});
