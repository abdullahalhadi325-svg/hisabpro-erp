import React, { useEffect, useMemo, useState } from 'react';
import { T, PERMISSIONS, dataLayer } from './lib/data.js';
import {
  cartTotals, paymentSplit, stockViolations, applySaleStock, reverseSaleStock,
  applyPurchaseStock, int,
} from './lib/calc.js';
import { Icon, InvoiceSheet } from './components/ui.jsx';
import Dashboard from './views/Dashboard.jsx';
import Pos from './views/Pos.jsx';
import Products from './views/Products.jsx';
import Purchases from './views/Purchases.jsx';
import Customers from './views/Customers.jsx';
import Sales from './views/Sales.jsx';
import Expenses from './views/Expenses.jsx';
import Reports from './views/Reports.jsx';
import Settings from './views/Settings.jsx';

const NAV = [
  ['dashboard', 'dashboard'], ['pos', 'pos'], ['products', 'box'], ['purchases', 'truck'],
  ['customers', 'users'], ['sales', 'receipt'], ['expenses', 'wallet'], ['reports', 'chart'], ['settings', 'gear'],
];
const CREDIT_URL = 'https://abdullahalhadi.vercel.app';

function Credit({ dark = false, className = '' }) {
  return (
    <p className={`text-[12px] leading-relaxed ${dark ? 'text-[#B9D2C2]' : 'text-muted'} ${className}`}>
      Designed &amp; Developed by{' '}
      <a href={CREDIT_URL} target="_blank" rel="noreferrer"
        className={`font-bold underline decoration-dotted underline-offset-2 whitespace-nowrap ${dark ? 'text-white' : 'text-accent-dark'}`}>
        Abdullah Al Hadi
      </a>
    </p>
  );
}

