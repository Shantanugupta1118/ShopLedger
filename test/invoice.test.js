var test = require('node:test');
var assert = require('node:assert/strict');

var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(name, price, qty, hsn, gstRate) {
  return {
    name: name,
    price: price,
    qty: qty,
    hsn: hsn,
    gstRate: gstRate
  };
}

test('CURRENT BEHAVIOUR: #1001 invoice uses supplied 5% and 12% GST rates', function () {
  var order = {
    coupon: '',
    items: [
      item('5% item', 90, 1, '1006', 5),
      item('12% item', 520, 1, '0405', 12)
    ]
  };

  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var checkoutTotals = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(invoiceFigures, {
    subtotal: 610,
    discount: 0,
    tax: 66.9,
    cgst: 33.45,
    sgst: 33.45,
    total: 676.9,
    rows: [
      { name: '5% item', sku: '-', hsn: '1006', qty: 1, price: 90, gstPercent: 5, line: 90, lineTax: 4.5 },
      { name: '12% item', sku: '-', hsn: '0405', qty: 1, price: 520, gstPercent: 12, line: 520, lineTax: 62.4 }
    ]
  });
  assert.equal(checkoutTotals.tax, 66.9);
  assert.equal(checkoutTotals.total, 676.9);
});

test('CURRENT BEHAVIOUR: #1002 invoice applies SAVE10 after GST', function () {
  var order = {
    coupon: 'SAVE10',
    items: [item('5% item', 1020, 1, '1006', 5)]
  };

  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var checkoutTotals = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(invoiceFigures, {
    subtotal: 1020,
    discount: 107.1,
    tax: 51,
    cgst: 25.5,
    sgst: 25.5,
    total: 963.9,
    rows: [
      { name: '5% item', sku: '-', hsn: '1006', qty: 1, price: 1020, gstPercent: 5, line: 1020, lineTax: 51 }
    ]
  });
  assert.equal(checkoutTotals.discount, 102);
  assert.equal(checkoutTotals.tax, 45.9);
  assert.equal(checkoutTotals.total, 963.9);
});

test('CURRENT BEHAVIOUR: #1004 invoice does not apply the SAVE10 ₹150 cap', function () {
  var order = {
    coupon: 'SAVE10',
    items: [item('5% item', 1120, 2, '1508', 5)]
  };

  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var checkoutTotals = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(invoiceFigures, {
    subtotal: 2240,
    discount: 235.2,
    tax: 112,
    cgst: 56,
    sgst: 56,
    total: 2116.8,
    rows: [
      { name: '5% item', sku: '-', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 112 }
    ]
  });
  assert.equal(checkoutTotals.discount, 150);
  assert.equal(checkoutTotals.tax, 104.5);
  assert.equal(checkoutTotals.total, 2194.5);
});

test('CURRENT BEHAVIOUR: #1008 all-18% order produces matching invoice and checkout totals', function () {
  var order = {
    coupon: '',
    items: [item('18% item', 500, 1, '0902', 18)]
  };

  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var checkoutTotals = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(invoiceFigures, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { name: '18% item', sku: '-', hsn: '0902', qty: 1, price: 500, gstPercent: 18, line: 500, lineTax: 90 }
    ]
  });
  assert.equal(checkoutTotals.tax, 90);
  assert.equal(checkoutTotals.total, 590);
});
