import React, { useState } from 'react';
import { taka, supplierDue, int, paymentSplit } from '../lib/calc.js';
import { Icon, Modal, Field, Empty, fmtDate } from '../components/ui.jsx';

export default function Purchases({ state, t, act, toast }) {
  const [supplierForm, setSupplierForm] = useState(null);
  const [purchaseForm, setPurchaseForm] = useState(null);
  const [paying, setPaying] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Bank');

  const pf = purchaseForm || {};
  const pfProduct = state.products.find((p) => p.id === pf.productId);
  const pfTotal = int(pf.qty) * int(pf.cost);
  const pfSplit = paymentSplit(pfTotal, pf.paid === '' || pf.paid == null ? pfTotal : int(pf.paid));

  const openPurchase = () => {
    const first = state.products.find((p) => !p.archived);
    setPurchaseForm({ supplierId: state.suppliers[0]?.id || '', productId: first?.id || '', qty: '20', cost: String(first?.cost || ''), paid: '' });
  };
  const savePurchase = () => {
    if (!pf.supplierId || !pf.productId || int(pf.qty) < 1) { toast('Supplier, product and quantity are required.', true); return; }
    const res = act.addPurchase({ supplierId: pf.supplierId, productId: pf.productId, qty: int(pf.qty), cost: int(pf.cost), paid: pf.paid === '' ? pfTotal : int(pf.paid) });
    toast(`Purchase saved · stock +${int(pf.qty)}${res.due ? ` · supplier due ${taka(res.due)}` : ''}`);
    setPurchaseForm(null);
  };
  const saveSupplier = () => {
    if (!supplierForm.name.trim()) { toast('Supplier name is required.', true); return; }
    act.addSupplier({ name: supplierForm.name.trim(), phone: supplierForm.phone.trim(), area: supplierForm.area.trim(), openingDue: int(supplierForm.openingDue) });
    toast(`Supplier added: ${supplierForm.name.trim()}`);
    setSupplierForm(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 justify-end">
        <button className="btn btn-ghost" onClick={() => setSupplierForm({ name: '', phone: '', area: '', openingDue: '' })}><Icon name="plus" size={17} /> Add supplier</button>
        <button className="btn btn-primary" onClick={openPurchase}><Icon name="truck" size={18} /> New purchase</button>
      </div>

      <section className="card overflow-hidden">
        <h2 className="font-extrabold text-[15.5px] px-4 sm:px-5 pt-4">Suppliers & payable due</h2>
        <ul className="md:hidden">
          {state.suppliers.map((s) => {
            const due = supplierDue(s, state.purchases, state.payments);
            return (
              <li key={s.id} className="list-row !items-start">
                <span className="avatar"><Icon name="truck" size={20} /></span>
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold text-[15px] truncate">{s.name}</p>
                  <p className="text-[12.5px] text-muted num">{s.phone} · {s.area}</p>
                  <p className="text-[13px] mt-1">Payable <span className={`money font-extrabold ${due > 0 ? 'text-warn' : 'text-accent-dark'}`}>{taka(due)}</span></p>
                  <button className="btn btn-ghost btn-sm w-full mt-2.5" disabled={due <= 0} onClick={() => { setPaying(s); setPayAmount(String(due)); }}>Pay supplier</button>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="tbl-wrap hidden md:block">
          <table className="tbl">
            <thead><tr><th>Supplier</th><th>Phone</th><th>Area</th><th className="text-right">Payable due</th><th></th></tr></thead>
            <tbody>
              {state.suppliers.map((s) => {
                const due = supplierDue(s, state.purchases, state.payments);
                return (
                  <tr key={s.id}>
                    <td className="font-semibold">{s.name}</td>
                    <td className="num">{s.phone}</td>
                    <td>{s.area}</td>
                    <td className="num text-right font-bold">{due > 0 ? <span className="text-warn">{taka(due)}</span> : taka(0)}</td>
                    <td className="text-right">
                      <button className="btn btn-ghost btn-sm" disabled={due <= 0} onClick={() => { setPaying(s); setPayAmount(String(due)); }}>Pay supplier</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card overflow-hidden">
        <h2 className="font-extrabold text-[15.5px] px-4 sm:px-5 pt-4">Purchase history</h2>
        {state.purchases.length === 0 ? <Empty text="No purchases yet. Add the first purchase to raise stock." icon="truck" /> : (
          <>
          <ul className="md:hidden">
            {[...state.purchases].sort((a, b) => new Date(b.date) - new Date(a.date)).map((p) => (
              <li key={p.id} className="list-row">
                <span className="avatar"><Icon name="box" size={20} /></span>
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold text-[14.5px] truncate">{p.productName}</p>
                  <p className="text-[12.5px] text-muted truncate">{state.suppliers.find((x) => x.id === p.supplierId)?.name || '—'} · {fmtDate(p.date)}</p>
                  <p className="text-[12.5px] text-muted num">{p.qty} × {taka(p.cost)}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="money font-extrabold text-[15px]">{taka(p.total)}</p>
                  {p.due > 0 && <p className="money text-[12px] font-bold text-warn">due {taka(p.due)}</p>}
                </div>
              </li>
            ))}
          </ul>
          <div className="tbl-wrap hidden md:block">
            <table className="tbl">
              <thead><tr><th>Date</th><th>Product</th><th>Supplier</th><th className="text-right">Qty</th><th className="text-right">Cost</th><th className="text-right">Total</th><th className="text-right">Paid</th><th className="text-right">Due</th></tr></thead>
              <tbody>
                {[...state.purchases].sort((a, b) => new Date(b.date) - new Date(a.date)).map((p) => (
                  <tr key={p.id}>
                    <td className="whitespace-nowrap">{fmtDate(p.date)}</td>
                    <td className="font-semibold">{p.productName}</td>
                    <td>{state.suppliers.find((s) => s.id === p.supplierId)?.name || '—'}</td>
                    <td className="num text-right">{p.qty}</td>
                    <td className="num text-right">{taka(p.cost)}</td>
                    <td className="num text-right font-semibold">{taka(p.total)}</td>
                    <td className="num text-right">{taka(p.paid)}</td>
                    <td className="num text-right">{p.due > 0 ? <span className="text-warn font-semibold">{taka(p.due)}</span> : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>

      {supplierForm && (
        <Modal title="Add supplier" onClose={() => setSupplierForm(null)}>
          <div className="space-y-3">
            <Field label="Supplier / company name"><input className="input" value={supplierForm.name} onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Phone"><input className="input" value={supplierForm.phone} onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })} placeholder="01XXX-XXXXXX" /></Field>
              <Field label="Area / district"><input className="input" value={supplierForm.area} onChange={(e) => setSupplierForm({ ...supplierForm, area: e.target.value })} /></Field>
            </div>
            <Field label="Opening due (৳)"><input className="input num" type="number" min="0" value={supplierForm.openingDue} onChange={(e) => setSupplierForm({ ...supplierForm, openingDue: e.target.value })} placeholder="0" /></Field>
            <div className="flex gap-2"><button className="btn btn-primary flex-1" onClick={saveSupplier}><Icon name="check" size={17} /> {t.save}</button><button className="btn btn-ghost" onClick={() => setSupplierForm(null)}>{t.cancel}</button></div>
          </div>
        </Modal>
      )}

      {purchaseForm && (
        <Modal title="New purchase" onClose={() => setPurchaseForm(null)}>
          <div className="space-y-3">
            <Field label="Supplier">
              <select className="input" value={pf.supplierId} onChange={(e) => setPurchaseForm({ ...pf, supplierId: e.target.value })}>
                {state.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label="Product">
              <select className="input" value={pf.productId} onChange={(e) => {
                const p = state.products.find((x) => x.id === e.target.value);
                setPurchaseForm({ ...pf, productId: e.target.value, cost: String(p?.cost || '') });
              }}>
                {state.products.filter((p) => !p.archived).map((p) => <option key={p.id} value={p.id}>{p.name} (stock {p.stock})</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={`Quantity${pfProduct ? ' (' + pfProduct.unit + ')' : ''}`}><input className="input num" type="number" min="1" value={pf.qty} onChange={(e) => setPurchaseForm({ ...pf, qty: e.target.value })} /></Field>
              <Field label="Cost per unit (৳)"><input className="input num" type="number" min="0" value={pf.cost} onChange={(e) => setPurchaseForm({ ...pf, cost: e.target.value })} /></Field>
            </div>
            <Field label="Paid now (৳) — leave blank for full payment">
              <input className="input num" type="number" min="0" value={pf.paid} placeholder={String(pfTotal)} onChange={(e) => setPurchaseForm({ ...pf, paid: e.target.value })} />
            </Field>
            <div className="bg-paper rounded-xl p-3.5 space-y-1.5 text-[14px]">
              <div className="flex justify-between font-extrabold"><span>{t.total}</span><span className="money">{taka(pfTotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted">{t.paidNow}</span><span className="money">{taka(pfSplit.paid)}</span></div>
              <div className="flex justify-between font-bold"><span className={pfSplit.due ? 'text-warn' : 'text-muted'}>Supplier due</span><span className={`money ${pfSplit.due ? 'text-warn' : ''}`}>{taka(pfSplit.due)}</span></div>
            </div>
            <div className="flex gap-2"><button className="btn btn-primary flex-1" onClick={savePurchase}><Icon name="check" size={17} /> Save purchase</button><button className="btn btn-ghost" onClick={() => setPurchaseForm(null)}>{t.cancel}</button></div>
          </div>
        </Modal>
      )}

      {paying && (
        <Modal title={`Pay supplier — ${paying.name}`} onClose={() => setPaying(null)}>
          <p className="text-[14px] mb-3">Payable due: <b className="money text-warn">{taka(supplierDue(paying, state.purchases, state.payments))}</b></p>
          <div className="space-y-3">
            <Field label="Amount (৳)"><input className="input num" type="number" min="1" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} /></Field>
            <Field label="Method">
              <div className="flex gap-2">{['Cash', 'bKash', 'Bank'].map((m) => (
                <button key={m} className={`chip flex-1 justify-center !min-h-[44px] ${payMethod === m ? 'chip-on' : ''}`} onClick={() => setPayMethod(m)}>{m}</button>
              ))}</div>
            </Field>
            <div className="flex gap-2">
              <button className="btn btn-primary flex-1" onClick={() => {
                const due = supplierDue(paying, state.purchases, state.payments);
                const amount = Math.min(int(payAmount), due);
                if (amount < 1) { toast('Enter a valid amount.', true); return; }
                act.paySupplier(paying.id, amount, payMethod);
                toast(`Paid ${taka(amount)} to ${paying.name}`);
                setPaying(null);
              }}><Icon name="cash" size={17} /> Confirm payment</button>
              <button className="btn btn-ghost" onClick={() => setPaying(null)}>{t.cancel}</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
