import React, { useMemo, useState } from 'react';
import { taka, cartTotals, paymentSplit, int } from '../lib/calc.js';
import { Icon, Empty } from '../components/ui.jsx';

export default function Pos({ state, t, act, openInvoice, toast }) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [cart, setCart] = useState({}); // productId -> qty
  const [discount, setDiscount] = useState('');
  const [paid, setPaid] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [method, setMethod] = useState('Cash');
  const [error, setError] = useState('');
  const [cartOpen, setCartOpen] = useState(false);

  const categories = ['All', ...new Set(state.products.filter((p) => !p.archived).map((p) => p.category))];
  const visible = state.products.filter((p) =>
    !p.archived && (cat === 'All' || p.category === cat) &&
    (p.name + p.bn + p.sku).toLowerCase().includes(query.toLowerCase()));

  const lines = useMemo(() => Object.entries(cart)
    .map(([pid, qty]) => {
      const p = state.products.find((x) => x.id === pid);
      return p ? { productId: pid, name: p.name, category: p.category, qty, price: p.price, cost: p.cost, unit: p.unit, stock: p.stock } : null;
    }).filter(Boolean), [cart, state.products]);

  const totals = cartTotals(lines, int(discount));
  const paidVal = paid === '' ? totals.total : int(paid);
  const split = paymentSplit(totals.total, paidVal);
  const itemCount = lines.reduce((s, l) => s + l.qty, 0);

  const setQty = (p, qty) => {
    setError('');
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[p.id];
      else next[p.id] = Math.min(qty, p.stock);
      return next;
    });
  };

  const complete = () => {
    if (!lines.length) { setError('Cart is empty. Add at least one product.'); return; }
    if (split.due > 0 && !customerId) { setError('Partial payment needs a customer — due cannot stay on a walk-in sale. Select a customer or take full payment.'); return; }
    const result = act.completeSale({ lines, discount: int(discount), customerId: customerId || null, paid: paidVal, method });
    if (result.error) { setError(result.error); return; }
    setCart({}); setDiscount(''); setPaid(''); setCustomerId(''); setError(''); setCartOpen(false);
    toast(`Sale ${result.sale.invoiceNo} completed · ${taka(result.sale.total)}${result.sale.due ? ` · due ${taka(result.sale.due)}` : ''}`);
    openInvoice(result.sale);
  };

  const cartPanel = (
    <>
      <div className="px-5 py-4 hero-green flex items-center justify-between !rounded-none">
        <h2 className="font-extrabold flex items-center gap-2 text-[16px]"><Icon name="pos" size={20} /> {t.cart}</h2>
        <span className="glass-chip rounded-full px-3 py-1 text-[12.5px] font-bold">{itemCount} {t.items}</span>
      </div>
      <div className="p-4 sm:p-5 space-y-4">
        {lines.length === 0 ? <Empty text="Cart is empty. Tap a product to start billing." icon="pos" /> : (
          <ul>
            {lines.map((l) => {
              const p = state.products.find((x) => x.id === l.productId);
              return (
                <li key={l.productId} className="list-row !px-0">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[14px] truncate">{l.name}</p>
                    <p className="text-[12.5px] text-muted money">{taka(l.price)} / {l.unit}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-paper rounded-full p-1">
                    <button className="icon-btn !w-10 !h-10 !rounded-full !border-0" aria-label="Decrease" onClick={() => setQty(p, l.qty - 1)}><Icon name="minus" size={15} /></button>
                    <span className="w-7 text-center font-extrabold num">{l.qty}</span>
                    <button className="icon-btn !w-10 !h-10 !rounded-full !border-0" aria-label="Increase" disabled={l.qty >= l.stock} onClick={() => setQty(p, l.qty + 1)}><Icon name="plus" size={15} /></button>
                  </div>
                  <span className="money font-extrabold text-[14px] w-[80px] text-right">{taka(l.qty * l.price)}</span>
                </li>
              );
            })}
          </ul>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="lbl">Customer</label>
            <select className="input" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">{t.walkIn}</option>
              {state.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="lbl">{t.discount} (৳)</label>
            <input className="input num" inputMode="numeric" type="number" min="0" placeholder="0"
              value={discount} onChange={(e) => setDiscount(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="lbl">Payment method</label>
          <div className="flex gap-2">
            {['Cash', 'bKash', 'Bank'].map((m) => (
              <button key={m} className={`chip flex-1 justify-center !min-h-[48px] ${method === m ? 'chip-on' : ''}`} onClick={() => setMethod(m)}>{m}</button>
            ))}
          </div>
        </div>

        <div>
          <label className="lbl">{t.paidNow} (৳) — less than total creates due</label>
          <div className="flex gap-2">
            <input className="input num" inputMode="numeric" type="number" min="0" placeholder={String(totals.total)}
              value={paid} onChange={(e) => setPaid(e.target.value)} />
            <button className="btn btn-ghost shrink-0" onClick={() => setPaid(String(totals.total))}>Full</button>
            <button className="btn btn-ghost shrink-0" onClick={() => setPaid(String(Math.floor(totals.total / 2)))}>Half</button>
          </div>
        </div>

        <div className="bg-paper rounded-[18px] p-4 space-y-1.5 text-[14px]">
          <div className="flex justify-between"><span className="text-muted font-semibold">{t.subtotal}</span><span className="money font-bold">{taka(totals.subtotal)}</span></div>
          {totals.discount > 0 && <div className="flex justify-between"><span className="text-muted font-semibold">{t.discount}</span><span className="money">− {taka(totals.discount)}</span></div>}
          <div className="flex justify-between font-extrabold text-[18px] border-t border-line pt-2"><span>{t.total}</span><span className="money">{taka(totals.total)}</span></div>
          <div className="flex justify-between"><span className="text-muted font-semibold">{t.paidNow}</span><span className="money">{taka(split.paid)}</span></div>
          <div className="flex justify-between font-bold"><span className={split.due ? 'text-warn' : 'text-muted'}>{t.due}</span><span className={`money ${split.due ? 'text-warn' : ''}`}>{taka(split.due)}</span></div>
        </div>

        {error && <p className="text-[13.5px] font-bold text-danger bg-danger-bg rounded-2xl px-4 py-3" role="alert">{error}</p>}
        <button className="btn btn-primary w-full !min-h-[56px] !text-[16px] !rounded-[16px]" onClick={complete} disabled={!lines.length}>
          <Icon name="check" size={20} /> {t.completeSale} · <span className="money">{taka(totals.total)}</span>
        </button>
        <p className="text-[12px] text-muted text-center">Stock, due, dashboard and reports update immediately after the sale.</p>
      </div>
    </>
  );

  return (
    <div className="grid lg:grid-cols-5 gap-4 items-start">
      <section className="lg:col-span-3">
        <div className="toolbar-sticky space-y-2.5">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"><Icon name="search" size={19} /></span>
            <input className="input !pl-11 !rounded-full shadow-sm" placeholder={`${t.search} product, SKU, বাংলা নাম…`} value={query}
              onChange={(e) => setQuery(e.target.value)} aria-label="Search products" enterKeyHint="search" />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
            {categories.map((c) => (
              <button key={c} className={`chip ${cat === c ? 'chip-on' : ''}`} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? <div className="card mt-3"><Empty text="No product matches this search. Try another name or category." icon="search" /></div> : (
          <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] md:grid-cols-3 gap-3 mt-3 pb-20 lg:pb-0">
            {visible.map((p, i) => {
              const inCart = cart[p.id] || 0;
              const out = p.stock === 0;
              return (
                <div key={p.id} className={`card card-hover p-3.5 flex flex-col rise ${inCart ? '!border-accent ring-2 ring-accent/25' : ''}`}
                  style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="avatar !w-11 !h-11 !rounded-[14px] text-[15px]">{p.bn?.slice(0, 1) || p.name.slice(0, 1)}</span>
                    <span className={`badge ${out ? 'badge-danger' : p.stock <= p.reorder ? 'badge-warn' : 'badge-ok'}`}>
                      {out ? 'Out of stock' : `${p.stock} ${p.unit}`}
                    </span>
                  </div>
                  <p className="font-extrabold text-[14px] leading-snug mt-2.5">{p.name}</p>
                  <p className="text-[12.5px] text-muted mt-0.5">{p.bn}</p>
                  <p className="text-[11.5px] text-muted mt-1 font-semibold">{p.sku} · {p.category}</p>
                  <p className="money font-extrabold text-[18px] mt-2">{taka(p.price)}</p>
                  {inCart === 0 ? (
                    <button className="btn btn-primary btn-sm w-full mt-3 !min-h-[48px] !rounded-[13px]" disabled={out} onClick={() => setQty(p, 1)}>
                      <Icon name="plus" size={17} /> Add to cart
                    </button>
                  ) : (
                    <div className="flex items-center justify-between mt-3 bg-tint rounded-[13px] p-1">
                      <button className="icon-btn !w-11 !h-11 !rounded-[11px]" aria-label="Decrease quantity" onClick={() => setQty(p, inCart - 1)}><Icon name="minus" size={16} /></button>
                      <span className="font-extrabold num text-[16px]">{inCart}</span>
                      <button className="icon-btn !w-11 !h-11 !rounded-[11px]" aria-label="Increase quantity" disabled={inCart >= p.stock} onClick={() => setQty(p, inCart + 1)}><Icon name="plus" size={16} /></button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Desktop cart column */}
      <section className="card lg:col-span-2 lg:sticky lg:top-[82px] overflow-hidden hidden lg:block">
        {cartPanel}
      </section>

      {/* Mobile cart bar */}
      {itemCount > 0 && !cartOpen && (
        <div className="cart-bar lg:hidden">
          <button onClick={() => setCartOpen(true)}
            className="w-full hero-green rounded-[20px] px-5 py-4 flex items-center gap-3 shadow-2xl shadow-pine/40 text-left active:scale-[.985] transition-transform">
            <span className="relative">
              <Icon name="pos" size={24} />
              <span className="absolute -top-2 -right-2.5 bg-[#FFD9A0] text-pine text-[11px] font-extrabold min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center num">{itemCount}</span>
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[12px] font-bold text-[#B9D2C2]">{t.cart} · {itemCount} {t.items}</span>
              <span className="money block font-extrabold text-[18px] leading-tight">{taka(totals.total)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-extrabold text-[14px]">Checkout <Icon name="arrow" size={17} /></span>
          </button>
        </div>
      )}

      {/* Mobile cart sheet */}
      {cartOpen && (
        <div className="sheet-backdrop lg:hidden" role="dialog" aria-modal="true" aria-label={t.cart}>
          <button aria-label="Close cart" className="absolute inset-0 bg-[#0B2E1F]/55 backdrop-blur-[2px]" onClick={() => setCartOpen(false)} />
          <div className="sheet overflow-hidden !p-0">
            <div className="sheet-handle" aria-hidden="true" />
            {cartPanel}
          </div>
        </div>
      )}
    </div>
  );
}