export default function App() {
  const [state, setState] = useState(() => dataLayer.load());
  const [role, setRoleState] = useState(null);
  const [lang, setLang] = useState('en');
  const [module, setModule] = useState('dashboard');
  const [moreSheet, setMoreSheet] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [tourOpen, setTourOpen] = useState(false);
  const t = T[lang];
  const perm = role ? PERMISSIONS[role] : null;

  useEffect(() => { dataLayer.save(state); }, [state]);
  useEffect(() => {
    if (!toastMsg) return;
    const id = setTimeout(() => setToastMsg(null), 4200);
    return () => clearTimeout(id);
  }, [toastMsg]);

  const toast = (msg, isError = false) => setToastMsg({ msg, isError });
  const go = (m) => { if (perm.modules.includes(m)) { setModule(m); setMoreSheet(false); window.scrollTo({ top: 0 }); } };
  const setRole = (r) => {
    setRoleState(r);
    if (!PERMISSIONS[r].modules.includes(module)) setModule('dashboard');
    setMoreSheet(false);
    window.scrollTo({ top: 0 });
  };
  const openInvoice = (sale) => {
    setInvoice(sale);
    setState((s) => (s.tour.invoice ? s : { ...s, tour: { ...s.tour, invoice: true } }));
  };

  const act = useMemo(() => ({
    markTour: (key) => setState((s) => (s.tour[key] ? s : { ...s, tour: { ...s.tour, [key]: true } })),

    completeSale: ({ lines, discount, customerId, paid, method }) => {
      if (!perm?.modules.includes('pos')) return { error: 'This role cannot make sales.' };
      const violations = stockViolations(lines, state.products);
      if (violations.length) {
        const v = violations[0];
        return { error: `Not enough stock for ${v.name}: requested ${v.requested}, available ${v.available}.` };
      }
      const totals = cartTotals(lines, discount);
      const split = paymentSplit(totals.total, paid);
      if (split.due > 0 && !customerId) return { error: 'Partial payment needs a customer for the due.' };
      const invoiceNo = 'INV-' + (state.seq.invoice + 1);
      const customer = state.customers.find((c) => c.id === customerId);
      const sale = {
        id: 'sale-' + Date.now(), invoiceNo, date: new Date().toISOString(),
        customerId, customerName: customer ? customer.name : 'Walk-in customer',
        items: lines.map(({ productId, name, category, qty, price, cost }) => ({ productId, name, category, qty, price, cost })),
        subtotal: totals.subtotal, discount: totals.discount, total: totals.total,
        paid: split.paid, due: split.due, paymentMethod: method, status: 'completed',
        cashier: role[0].toUpperCase() + role.slice(1),
      };
      setState((s) => ({
        ...s,
        products: applySaleStock(s.products, lines),
        sales: [...s.sales, sale],
        seq: { ...s.seq, invoice: s.seq.invoice + 1 },
        tour: { ...s.tour, sale: true },
      }));
      return { sale };
    },

    returnSale: (saleId) => {
      if (!perm?.canReturn) return;
      setState((s) => {
        const sale = s.sales.find((x) => x.id === saleId);
        if (!sale || sale.status !== 'completed') return s;
        return {
          ...s,
          products: reverseSaleStock(s.products, sale.items),
          sales: s.sales.map((x) => (x.id === saleId ? { ...x, status: 'returned' } : x)),
        };
      });
    },

    saveProduct: (product, isNew) => {
      if (role === 'cashier') return;
      setState((s) => ({ ...s, products: isNew ? [...s.products, product] : s.products.map((p) => (p.id === product.id ? product : p)) }));
    },
    adjustStock: (id, delta) => {
      if (role === 'cashier') return;
      setState((s) => ({ ...s, products: s.products.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p)) }));
    },
    archiveProduct: (id, archived) => {
      if (!perm?.canDelete) return;
      setState((s) => ({ ...s, products: s.products.map((p) => (p.id === id ? { ...p, archived } : p)) }));
    },
    deleteProduct: (id) => {
      if (!perm?.canDelete) return;
      setState((s) => ({ ...s, products: s.products.filter((p) => p.id !== id) }));
    },

    addSupplier: (supplier) => setState((s) => ({ ...s, suppliers: [...s.suppliers, { ...supplier, id: 's' + Date.now() }] })),
    addPurchase: ({ supplierId, productId, qty, cost, paid }) => {
      const product = state.products.find((p) => p.id === productId);
      const total = qty * cost;
      const split = paymentSplit(total, paid);
      setState((s) => ({
        ...s,
        products: applyPurchaseStock(s.products, productId, qty, cost),
        purchases: [...s.purchases, {
          id: 'pur-' + Date.now(), date: new Date().toISOString(), supplierId, productId,
          productName: product?.name || '', qty, cost, total, paid: split.paid, due: split.due, status: 'completed',
        }],
        seq: { ...s.seq, purchase: s.seq.purchase + 1 },
      }));
      return split;
    },
    paySupplier: (supplierId, amount, method) => setState((s) => ({
      ...s,
      payments: [...s.payments, { id: 'pay-' + Date.now(), date: new Date().toISOString(), type: 'supplier', partyId: supplierId, amount, method, note: 'Supplier payment' }],
    })),

    addCustomer: (customer) => setState((s) => ({ ...s, customers: [...s.customers, { ...customer, id: 'c' + Date.now() }] })),
    collectDue: (customerId, amount, method) => setState((s) => ({
      ...s,
      payments: [...s.payments, { id: 'pay-' + Date.now(), date: new Date().toISOString(), type: 'customer', partyId: customerId, amount, method, note: 'Due collection' }],
      tour: { ...s.tour, due: true },
    })),

    addExpense: (expense) => setState((s) => ({ ...s, expenses: [...s.expenses, { ...expense, id: 'e' + Date.now(), date: new Date().toISOString() }] })),
    deleteExpense: (id) => { if (perm?.canDelete) setState((s) => ({ ...s, expenses: s.expenses.filter((e) => e.id !== id) })); },

    saveShop: (shop) => { if (role === 'owner') setState((s) => ({ ...s, shop })); },
    addStaff: (member) => { if (role === 'owner') setState((s) => ({ ...s, staff: [...s.staff, { ...member, id: 'st' + Date.now(), active: true }] })); },
    toggleStaff: (id) => { if (role === 'owner') setState((s) => ({ ...s, staff: s.staff.map((m) => (m.id === id ? { ...m, active: !m.active } : m)) })); },
    resetDemo: () => { setState(dataLayer.reset()); setInvoice(null); },
  }), [state, role, perm]);

  // ---------- Entry / role picker ----------
  if (!role) {
    return (
      <div className="min-h-dvh lg:grid lg:grid-cols-[1.05fr_1fr]">
        <section className="hero-green px-6 pt-8 pb-8 lg:p-14 flex flex-col justify-between gap-9">
          <div>
            <div className="flex items-center gap-3.5 rise">
              <span className="logo-tile w-[52px] h-[52px] rounded-[17px] flex items-center justify-center font-extrabold text-[23px]">হি</span>
              <div>
                <p className="font-extrabold text-[25px] leading-none tracking-tight">HisabPro <span className="text-[#7FE3AC]">ERP</span></p>
                <p className="text-[12.5px] text-[#B9D2C2] mt-1.5 font-semibold">POS · Inventory · Due ledger · Reports</p>
              </div>
              <span className="badge badge-warn ml-auto lg:!hidden">{t.concept}</span>
            </div>
            <h1 className="text-[32px] sm:text-[40px] lg:text-[48px] font-extrabold leading-[1.22] mt-7 lg:mt-14 max-w-[540px] rise rise-1">
              দোকানের পুরো হিসাব,<br /><span className="text-[#7FE3AC]">এক জায়গায়।</span>
            </h1>
            <p className="text-[#DCE9DF] mt-4 max-w-[510px] text-[15px] leading-relaxed rise rise-2">
              A working ERP concept for Bangladeshi shops and wholesalers: sell from POS, stock updates itself,
              customer due stays in the ledger, and profit reports come from real entries — not a static website.
            </p>
            <div className="hidden sm:flex flex-wrap gap-2 mt-7 rise rise-3">
              {['POS + partial due', 'Low-stock alerts', 'Customer ledger', 'Supplier due', 'Profit reports', 'CSV export'].map((f) => (
                <span key={f} className="glass-chip inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-bold">
                  <Icon name="check" size={13} /> {f}
                </span>
              ))}
            </div>
          </div>
          <div className="border-t border-white/15 pt-4 rise rise-4">
            <p className="text-[14px] text-[#B9D2C2]">Concept demo by <a href={CREDIT_URL} target="_blank" rel="noreferrer" className="font-extrabold text-white underline decoration-[#2FBF71] decoration-2 underline-offset-4">Abdullah Al Hadi</a></p>
            <p className="text-[12.5px] text-[#8FAF9B] mt-1">The shop inside ({state.shop.name}) is sample data, not a real business.</p>
          </div>
        </section>

        <section className="px-5 py-7 sm:px-8 lg:p-14 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-3">
            <span className="badge badge-warn !text-[12px] !px-3 !py-1.5 !hidden lg:!inline-flex">{t.concept} · Sample data</span>
            <span className="text-[12.5px] font-bold text-muted lg:hidden">Sample data · changes stay in this browser</span>
            <button className="chip !min-h-[44px]" onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}>{t.language}</button>
          </div>
          <h2 className="text-[26px] font-extrabold mt-5">{t.pickRole}</h2>
          <p className="text-muted text-[14px] mt-1.5">{t.noPassword}</p>
          <div className="space-y-3 mt-6">
            {[['owner', 'shield', t.owner, t.ownerDesc], ['manager', 'users', t.manager, t.managerDesc], ['cashier', 'pos', t.cashier, t.cashierDesc]].map(([r, icon, label, desc], i) => (
              <button key={r} onClick={() => setRole(r)}
                className={`card card-hover w-full text-left p-4 sm:p-5 flex items-center gap-4 rise rise-${i + 1}`}>
                <span className="icon-tile w-[54px] h-[54px] !rounded-[17px] shrink-0"><Icon name={icon} size={26} /></span>
                <span className="flex-1 min-w-0">
                  <span className="block font-extrabold text-[17px]">{label}</span>
                  <span className="block text-[13px] text-muted mt-0.5 leading-snug">{desc}</span>
                </span>
                <span className="w-10 h-10 rounded-full bg-tint text-accent-dark flex items-center justify-center shrink-0"><Icon name="arrow" size={18} /></span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 mt-7">
            <p className="text-[12.5px] text-muted hidden sm:block">Your changes save in this browser. Reset anytime.</p>
            <button className="chip !min-h-[44px] ml-auto" onClick={() => { act.resetDemo(); toast('Demo reset to sample data.'); }}>
              <Icon name="refresh" size={15} /> {t.resetDemo}
            </button>
          </div>
          <footer className="mt-8 pt-4 border-t border-line lg:hidden">
            <Credit />
          </footer>
        </section>
        {toastMsg && <Toast toastMsg={toastMsg} />}
      </div>
    );
  }

  // ---------- App shell ----------
  const navItems = NAV.filter(([m]) => perm.modules.includes(m));
  const tourSteps = [
    ['sale', t.tour1], ['stock', t.tour2], ['due', t.tour3], ['report', t.tour4], ['invoice', t.tour5],
  ];
  const tourDone = tourSteps.filter(([k]) => state.tour[k]).length;
  const viewProps = { state, t, lang, role, perm, act, go, toast, openInvoice, setRole };

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-6 pb-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <span className="logo-tile w-11 h-11 rounded-[14px] flex items-center justify-center font-extrabold text-[18px]">হি</span>
          <div className="min-w-0">
            <p className="font-extrabold leading-none text-[17px]">HisabPro <span className="text-[#7FE3AC]">ERP</span></p>
            <p className="text-[11.5px] text-[#B9D2C2] mt-1.5 leading-snug">{state.shop.name}<br />sample shop</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Main">
        {navItems.map(([m, icon]) => (
          <button key={m} onClick={() => go(m)}
            className={`w-full flex items-center gap-3 min-h-[50px] px-3.5 rounded-[14px] text-[14.5px] font-bold text-left transition-all ${
              module === m ? 'bg-white text-pine shadow-lg shadow-black/20' : 'text-[#DCE9DF] hover:bg-white/10 active:scale-[.98]'}`}>
            <Icon name={icon} size={19} /> {t[m]}
            {m === 'products' && state.products.some((p) => !p.archived && p.stock <= p.reorder) && (
              <span className="ml-auto badge badge-warn">{state.products.filter((p) => !p.archived && p.stock <= p.reorder).length}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="badge bg-white/12 text-white capitalize !py-1.5 !px-2.5">{role}</span>
          <button className="text-[12.5px] font-semibold text-[#B9D2C2] underline decoration-dotted underline-offset-2 min-h-[36px]"
            onClick={() => { setRoleState(null); setMoreSheet(false); }}>{t.switchRole}</button>
        </div>
        <Credit dark />
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh lg:flex">
      <aside className="hero-green hidden lg:block w-[264px] shrink-0 text-white sticky top-0 h-dvh">{sidebar}</aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-paper/85 backdrop-blur-xl border-b border-line/70">
          <div className="flex items-center gap-2.5 px-4 lg:px-8 min-h-[58px] lg:min-h-[66px] max-w-[1320px] mx-auto w-full">
            <span className="logo-tile w-9 h-9 rounded-[11px] flex items-center justify-center font-extrabold text-[15px] lg:hidden">হি</span>
            <div className="flex-1 min-w-0">
              <h1 className="font-extrabold text-[17px] lg:text-[20px] leading-tight truncate">{t[module]}</h1>
              <p className="text-[11.5px] text-muted truncate">{state.shop.name}</p>
            </div>
            <span className="badge badge-warn !hidden md:!inline-flex">Sample data</span>
            <button className="chip !min-h-[42px]" onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}>{t.language}</button>
            <button className="icon-btn !w-[42px] !h-[42px] !rounded-full" aria-label={t.resetDemo} title={t.resetDemo}
              onClick={() => { act.resetDemo(); toast('Demo reset to sample data.'); }}>
              <Icon name="refresh" size={17} />
            </button>
          </div>
        </header>

        <main className="px-4 lg:px-8 py-4 lg:py-7 pb-[104px] lg:pb-10 max-w-[1320px] mx-auto w-full">
          {module === 'dashboard' && (
            <section className="card !rounded-[18px] mb-4 overflow-hidden rise">
              <button className="w-full flex items-center gap-3 px-4 py-3 text-left min-h-[54px]" onClick={() => setTourOpen(!tourOpen)} aria-expanded={tourOpen}>
                <span className="icon-tile w-9 h-9 !rounded-xl shrink-0"><Icon name="spark" size={17} /></span>
                <span className="flex-1 min-w-0">
                  <span className="block font-extrabold text-[14px]">{t.tour} · {tourDone}/5{tourDone === 5 ? ' · complete' : ''}</span>
                  <span className="block h-1.5 rounded-full bg-[#EFE9DA] mt-1.5 overflow-hidden">
                    <span className="block h-full bg-accent rounded-full transition-all duration-300" style={{ width: `${tourDone * 20}%` }} />
                  </span>
                </span>
                <span className={`text-muted transition-transform duration-200 ${tourOpen ? 'rotate-180' : ''}`}><Icon name="chevD" size={19} /></span>
              </button>
              {tourOpen && (
                <ol className="px-4 pb-4 grid sm:grid-cols-2 xl:grid-cols-5 gap-2">
                  {tourSteps.map(([key, label], i) => (
                    <li key={key} className={`flex gap-2 text-[12.5px] font-semibold rounded-xl px-3 py-2.5 ${state.tour[key] ? 'bg-tint text-accent-dark' : 'bg-paper text-muted'}`}>
                      <span className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[11px] font-extrabold ${state.tour[key] ? 'bg-accent text-white' : 'bg-white border border-line'}`}>
                        {state.tour[key] ? <Icon name="check" size={11} /> : i + 1}
                      </span>
                      <span>{label}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}

          {module === 'dashboard' && <Dashboard {...viewProps} />}
          {module === 'pos' && <Pos {...viewProps} />}
          {module === 'products' && <Products {...viewProps} />}
          {module === 'purchases' && <Purchases {...viewProps} />}
          {module === 'customers' && <Customers {...viewProps} />}
          {module === 'sales' && <Sales {...viewProps} />}
          {module === 'expenses' && <Expenses {...viewProps} />}
          {module === 'reports' && <Reports {...viewProps} />}
          {module === 'settings' && <Settings {...viewProps} />}

          <footer className="lg:hidden mt-8 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-2">
            <Credit />
            <span className="badge badge-warn">{t.concept} · Sample data</span>
          </footer>
        </main>
      </div>

      <nav className="bottom-nav lg:hidden" aria-label="Mobile">
        <div className="grid grid-cols-5 px-1">
          {[['dashboard', 'home'], ['products', 'box']].map(([m, icon]) => (
            <button key={m} onClick={() => go(m)} aria-current={module === m ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-extrabold ${module === m ? 'text-accent-dark' : 'text-muted'}`}>
              <Icon name={icon} size={22} />{t[m].split(' ')[0]}
              <span className={`w-1.5 h-1.5 rounded-full ${module === m ? 'bg-accent' : 'bg-transparent'}`} />
            </button>
          ))}
          <div className="flex flex-col items-center justify-start">
            <button className="nav-fab" onClick={() => go('pos')} aria-label={t.pos}><Icon name="pos" size={25} /></button>
            <span className={`text-[11px] font-extrabold mt-1 ${module === 'pos' ? 'text-accent-dark' : 'text-muted'}`}>POS</span>
          </div>
          <button onClick={() => go('customers')} aria-current={module === 'customers' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-extrabold ${module === 'customers' ? 'text-accent-dark' : 'text-muted'}`}>
            <Icon name="users" size={22} />{t.customers.split(' ')[0]}
            <span className={`w-1.5 h-1.5 rounded-full ${module === 'customers' ? 'bg-accent' : 'bg-transparent'}`} />
          </button>
          <button onClick={() => setMoreSheet(true)}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-extrabold ${['purchases','sales','expenses','reports','settings'].includes(module) ? 'text-accent-dark' : 'text-muted'}`}>
            <Icon name="dots" size={22} />More
            <span className={`w-1.5 h-1.5 rounded-full ${['purchases','sales','expenses','reports','settings'].includes(module) ? 'bg-accent' : 'bg-transparent'}`} />
          </button>
        </div>
      </nav>

      {moreSheet && (
        <div className="sheet-backdrop lg:hidden" role="dialog" aria-modal="true" aria-label="More modules">
          <button aria-label="Close" className="absolute inset-0 bg-[#0B2E1F]/55 backdrop-blur-[2px]" onClick={() => setMoreSheet(false)} />
          <div className="sheet">
            <div className="sheet-handle" aria-hidden="true" />
            <div className="sheet-head">
              <div>
                <h3 className="font-extrabold text-[17px]">{state.shop.name}</h3>
                <p className="text-[12px] text-muted capitalize">{role} · {t.concept} · Sample data</p>
              </div>
              <button className="icon-btn !w-11 !h-11 !rounded-full" onClick={() => setMoreSheet(false)} aria-label="Close"><Icon name="x" size={18} /></button>
            </div>
            <div className="px-5 py-4">
              <div className="grid grid-cols-3 gap-2.5">
                {navItems.filter(([m]) => !['dashboard','pos','products','customers'].includes(m)).map(([m, icon]) => (
                  <button key={m} onClick={() => go(m)}
                    className={`flex flex-col items-center justify-center gap-2 min-h-[92px] rounded-[18px] border-[1.5px] px-2 text-[12.5px] font-extrabold text-center transition-all active:scale-[.96] ${
                      module === m ? 'bg-tint border-accent text-accent-dark' : 'bg-white border-line text-ink'}`}>
                    <span className="icon-tile w-11 h-11"><Icon name={icon} size={21} /></span>
                    {t[m]}
                  </button>
                ))}
              </div>
              <button className="btn btn-ghost w-full mt-4" onClick={() => { setRoleState(null); setMoreSheet(false); }}>
                <Icon name="refresh" size={17} /> {t.switchRole} (<span className="capitalize">{role}</span>)
              </button>
              <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-2">
                <Credit />
                <span className="badge badge-warn">{t.concept}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {invoice && <InvoiceSheet sale={invoice} shop={state.shop} t={t} onClose={() => setInvoice(null)} />}
      {toastMsg && <Toast toastMsg={toastMsg} />}
    </div>
  );
}

function Toast({ toastMsg }) {
  return (
    <div className="fixed bottom-[92px] lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-md toast" role="status">
      <p className={`flex items-center gap-2.5 rounded-xl px-4 py-3.5 text-[13.5px] font-semibold shadow-lg ${toastMsg.isError ? 'bg-danger text-white' : 'bg-pine text-white'}`}>
        <Icon name={toastMsg.isError ? 'alert' : 'check'} size={18} /> {toastMsg.msg}
      </p>
    </div>
  );
}
