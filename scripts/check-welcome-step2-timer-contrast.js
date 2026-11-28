/**
 * GUI: Welcome Step 2 timer digits are light on burgundy panel (mobile + desktop).
 *
 *   node scripts/check-welcome-step2-timer-contrast.js
 */
const assert = require('assert');
const { chromium } = require('playwright');

const THEME = process.env.THEME || '186878558524';
const URL = `https://www.myprintsy.com/?preview_theme_id=${THEME}`;

function isLight(cssColor) {
  const m = String(cssColor).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  assert.ok(m, `parse ${cssColor}`);
  const lum = (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255;
  return { lum, rgb: [+m[1], +m[2], +m[3]] };
}

async function measure(browser, name, viewport) {
  const page = await browser.newPage({
    viewport,
    isMobile: viewport.width < 750,
    hasTouch: viewport.width < 750,
  });
  await page.route('**/ip-blocker-embed*', (route) => route.abort());
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => customElements.get('welcome-step2-popup'), null, {
    timeout: 30000,
  });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.WelcomeStep2Popup?.open?.({ preview: true }));
  await page.waitForTimeout(600);

  const data = await page.evaluate((device) => {
    const root = document.querySelector(
      `welcome-step2-popup[data-device-target="${device}"]`
    );
    const val = root?.querySelector('.welcome-step2__timer-value');
    const sep = root?.querySelector('.welcome-step2__timer-sep');
    const label = root?.querySelector('.welcome-step2__timer-unit-label');
    const panel =
      root?.querySelector('.welcome-step2__panel') ||
      root?.querySelector('.welcome-step2__body') ||
      val?.closest('[class*="panel"], [class*="content"]');
    const cs = (n) => (n ? getComputedStyle(n).color : null);
    return {
      valueColor: cs(val),
      sepColor: cs(sep),
      labelColor: cs(label),
      panelBg: panel ? getComputedStyle(panel).backgroundColor : null,
      text: val?.textContent?.trim(),
    };
  }, name);
  await page.close();
  return data;
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ignoreDefaultArgs: ['--enable-automation'],
  });
  try {
    const mobile = await measure(browser, 'mobile', { width: 390, height: 844 });
    const desk = await measure(browser, 'desktop', { width: 1366, height: 900 });

    for (const [name, data] of [
      ['mobile', mobile],
      ['desktop', desk],
    ]) {
      assert.ok(data.valueColor, `${name} missing timer`);
      const v = isLight(data.valueColor);
      assert.ok(v.lum > 0.7, `${name} timer too dark ${data.valueColor} lum=${v.lum.toFixed(2)}`);
      const s = isLight(data.sepColor);
      assert.ok(s.lum > 0.7, `${name} sep too dark ${data.sepColor}`);
    }

    console.log('OK — welcome step2 timer contrast', {
      mobile: mobile.valueColor,
      desktop: desk.valueColor,
    });
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
