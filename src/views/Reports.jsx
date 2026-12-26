import React, { useEffect, useState } from 'react';
import {
  taka, reportSummary, topProducts, categorySales, customerDue, supplierDue, toCSV, inRange,
} from '../lib/calc.js';
import { Icon, Stat, Empty } from '../components/ui.jsx';

const PRESETS = [['today', 'Today'], ['7d', 'Last 7 days'], ['month', 'This month'], ['all', 'All time']];

export default function Reports({ state, t, act, toast }) {
  const [preset, setPreset] = useState('7d');
  useEffect(() => { act.markTour('report'); }, []);

  const r = reportSummary(state.sales, state.expenses, preset);
  const top = topProducts(state.sales, preset, 8);
  const cats = categorySales(state.sales, preset);
  const custDue = state.customers.reduce((s, c) => s + customerDue(c, state.sales, state.payments), 0);
  const suppDue = state.suppliers.reduce((s, x) => s + supplierDue(x, state.purchases, state.payments), 0);
  const stockValue = state.products.filter((p) => !p.archived).reduce((s, p) => s + p.stock * p.cost, 0);
  const maxCat = Math.max(...cats.map((c) => c.revenue), 1);

  const exportCSV = () => {
    const rows = [
      ['HisabPro ERP report', PRESETS.find(([v]) => v === preset)[1], 'Sample data'],
      [],
      ['Metric', 'Amount (BDT)'],
      ['Revenue', r.revenue], ['COGS', r.cogs], ['Gross profit', r.grossProfit],
      ['Expenses', r.expenses], ['Net profit', r.netProfit],
      ['Collected', r.collected], ['Due created in period', r.dueCreated],
      ['Customer due (current)', custDue], ['Supplier due (current)', suppDue],
      ['Stock value at cost (current)', stockValue],
      [],
      ['Top products', 'Qty sold', 'Revenue (BDT)'],
      ...top.map((p) => [p.name, p.qty, p.revenue]),
      [],
      ['Category', 'Revenue (BDT)'],
      ...cats.map((c) => [c.category, c.revenue]),
      [],
      ['Invoice', 'Date', 'Customer', 'Total', 'Paid', 'Due', 'Status'],
      ...state.sales.filter((s) => inRange(s.date, preset))
        .map((s) => [s.invoiceNo, new Date(s.date).toISOString().slice(0, 10), s.customerName, s.total, s.paid, s.due, s.status]),
    ];
    const blob = new Blob(['\ufeff' + toCSV(rows)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `hisabpro-report-${preset}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Report CSV downloaded.');
  };

  return (
    <div className="space-y-4">
      <div className="toolbar-sticky flex flex-wrap gap-2 items-center">
        <div className="flex gap-2 flex-wrap flex-1">
          {PRESETS.map(([v, label]) => (
            <button key={v} className={`chip !min-h-[44px] ${preset === v ? 'chip-on' : ''}`} onClick={() => setPreset(v)}>{label}</button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={exportCSV}><Icon name="download" size={17} /> Export CSV</button>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <Stat label="Revenue" value={taka(r.revenue)} sub={`${r.orders} invoices`} icon="receipt" />
        <Stat label="Gross profit" value={taka(r.grossProfit)} sub={`COGS ${taka(r.cogs)}`} icon="chart" />
        <Stat label="Expenses" value={taka(r.expenses)} sub="In selected period" icon="wallet" />
        <Stat label="Net profit" value={taka(r.netProfit)} sub={r.revenue ? `Margin ${Math.round((r.netProfit / r.revenue) * 100)}% of revenue` : 'No sales in period'} icon="cash" tone="text-accent-dark" />
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <Stat label="Collected" value={taka(r.collected)} sub="Cash/bKash/Bank received" />
        <Stat label="Due created" value={taka(r.dueCreated)} sub="Unpaid part of period sales" tone="text-warn" />
        <Stat label="Customer due (now)" value={taka(custDue)} sub="All customers, current" tone="text-warn" />
        <Stat label="Supplier due (now)" value={taka(suppDue)} sub={`Stock value at cost ${taka(stockValue)}`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="card overflow-hidden">
          <h2 className="font-extrabold text-[15.5px] px-4 sm:px-5 pt-4">{t.topProducts}</h2>
          {top.length === 0 ? <Empty text="No sales in this period." /> : (
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>#</th><th>Product</th><th className="text-right">Qty</th><th className="text-right">Revenue</th></tr></thead>
                <tbody>
                  {top.map((p, i) => (
                    <tr key={p.productId}>
                      <td className="num text-muted">{i + 1}</td>
                      <td className="font-semibold">{p.name}</td>
                      <td className="num text-right">{p.qty}</td>
                      <td className="num text-right font-semibold">{taka(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="font-extrabold text-[15.5px] mb-3">Sales by category</h2>
          {cats.length === 0 ? <Empty text="No sales in this period." /> : (
            <ul className="space-y-3">
              {cats.map((c) => (
                <li key={c.category}>
                  <div className="flex justify-between text-[13.5px] mb-1">
                    <span className="font-semibold">{c.category}</span>
                    <span className="money font-bold">{taka(c.revenue)}</span>
                  </div>
                  <div className="h-3 rounded-full bg-[#EFE9DA] overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-bright transition-all duration-500" style={{ width: `${Math.max(3, (c.revenue / maxCat) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[12.5px] text-muted mt-4">Returned invoices are excluded from every figure above. Sample data.</p>
        </section>
      </div>
    </div>
  );
}
