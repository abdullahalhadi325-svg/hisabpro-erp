// HisabPro core calculations — pure functions, integer taka everywhere.
// Tested by tests/calc.test.mjs (node tests/calc.test.mjs).

export const taka = (n) => '৳' + Math.round(Number(n) || 0).toLocaleString('en-IN');
export const num = (n) => Math.round(Number(n) || 0).toLocaleString('en-IN');
export const int = (v) => Math.max(0, Math.round(Number(v) || 0));

// Cart lines: { productId, name, category, qty, price, cost }
export function cartTotals(lines, discount = 0) {
  const subtotal = lines.reduce((s, l) => s + int(l.qty) * int(l.price), 0);
  const cogs = lines.reduce((s, l) => s + int(l.qty) * int(l.cost), 0);
  const disc = Math.min(int(discount), subtotal);
  return { subtotal, discount: disc, total: subtotal - disc, cogs, grossProfit: subtotal - disc - cogs };
}

export function paymentSplit(total, paid) {
  const p = Math.min(int(paid), int(total));
  return { paid: p, due: int(total) - p };
}

// Returns list of {productId, name, requested, available} for lines exceeding stock.
export function stockViolations(lines, products) {
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  return lines
    .filter((l) => !byId[l.productId] || int(l.qty) > byId[l.productId].stock)
    .map((l) => ({ productId: l.productId, name: l.name, requested: int(l.qty), available: byId[l.productId]?.stock ?? 0 }));
}

export function applySaleStock(products, lines) {
  const qty = Object.fromEntries(lines.map((l) => [l.productId, int(l.qty)]));
  return products.map((p) => (qty[p.id] ? { ...p, stock: p.stock - qty[p.id] } : p));
}

export function reverseSaleStock(products, lines) {
  const qty = Object.fromEntries(lines.map((l) => [l.productId, int(l.qty)]));
  return products.map((p) => (qty[p.id] ? { ...p, stock: p.stock + qty[p.id] } : p));
}

export function applyPurchaseStock(products, productId, qty, newCost) {
  return products.map((p) =>
    p.id === productId ? { ...p, stock: p.stock + int(qty), cost: newCost != null ? int(newCost) : p.cost } : p,
  );
}

// Due is always derived, never stored: opening + active sale dues - collected payments.
// A returned sale drops out automatically, which reverses its due.
export function customerDue(customer, sales, payments) {
  const saleDue = sales
    .filter((s) => s.customerId === customer.id && s.status === 'completed')
    .reduce((sum, s) => sum + s.due, 0);
  const collected = payments
    .filter((p) => p.type === 'customer' && p.partyId === customer.id)
    .reduce((sum, p) => sum + p.amount, 0);
  return customer.openingDue + saleDue - collected;
}

export function supplierDue(supplier, purchases, payments) {
  const purchaseDue = purchases
    .filter((p) => p.supplierId === supplier.id && p.status === 'completed')
    .reduce((sum, p) => sum + p.due, 0);
  const paid = payments
    .filter((p) => p.type === 'supplier' && p.partyId === supplier.id)
    .reduce((sum, p) => sum + p.amount, 0);
  return supplier.openingDue + purchaseDue - paid;
}

export const isLowStock = (p) => !p.archived && p.stock <= p.reorder;

// --- date ranges ---
export function rangeStart(preset, now = new Date()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  if (preset === 'today') return d;
  if (preset === '7d') { d.setDate(d.getDate() - 6); return d; }
  if (preset === 'month') { d.setDate(1); return d; }
  return new Date(0); // all
}
export const inRange = (iso, preset, now = new Date()) => new Date(iso) >= rangeStart(preset, now);
export const isToday = (iso, now = new Date()) => inRange(iso, 'today', now);

export function reportSummary(sales, expenses, preset, now = new Date()) {
  const active = sales.filter((s) => s.status === 'completed' && inRange(s.date, preset, now));
  const revenue = active.reduce((s, x) => s + x.total, 0);
  const cogs = active.reduce((s, x) => s + x.items.reduce((a, l) => a + l.qty * l.cost, 0), 0);
  const collected = active.reduce((s, x) => s + x.paid, 0);
  const exp = expenses.filter((e) => inRange(e.date, preset, now)).reduce((s, e) => s + e.amount, 0);
  return {
    orders: active.length,
    revenue,
    cogs,
    grossProfit: revenue - cogs,
    expenses: exp,
    netProfit: revenue - cogs - exp,
    collected,
    dueCreated: revenue - collected,
  };
}

export function topProducts(sales, preset = 'all', limit = 5, now = new Date()) {
  const map = {};
  sales
    .filter((s) => s.status === 'completed' && inRange(s.date, preset, now))
    .forEach((s) => s.items.forEach((l) => {
      map[l.productId] ??= { productId: l.productId, name: l.name, qty: 0, revenue: 0 };
      map[l.productId].qty += l.qty;
      map[l.productId].revenue += l.qty * l.price;
    }));
  return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export function categorySales(sales, preset = 'all', now = new Date()) {
  const map = {};
  sales
    .filter((s) => s.status === 'completed' && inRange(s.date, preset, now))
    .forEach((s) => s.items.forEach((l) => { map[l.category] = (map[l.category] || 0) + l.qty * l.price; }));
  return Object.entries(map).map(([category, revenue]) => ({ category, revenue })).sort((a, b) => b.revenue - a.revenue);
}

// Last 7 days revenue buckets, oldest first, computed from sales data.
export function last7Days(sales, now = new Date()) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const revenue = sales
      .filter((s) => s.status === 'completed' && new Date(s.date) >= d && new Date(s.date) < next)
      .reduce((sum, s) => sum + s.total, 0);
    days.push({ date: d, revenue });
  }
  return days;
}

export function toCSV(rows) {
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
  };
  return rows.map((r) => r.map(esc).join(',')).join('\n');
}
