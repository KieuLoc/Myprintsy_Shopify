/**
 * Cart footer breakdown formula (mirrors main-cart-footer.liquid):
 *   Total = Σ list (compare_at×qty if compare>original else original_line)
 *   Product discount = Σ (compare−original)×qty when compare>original (skip gift)
 *   Order discount = Σ max(0, original_line−final) + cart-level (only lines with od>0)
 *
 *   node scripts/check-cart-discount-breakdown.js
 */
const assert = require('assert');

function breakdown(items, cartLevelCents = 0) {
  let listTotal = 0;
  let productDiscount = 0;
  let orderDiscount = 0;

  for (const item of items) {
    const isGift = Boolean(item.isGift);
    const unitCompare = item.compareAt || 0;
    const unitOriginal = item.originalPrice;
    const lineOriginal = item.originalLinePrice ?? unitOriginal * item.quantity;
    const lineFinal = item.finalLinePrice;

    let lineList = lineOriginal;
    if (!isGift && unitCompare > unitOriginal) {
      lineList = unitCompare * item.quantity;
    }
    if (lineList < lineFinal) lineList = lineFinal;
    listTotal += lineList;

    if (!isGift && unitCompare > unitOriginal) {
      const pd = (unitCompare - unitOriginal) * item.quantity;
      if (pd > 0) productDiscount += pd;
    }

    const od = lineOriginal - lineFinal;
    if (od > 0) orderDiscount += od;
  }

  orderDiscount += cartLevelCents;
  return {
    listTotal,
    productDiscount,
    orderDiscount,
    totalSaving: productDiscount + orderDiscount,
  };
}

// A) 1 SP catalog sale only — show Product discount, hide Order discount
{
  const r = breakdown([
    { quantity: 1, compareAt: 16999, originalPrice: 12999, originalLinePrice: 12999, finalLinePrice: 12999 },
  ]);
  assert.strictEqual(r.listTotal, 16999, `A list ${r.listTotal}`);
  assert.strictEqual(r.productDiscount, 4000, `A product ${r.productDiscount}`);
  assert.strictEqual(r.orderDiscount, 0, `A order ${r.orderDiscount}`);
}

// B) 2 SP volume only (compare == original) — Order only
{
  const r = breakdown([
    {
      quantity: 2,
      compareAt: 11999,
      originalPrice: 11999,
      originalLinePrice: 23998,
      finalLinePrice: 21600,
    },
  ]);
  assert.strictEqual(r.listTotal, 23998, `B list ${r.listTotal}`);
  assert.strictEqual(r.productDiscount, 0, `B product ${r.productDiscount}`);
  assert.strictEqual(r.orderDiscount, 2398, `B order ${r.orderDiscount}`);
}

// C) Both catalog + volume
{
  const r = breakdown([
    {
      quantity: 2,
      compareAt: 16999,
      originalPrice: 12999,
      originalLinePrice: 25998,
      finalLinePrice: 23398,
    },
  ]);
  assert.strictEqual(r.listTotal, 33998, `C list ${r.listTotal}`);
  assert.strictEqual(r.productDiscount, 8000, `C product ${r.productDiscount}`);
  assert.strictEqual(r.orderDiscount, 2600, `C order ${r.orderDiscount}`);
  assert.strictEqual(r.totalSaving, 10600, `C you're saving ${r.totalSaving}`);
  assert.strictEqual(
    r.listTotal - r.productDiscount - r.orderDiscount,
    23398,
    'C identity → final'
  );
}

// F) Screenshot case: product 6000 + order 2398 → You're saving 8398
{
  const r = breakdown([
    {
      quantity: 2,
      compareAt: 14999,
      originalPrice: 11999,
      originalLinePrice: 23998,
      finalLinePrice: 21600,
    },
  ]);
  assert.strictEqual(r.productDiscount, 6000, `F product ${r.productDiscount}`);
  assert.strictEqual(r.orderDiscount, 2398, `F order ${r.orderDiscount}`);
  assert.strictEqual(r.totalSaving, 8398, `F you're saving ${r.totalSaving}`);
}

// D) Line without order discount không cộng vào order; gift bỏ product compare
{
  const r = breakdown([
    {
      quantity: 1,
      compareAt: 16999,
      originalPrice: 12999,
      originalLinePrice: 12999,
      finalLinePrice: 12999,
    },
    {
      quantity: 1,
      compareAt: 5000,
      originalPrice: 2000,
      originalLinePrice: 2000,
      finalLinePrice: 0,
      isGift: true,
    },
  ]);
  assert.strictEqual(r.productDiscount, 4000, `D product (gift skipped) ${r.productDiscount}`);
  assert.strictEqual(r.orderDiscount, 2000, `D order gift only ${r.orderDiscount}`);
  assert.ok(r.listTotal >= 12999, `D list ${r.listTotal}`);
}

// E) No discounts → không breakdown (cả hai = 0)
{
  const r = breakdown([
    { quantity: 1, compareAt: 0, originalPrice: 5000, originalLinePrice: 5000, finalLinePrice: 5000 },
  ]);
  assert.strictEqual(r.productDiscount, 0, 'E product');
  assert.strictEqual(r.orderDiscount, 0, 'E order');
  assert.strictEqual(r.listTotal, 5000, 'E list');
}

console.log('OK — A product-only, B order-only, C both, D gift skip, E none');
