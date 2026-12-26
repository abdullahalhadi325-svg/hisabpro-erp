import React, { useState } from 'react';
import { taka, customerDue, int } from '../lib/calc.js';
import { Icon, Modal, Field, Empty, fmtDate } from '../components/ui.jsx';

export default function Customers({ state, t, act, toast, openInvoice }) {
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(null);
  const [ledger, setLedger] = useState(null); // customer
  const [collecting, setCollecting] = useState(null);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Cash');

  const visible = state.customers.filter((c) =>
    (c.name + c.phone + c.area).toLowerCase().includes(query.toLowerCase()));
  const totalDue = state.customers.reduce((s, c) => s + customerDue(c, state.sales, state.payments), 0);

  const save = () => {
    if (!form.name.trim()) { toast('Customer name is required.', true); return; }
    act.addCustomer({ name: form.name.trim(), phone: form.phone.trim(), area: form.area.trim(), openingDue: int(form.openingDue) });
    toast(`Customer added: ${form.name.trim()}`);
    setForm(null);
  };

  const ledgerEntries = (c) => {
    const entries = [];
    if (c.openingDue > 0) entries.push({ date: null, label: 'Opening due', amount: c.openingDue, kind: 'due' });
    state.sales.filter((s) => s.customerId === c.id).forEach((s) =>
      entries.push({ date: s.date, label: `${s.invoiceNo} · total ${taka(s.total)} · paid ${taka(s.paid)}${s.status === 'returned' ? ' · RETURNED' : ''}`, amount: s.status === 'completed' ? s.due : 0, kind: 'due', sale: s }));
    state.payments.filter((p) => p.type === 'customer' && p.partyId === c.id).forEach((p) =>
      entries.push({ date: p.date, label: `Due collection (${p.method})`, amount: -p.amount, kind: 'paid' }));
    return entries.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
  };

  return (
    <div className="space-y-3">
      <div className="toolbar-sticky flex flex-wrap gap-2 items-center">
        <div className="relative w-full sm:w-auto sm:flex-1 sm:min-w-[220px]">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"><Icon name="search" size={18} /></span>
          <input className="input !pl-11 !rounded-full shadow-sm" placeholder={`${t.search} name, phone, area…`} value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search customers" />
        </div>
        <span className="badge badge-warn !text-[13px] !py-2 !px-3">Total due {taka(totalDue)}</span>
        <button className="btn btn-primary" onClick={() => setForm({ name: '', phone: '', area: '', openingDue: '' })}><Icon name="plus" size={17} /> Add customer</button>
      </div>

      <section className="card overflow-hidden">
        {visible.length === 0 ? <Empty text="No customer matches this search." icon="users" /> : (
          <>
          <ul className="md:hidden">
            {visible.map((c) => {
              const due = customerDue(c, state.sales, state.payments);
              return (
                <li key={c.id} className="list-row !items-start">
                  <span className="avatar">{c.name.slice(0, 1)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-extrabold text-[15px] truncate">{c.name}</p>
                    <p className="text-[12.5px] text-muted num">{c.phone} · {c.area}</p>
                    <p className="text-[13px] mt-1">Due <span className={`money font-extrabold ${due > 0 ? 'text-warn' : 'text-accent-dark'}`}>{taka(due)}</span></p>
                    <div className="flex gap-2 mt-2.5">
                      <button className="btn btn-ghost btn-sm flex-1" onClick={() => setLedger(c)}>Ledger</button>
                      <button className="btn btn-primary btn-sm flex-1" disabled={due <= 0}
                        onClick={() => { setCollecting(c); setAmount(String(due)); }}>{t.collectDue}</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="tbl-wrap hidden md:block">
            <table className="tbl">
              <thead><tr><th>Customer</th><th>Phone</th><th>Area</th><th className="text-right">Current due</th><th></th></tr></thead>
              <tbody>
                {visible.map((c) => {
                  const due = customerDue(c, state.sales, state.payments);
                  return (
                    <tr key={c.id}>
                      <td className="font-semibold">{c.name}</td>
                      <td className="num">{c.phone}</td>
                      <td>{c.area}</td>
                      <td className="num text-right font-bold">{due > 0 ? <span className="text-warn">{taka(due)}</span> : <span className="text-accent-dark">{taka(0)}</span>}</td>
                      <td>
                        <div className="flex gap-1.5 justify-end">
                          <button className="btn btn-ghost btn-sm" onClick={() => setLedger(c)}>Ledger</button>
                          <button className="btn btn-primary btn-sm" disabled={due <= 0}
                            onClick={() => { setCollecting(c); setAmount(String(due)); }}>{t.collectDue}</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>

      {form && (
        <Modal title="Add customer" onClose={() => setForm(null)}>
          <div className="space-y-3">
            <Field label="Customer name"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Phone"><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXX-XXXXXX" /></Field>
              <Field label="Area"><input className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} /></Field>
            </div>
            <Field label="Opening due (৳)"><input className="input num" type="number" min="0" value={form.openingDue} onChange={(e) => setForm({ ...form, openingDue: e.target.value })} placeholder="0" /></Field>
            <div className="flex gap-2"><button className="btn btn-primary flex-1" onClick={save}><Icon name="check" size={17} /> {t.save}</button><button className="btn btn-ghost" onClick={() => setForm(null)}>{t.cancel}</button></div>
          </div>
        </Modal>
      )}

      {ledger && (
        <Modal title={`Ledger — ${ledger.name}`} onClose={() => setLedger(null)} wide>
          <p className="text-[13.5px] text-muted mb-3">{ledger.phone} · {ledger.area}</p>
          <ul className="divide-y divide-[#EFEDE4]">
            {ledgerEntries(ledger).map((e, i) => (
              <li key={i} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-medium">{e.label}</p>
                  <p className="text-[12px] text-muted">{e.date ? fmtDate(e.date) : 'Before demo period'}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`money font-bold text-[13.5px] ${e.amount > 0 ? 'text-warn' : e.amount < 0 ? 'text-accent-dark' : 'text-muted'}`}>
                    {e.amount > 0 ? '+ ' + taka(e.amount) : e.amount < 0 ? '− ' + taka(-e.amount) : taka(0)}
                  </span>
                  {e.sale && <button className="icon-btn !w-9 !h-9" aria-label="View invoice" onClick={() => openInvoice(e.sale)}><Icon name="eye" size={16} /></button>}
                </div>
              </li>
            ))}
          </ul>
          <div className="flex justify-between font-extrabold text-[16px] border-t border-line mt-2 pt-3">
            <span>Current due</span>
            <span className="money text-warn">{taka(customerDue(ledger, state.sales, state.payments))}</span>
          </div>
        </Modal>
      )}

      {collecting && (
        <Modal title={`${t.collectDue} — ${collecting.name}`} onClose={() => setCollecting(null)}>
          <p className="text-[14px] mb-3">Current due: <b className="money text-warn">{taka(customerDue(collecting, state.sales, state.payments))}</b></p>
          <div className="space-y-3">
            <Field label="Amount (৳)"><input className="input num" type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
            <Field label="Method">
              <div className="flex gap-2">{['Cash', 'bKash', 'Bank'].map((m) => (
                <button key={m} className={`chip flex-1 justify-center !min-h-[44px] ${method === m ? 'chip-on' : ''}`} onClick={() => setMethod(m)}>{m}</button>
              ))}</div>
            </Field>
            <div className="flex gap-2">
              <button className="btn btn-primary flex-1" onClick={() => {
                const due = customerDue(collecting, state.sales, state.payments);
                const amt = Math.min(int(amount), due);
                if (amt < 1) { toast('Enter a valid amount.', true); return; }
                act.collectDue(collecting.id, amt, method);
                toast(`Collected ${taka(amt)} from ${collecting.name} · remaining due ${taka(due - amt)}`);
                setCollecting(null);
              }}><Icon name="cash" size={17} /> Confirm collection</button>
              <button className="btn btn-ghost" onClick={() => setCollecting(null)}>{t.cancel}</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
