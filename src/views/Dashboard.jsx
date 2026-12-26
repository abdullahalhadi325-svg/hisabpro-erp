import React from 'react';
import { taka, isToday, isLowStock, customerDue, reportSummary, last7Days, topProducts } from '../lib/calc.js';
import { Stat, BarChart, Empty, fmtDate, Icon } from '../components/ui.jsx';

export default function Dashboard({ state, t, perm, go, openInvoice }) {
  const todaySales = state.sales.filter((s) => s.status === 'completed' && isToday(s.date));
  const todayTotal = todaySales.reduce((s, x) => s + x.total, 0);
  const dueTotal = state.customers.reduce((s, c) => s + customerDue(c, state.sales, state.payments), 0);
  const low = state.products.filter(isLowStock).sort((a, b) => a.stock - b.stock);
  const week = reportSummary(state.sales, state.expenses, '7d');
  const top = topProducts(state.sales, '7d', 5);
  const recent = [...state.sales].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);

  const quick = [
    ['pos', 'pos', 'New sale'],
    ['customers', 'cash', t.collectDue],
    ['products', 'box', 'Products'],
    ...(perm.modules.includes('expenses') ? [['expenses', 'wallet', 'Expense']] : [['sales', 'receipt', t.sales]]),
  ];

  return (
    <div className="space-y-4">
      {/* Hero: today's money at a glance */}
      <section className="hero-green rounded-[26px] p-5 sm:p-7 shadow-xl shadow-pine/25 rise">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-bold text-[#B9D2C2]">{t.todaySales}</p>
            <p className="money text-[38px] sm:text-[44px] leading-none font-extrabold mt-1.5">{taka(todayTotal)}</p>
            <p className="text-[13px] text-[#B9D2C2] mt-2 font-semibold">{todaySales.length} invoices today · {state.shop.name}</p>
          </div>
          <span className="badge badge-warn shrink-0">Sample data</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5 mt-5">
          <div className="glass-chip rounded-2xl px-3.5 py-3">
            <p className="text-[11px] font-bold text-[#B9D2C2]">{t.totalDue}</p>
            <p className="money font-extrabold text-[16px] sm:text-[18px] mt-0.5 text-[#FFD9A0]">{taka(dueTotal)}</p>
          </div>
          <div className="glass-chip rounded-2xl px-3.5 py-3">
            <p className="text-[11px] font-bold text-[#B9D2C2]">{perm.seeProfit ? t.profit7 : 'Invoices (7 days)'}</p>
            <p className="money font-extrabold text-[16px] sm:text-[18px] mt-0.5 text-[#7FE3AC]">
              {perm.seeProfit ? taka(week.netProfit) : week.orders}
            </p>
          </div>
          <div className="glass-chip rounded-2xl px-3.5 py-3">
            <p className="text-[11px] font-bold text-[#B9D2C2]">{t.lowStock}</p>
            <p className="money font-extrabold text-[16px] sm:text-[18px] mt-0.5">{low.length} items</p>
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <div className="grid grid-cols-4 gap-2.5 rise rise-1">
        {quick.map(([m, icon, label]) => (
          <button key={m + label} onClick={() => go(m)}
            className="card card-hover flex flex-col items-center justify-center gap-2 min-h-[86px] px-1.5 py-3 text-[12px] font-extrabold text-center">
            <span className="icon-tile w-11 h-11"><Icon name={icon} size={21} /></span>
            <span className="leading-tight">{label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 rise rise-2">
        <Stat label={t.totalDue} value={taka(dueTotal)} sub="All customers combined" icon="wallet" tone="text-warn" />
        <Stat label={t.lowStock} value={low.length} sub={low.length ? 'Needs reorder soon' : 'Stock looks healthy'} icon="alert" tone={low.length ? 'text-danger' : ''} />
        {perm.seeProfit
          ? <Stat label={t.profit7} value={taka(week.netProfit)} sub={`Revenue ${taka(week.revenue)} · Expense ${taka(week.expenses)}`} icon="chart" tone="text-accent-dark" />
          : <Stat label="Invoices (7 days)" value={week.orders} sub={`Collected ${taka(week.collected)}`} icon="receipt" />}
        <Stat label="Collected (7 days)" value={taka(week.collected)} sub="Cash / bKash / Bank received" icon="cash" tone="text-accent-dark" />
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        <section className="card p-4 sm:p-5 lg:col-span-3 rise rise-2">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h2 className="font-extrabold text-[15.5px]">{t.salesChart}</h2>
            <span className="badge badge-ok">Sample data</span>
          </div>
          <BarChart days={last7Days(state.sales)} />
        </section>

        <section className="card p-4 sm:p-5 lg:col-span-2 rise rise-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-extrabold text-[15.5px]">Low stock alert</h2>
            <button className="text-[13px] font-bold text-accent-dark min-h-[44px] px-2 inline-flex items-center gap-1" onClick={() => go('products')}>
              {t.viewAll} <Icon name="arrow" size={14} />
            </button>
          </div>
          {low.length === 0 ? <Empty text="No low-stock items. Stock looks healthy." icon="check" /> : (
            <ul>
              {low.slice(0, 6).map((p) => (
                <li key={p.id} className="list-row !px-0">
                  <span className="avatar !w-11 !h-11 !rounded-[14px] !bg-warn-bg !text-warn"><Icon name="alert" size={19} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[13.5px] truncate">{p.name}</p>
                    <p className="text-[12px] text-muted">{p.sku} · reorder at {p.reorder} {p.unit}</p>
                  </div>
                  <span className={`badge ${p.stock === 0 ? 'badge-danger' : 'badge-warn'}`}>{p.stock} {p.unit} left</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        <section className="card lg:col-span-3 overflow-hidden rise rise-3">
          <div className="flex items-center justify-between gap-2 px-4 sm:px-5 pt-4">
            <h2 className="font-extrabold text-[15.5px]">{t.recentSales}</h2>
            <button className="text-[13px] font-bold text-accent-dark min-h-[44px] px-2 inline-flex items-center gap-1" onClick={() => go('sales')}>
              {t.viewAll} <Icon name="arrow" size={14} />
            </button>
          </div>
          <ul className="pb-2">
            {recent.map((s) => (
              <li key={s.id}>
                <button className="list-row w-full text-left active:bg-paper transition-colors" onClick={() => openInvoice(s)}>
                  <span className="avatar !w-11 !h-11 !rounded-[14px]"><Icon name="receipt" size={19} /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-bold text-[14px] truncate">
                      {s.customerName}
                      {s.status === 'returned' && <> <span className="badge badge-danger">Returned</span></>}
                    </span>
                    <span className="block text-[12px] text-muted">{s.invoiceNo} · {fmtDate(s.date)}</span>
                  </span>
                  <span className="text-right shrink-0">
                    <span className="money block font-extrabold text-[14.5px]">{taka(s.total)}</span>
                    {s.due > 0 && s.status === 'completed'
                      ? <span className="money block text-[12px] font-bold text-warn">due {taka(s.due)}</span>
                      : <span className="block text-[12px] font-semibold text-accent-dark">paid</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-4 sm:p-5 lg:col-span-2 rise rise-4">
          <h2 className="font-extrabold text-[15.5px] mb-1">{t.topProducts} <span className="text-muted font-semibold text-[12.5px]">(7 days)</span></h2>
          {top.length === 0 ? <Empty text="No sales yet. Make the first sale from POS." icon="pos" /> : (
            <ul>
              {top.map((p, i) => (
                <li key={p.productId} className="list-row !px-0">
                  <span className={`w-8 h-8 shrink-0 rounded-[10px] font-extrabold text-[13px] flex items-center justify-center ${i === 0 ? 'logo-tile' : 'bg-tint text-accent-dark'}`}>{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[13.5px] truncate">{p.name}</p>
                    <p className="text-[12px] text-muted">{p.qty} sold</p>
                  </div>
                  <span className="money font-extrabold text-[13.5px]">{taka(p.revenue)}</span>
                </li>
              ))}
            </ul>
          )}
          <button className="btn btn-primary w-full mt-3 !min-h-[54px]" onClick={() => go('pos')}><Icon name="pos" size={19} /> {t.pos}</button>
        </section>
      </div>
    </div>
  );
}
