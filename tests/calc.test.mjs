// Run: node tests/calc.test.mjs
import assert from 'node:assert';
import {
  cartTotals, paymentSplit, stockViolations, applySaleStock, reverseSaleStock,
  applyPurchaseStock, customerDue, supplierDue, reportSummary, topProducts, last7Days, toCSV,
} from '../src/lib/calc.js';
import { seedState } from '../src/lib/data.js';

let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log('PASS', name); };

const lines = [
  { productId: 'a', name: 'Rice', category: 'Grocery', qty: 2, price: 1850, cost: 1650 },
  { productId: 'b', name: 'Oil', category: 'Grocery', qty: 3, price: 920, cost: 820 },
];

check('cart totals with discount', () => {
  const t = cartTotals(lines, 200);
  assert.equal(t.subtotal, 6460);
  assert.equal(t.total, 6260);
  assert.equal(t.cogs, 5760);
  assert.equal(t.grossProfit, 500);
});

check('discount clamps at subtotal, never negative total', () => {
  assert.equal(cartTotals(lines, 99999).total, 0);
  assert.equal(cartTotals(lines, -50).discount, 0);
});

check('partial payment creates exact due', () => {
  assert.deepEqual(paymentSplit(6260, 3000), { paid: 3000, due: 3260 });
  assert.deepEqual(paymentSplit(6260, 99999), { paid: 6260, due: 0 });
});

check('stock validation blocks overselling', () => {
  const products = [{ id: 'a', stock: 1 }, { id: 'b', stock: 10 }];
  const v = stockViolations(lines, products);
  assert.equal(v.length, 1);
  assert.equal(v[0].productId, 'a');
  assert.equal(v[0].available, 1);
});

check('sale reduces stock, return restores it exactly', () => {
  const products = [{ id: 'a', stock: 10 }, { id: 'b', stock: 10 }, { id: 'c', stock: 7 }];
  const after = applySaleStock(products, lines);
  assert.equal(after[0].stock, 8);
  assert.equal(after[1].stock, 7);
  assert.equal(after[2].stock, 7);
  assert.deepEqual(reverseSaleStock(after, lines), products);
});

check('purchase increases stock and updates cost', () => {
  const after = applyPurchaseStock([{ id: 'a', stock: 5, cost: 100 }], 'a', 20, 110);
  assert.equal(after[0].stock, 25);
  assert.equal(after[0].cost, 110);
});

check('customer due = opening + sale due - collections; return reverses due', () => {
  const customer = { id: 'c1', openingDue: 1000 };
  const sales = [
    { customerId: 'c1', status: 'completed', due: 3260 },
    { customerId: 'c1', status: 'returned', due: 500 },
    { customerId: 'c2', status: 'completed', due: 999 },
  ];
  const payments = [{ type: 'customer', partyId: 'c1', amount: 2000 }];
  assert.equal(customerDue(customer, sales, payments), 2260);
});

check('supplier due = opening + purchase due - payments', () => {
  const supplier = { id: 's1', openingDue: 5000 };
  const purchases = [{ supplierId: 's1', status: 'completed', due: 32500 }];
  const payments = [{ type: 'supplier', partyId: 's1', amount: 20000 }];
  assert.equal(supplierDue(supplier, purchases, payments), 17500);
});

check('report summary: revenue, COGS, gross, expenses, net', () => {
  const now = new Date();
  const sales = [{
    status: 'completed', date: now.toISOString(), total: 6260, paid: 3000,
    items: lines.map((l) => ({ ...l })),
  }, {
    status: 'returned', date: now.toISOString(), total: 5000, paid: 5000, items: [],
  }];
  const expenses = [{ date: now.toISOString(), amount: 300 }];
  const r = reportSummary(sales, expenses, 'today', now);
  assert.equal(r.orders, 1);
  assert.equal(r.revenue, 6260);
  assert.equal(r.cogs, 5760);
  assert.equal(r.grossProfit, 500);
  assert.equal(r.netProfit, 200);
  assert.equal(r.dueCreated, 3260);
});

check('seed data is internally consistent', () => {
  const s = seedState();
  assert.equal(s.products.length, 18);
  assert.equal(s.customers.length, 8);
  assert.equal(s.suppliers.length, 5);
  for (const sale of s.sales) {
    const t = cartTotals(sale.items, sale.discount);
    assert.equal(sale.total, t.total, sale.invoiceNo);
    assert.equal(sale.paid + sale.due, sale.total, sale.invoiceNo);
  }
  const days = last7Days(s.sales);
  assert.equal(days.length, 7);
  assert.ok(days.every((d) => d.revenue > 0), 'every one of last 7 days has sales');
  assert.ok(topProducts(s.sales, 'all', 3).length === 3);
});

check('CSV escaping', () => {
  assert.equal(toCSV([['a', 'b,c'], ['d"e', 5]]), 'a,"b,c"\n"d""e",5');
});

console.log(`\nAll ${passed} calculation tests passed.`);
